import json
import sqlite3
import time
from contextlib import contextmanager

from .model import ROOT, distance, encode, now


@contextmanager
def connect(path, *, readonly=False):
    location = path.resolve().as_uri() + "?mode=ro" if readonly else path
    conn = sqlite3.connect(location, uri=readonly, timeout=30)
    try:
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON")
        if not readonly:
            conn.execute("PRAGMA journal_mode = WAL")
            conn.executescript((ROOT / "schema.sql").read_text())
        yield conn
    finally:
        conn.close()


def save_run(conn, region, started_at, started, status, detail=None, **counts):
    fields = {
        "region": region, "started_at": started_at, "ended_at": now(),
        "elapsed_ms": round((time.monotonic() - started) * 1000, 2), "status": status, "detail": detail, **counts,
    }
    columns = ", ".join(fields)
    params = ", ".join(":" + name for name in fields)
    conn.execute(f"INSERT INTO sync_runs ({columns}) VALUES({params})", fields)


def import_snapshot(conn, region, sequence, source_date, coverage, rules_hash, records, metrics, priorities,
                    started_at, started):
    """A full regional extraction is staged before replacing any committed presence."""
    conn.execute("DROP TABLE IF EXISTS temp.incoming")
    conn.execute("CREATE TEMP TABLE incoming AS SELECT * FROM facilities WHERE 0")
    conn.execute("CREATE UNIQUE INDEX temp.incoming_key ON incoming(source, source_id)")
    checked_at = now()
    try:
        with conn:
            conn.execute("BEGIN IMMEDIATE")
            for row in records:
                fields = {**row, "collected_at": checked_at}
                columns = ", ".join(fields)
                params = ", ".join(":" + name for name in fields)
                changed = conn.execute(f"INSERT OR IGNORE INTO incoming ({columns}) VALUES({params})", fields).rowcount
                metrics["duplicates"] += 1 - changed
            previous_count = conn.execute("SELECT COUNT(*) FROM presence WHERE region=?", (region,)).fetchone()[0]
            if previous_count >= 100 and conn.execute("SELECT COUNT(*) FROM incoming").fetchone()[0] < previous_count / 2:
                raise ValueError("source lost more than half its classified rows; keep the previous data")
            counts = conn.execute("""
                SELECT COUNT(*) FILTER(WHERE f.id IS NULL OR f.removed_at IS NOT NULL) AS added,
                       COUNT(*) FILTER(WHERE f.removed_at IS NULL AND f.id IS NOT NULL
                           AND f.fingerprint <> i.fingerprint AND i.source_version >= f.source_version) AS updated
                FROM incoming i LEFT JOIN facilities f USING(source,source_id)
            """).fetchone()
            metrics["duplicates"] += conn.execute("""
                SELECT COUNT(*) FROM incoming i JOIN facilities f USING(source,source_id)
                WHERE f.removed_at IS NULL AND NOT EXISTS (
                    SELECT 1 FROM presence p WHERE p.facility_id=f.id AND p.region=?)
            """, (region,)).fetchone()[0]
            conn.execute("DROP TABLE IF EXISTS temp.departed")
            conn.execute("""
                CREATE TEMP TABLE departed AS
                SELECT p.facility_id FROM presence p JOIN facilities f ON p.facility_id=f.id
                WHERE p.region=? AND NOT EXISTS(SELECT 1 FROM incoming i WHERE i.source=f.source AND i.source_id=f.source_id)
            """, (region,))
            columns = [column[1] for column in conn.execute("PRAGMA table_info(incoming)") if column[1] not in ("id", "removed_at")]
            names = ", ".join(columns)
            updates = ", ".join(f"{column}=excluded.{column}" for column in columns if column not in ("source", "source_id"))
            conn.execute(f"""
                INSERT INTO facilities ({names}) SELECT {names} FROM incoming WHERE 1
                ON CONFLICT(source,source_id) DO UPDATE SET {updates}, removed_at=NULL
                WHERE (excluded.source_version >= facilities.source_version AND excluded.fingerprint <> facilities.fingerprint)
                OR facilities.removed_at IS NOT NULL
            """)
            conn.execute("""
                INSERT OR IGNORE INTO presence SELECT ?,f.id FROM incoming i JOIN facilities f USING(source,source_id)
            """, (region,))
            conn.execute("""
                DELETE FROM presence WHERE region=? AND facility_id IN (SELECT facility_id FROM departed)
            """, (region,))
            removed = conn.execute("""
                UPDATE facilities SET removed_at=? WHERE id IN (SELECT facility_id FROM departed)
                AND removed_at IS NULL AND NOT EXISTS(SELECT 1 FROM presence p WHERE p.facility_id=facilities.id)
            """, (checked_at,)).rowcount
            conn.execute("""
                INSERT OR IGNORE INTO facility_categories
                SELECT f.id,j.value FROM incoming i JOIN facilities f USING(source,source_id),json_each(f.categories) j
            """)
            conn.execute("""
                DELETE FROM facility_categories WHERE facility_id IN (
                    SELECT f.id FROM incoming i JOIN facilities f USING(source,source_id)
                ) AND NOT EXISTS (
                    SELECT 1 FROM facilities f,json_each(f.categories) j
                    WHERE f.id=facility_categories.facility_id AND j.value=facility_categories.category
                )
            """)
            conn.execute("""
                INSERT INTO sync_state VALUES(?,?,?,?,?,?) ON CONFLICT(region) DO UPDATE SET
                sequence=excluded.sequence, source_updated_at=excluded.source_updated_at,
                synced_at=excluded.synced_at, coverage=excluded.coverage, rules_hash=excluded.rules_hash
            """, (region, sequence, source_date, checked_at, encode(coverage) if coverage else None, rules_hash))
            reconcile(conn, priorities)
            save_run(conn, region, started_at, started, "ok", added=counts["added"], updated=counts["updated"],
                     removed=removed, **metrics)
            return {**dict(counts), "removed": removed, **metrics}
    finally:
        conn.execute("DROP TABLE IF EXISTS temp.incoming")
        conn.execute("DROP TABLE IF EXISTS temp.departed")


def reconcile(conn, priorities):
    """Identify potential matches without merging distinct or conflicting records."""
    conn.execute("DELETE FROM match_candidates")
    pairs = conn.execute("""
        SELECT a.*, b.id AS other_id, b.source AS other_source, b.lat AS other_lat, b.lng AS other_lng,
               b.tags AS other_tags, b.categories AS other_categories
        FROM facilities a
        JOIN facilities b ON a.name_key=b.name_key AND a.source<>b.source AND a.id<b.id
        WHERE a.removed_at IS NULL AND b.removed_at IS NULL
          AND a.name_key IS NOT NULL AND length(a.name_key)>=4
          AND abs(a.lat-b.lat)<0.0002 AND abs(a.lng-b.lng)<0.0003
    """)
    for row in pairs:
        if not set(json.loads(row["categories"])).intersection(json.loads(row["other_categories"])):
            continue
        first, second = json.loads(row["tags"]), json.loads(row["other_tags"])
        if any(first.get(key) and second.get(key) and first[key] != second[key] for key in ("level", "ref", "addr:full", "access")):
            continue
        meters = distance(row["lat"], row["lng"], row["other_lat"], row["other_lng"])
        if meters <= 15:
            a, b = row["id"], row["other_id"]
            if priorities.get(row["other_source"], 0) > priorities.get(row["source"], 0):
                a, b = b, a
            conn.execute("INSERT INTO match_candidates VALUES(?,?,?)", (a, b, meters))
