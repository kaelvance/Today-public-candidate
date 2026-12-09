import gzip
import hashlib
import html
import json
import math
import shutil
import time
from collections import Counter
from datetime import datetime, timedelta, timezone

from .api import Query, as_facility, metadata, percentile, radius_bounds, search
from .government import GSI_DOWNLOAD, NOTICE
from .model import PREFECTURES, encode, now
from .status import CSS, coverage_map, prefecture_summary

LICENSES = {
    "osm": ("OpenStreetMap contributors / Geofabrik", "ODbL 1.0", "https://www.openstreetmap.org/copyright"),
    "gsi": ("国土地理院・各市町村", "公共データ利用規約 1.0", GSI_DOWNLOAD),
    "n03": ("国土交通省 国土数値情報 行政区域（加工）", "CC BY 4.0", "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2026.html"),
}


def benchmark(conn, samples=250):
    points = conn.execute("""
        SELECT lat,lng FROM facilities WHERE removed_at IS NULL AND source='osm'
        ORDER BY ((id * 2654435761) & 2147483647) LIMIT ?
    """, (samples,)).fetchall()
    values = []
    for index, (lat, lng) in enumerate(points):
        radius = (200, 800, 2000)[index % 3]
        category = (None, "toilet", None, "parking")[index % 4]
        query = Query(lat, lng, radius_bounds(lat, lng, radius), radius, category, 1, 50)
        started = time.perf_counter_ns()
        search(conn, query)
        values.append((time.perf_counter_ns() - started) / 1e6)
    if not values:
        return None
    return {"samples": len(values), "p50_ms": round(percentile(values, .50), 3),
            "p95_ms": round(percentile(values, .95), 3), "p99_ms": round(percentile(values, .99), 3), "max_ms": round(max(values), 3),
            "target_ms": 100, "method": "SQLite RTree + precise radius and ranking; no application cache; limit 50"}


def diagnostics(conn, db_path, settings, perf, counts):
    states = metadata(conn)
    moment = datetime.now(timezone.utc)
    hours, minutes = map(int, settings["schedule_utc"].split(":"))
    next_check = moment.replace(hour=hours, minute=minutes, second=0, microsecond=0)
    if next_check <= moment:
        next_check += timedelta(days=1)
    for source in states["sources"]:
        stamp = source.get("source_updated_at")
        # Older official dates describe the published files; a regular successful
        # no-change check does not make the recorded date newer.
        source["stale"] = not stamp or (
            (moment.date() - datetime.fromisoformat(stamp.replace("Z", "+00:00")).date()).days > settings["stale_days"]
        )
    updates = [dict(row) for row in conn.execute("""
        SELECT region, started_at, ended_at, elapsed_ms, status, added, updated, removed, duplicates, invalid, api_errors
        FROM sync_runs ORDER BY id DESC LIMIT 20
    """)]
    last_success = [dict(row) for row in conn.execute("""
        SELECT region, ended_at, elapsed_ms, added, updated, removed, duplicates, invalid, api_errors
        FROM sync_runs WHERE id IN (
            SELECT max(id) FROM sync_runs WHERE status='ok' GROUP BY region
        ) ORDER BY region
    """)]
    return {
        "generatedAt": now(), "lastSync": states["lastSync"], "nextSync": next_check.isoformat(),
        "intervalHours": settings["interval_hours"],
        "count": sum(counts["source"].values()), "byPrefecture": dict(counts["prefecture"]),
        "prefectures": PREFECTURES, "byCategory": dict(counts["category"]), "bySource": dict(counts["source"]),
        "matchCandidates": conn.execute("SELECT COUNT(*) FROM match_candidates").fetchone()[0],
        "databaseBytes": conn.execute("PRAGMA page_size").fetchone()[0] * conn.execute("PRAGMA page_count").fetchone()[0],
        "physicalBytes": db_path.stat().st_size,
        "sourceStatus": states["sources"], "recentRuns": updates, "lastImports": last_success,
        "apiErrors": conn.execute("SELECT COALESCE(sum(api_errors),0) FROM sync_runs").fetchone()[0],
        "benchmark": perf,
    }


def table(headers, rows):
    head = "".join(f"<th scope='col'>{html.escape(str(v))}</th>" for v in headers)
    body = "".join("<tr>" + "".join(f"<td>{html.escape(str(v))}</td>" for v in row) + "</tr>" for row in rows)
    return f"<table><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table>"


def japan_time(value):
    if not value:
        return "未計測"
    return datetime.fromisoformat(value.replace("Z", "+00:00")).astimezone(
        timezone(timedelta(hours=9))
    ).strftime("%Y/%m/%d %H:%M")


def status_page(data):
    perf = data["benchmark"]
    timing = f'{perf["p95_ms"]} ms（{perf["samples"]}件、目標 {perf["target_ms"]} ms）' if perf else "未計測"
    facts = table(("指標", "実測値"), (
        ("国内の収集済み件数", data["count"]), ("最終同期（JST）", japan_time(data["lastSync"])),
        ("次回実行予定（JST）", japan_time(data["nextSync"])), ("SQLite論理容量", f'{data["databaseBytes"]:,} B'),
        ("取得元への通信失敗（再試行を含む）", data["apiErrors"]), ("照合候補（未統合）", data["matchCandidates"]),
        ("データベース検索 p95", timing),
    ))
    pref_rows = "".join(
        f'<tr id="pref-{row["code"]}"><td>{html.escape(row["name"])}</td>'
        f'<td>{row["count"] if row["count"] is not None else "—"}</td><td>{row["status"]}</td></tr>'
        for row in data["distribution"]
    )
    prefs = "<table><thead><tr><th>都道府県</th><th>収録件数</th><th>配信状況</th></tr></thead><tbody>" + pref_rows + "</tbody></table>"
    plan = coverage_map(data["distribution"])
    covered = sum(row["count"] is not None for row in data["distribution"])
    schedule = datetime.fromisoformat(data["nextSync"]).astimezone(timezone(timedelta(hours=9))).strftime("%m/%d %H:%M")
    times = f'{perf["p50_ms"]} / {perf["p95_ms"]} / {perf["p99_ms"]} ms' if perf else "未計測"
    categories = table(("カテゴリID", "件数"), data["byCategory"].items())
    sources = table(("情報源", "件数"), ((LICENSES.get(source, (source,))[0], count) for source, count in data["bySource"].items()))
    state = table(("対象", "データ日時", "最終取込", "要更新確認"), (
        (r["region"], japan_time(r["source_updated_at"]), japan_time(r["synced_at"]), "対象" if r["stale"] else "なし")
        for r in data["sourceStatus"]
    ))
    runs = table(("対象", "状態", "追加", "更新", "削除", "重複", "座標等の不備", "取得時間（ms）"),
                 ((r["region"], r["status"], r["added"], r["updated"], r["removed"], r["duplicates"], r["invalid"], r["elapsed_ms"])
                 for r in data["recentRuns"]))
    return f"""<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Spot Data Analytics</title><link rel="stylesheet" href="status.css">
<main><header><a href="../">Spotへ戻る</a><h1>Spot Data Analytics</h1><p>公開施設データの配信・更新・検索性能</p></header>
<dl class="metrics"><div><dt>国内の収録施設</dt><dd>{data["count"]:,}件</dd></div>
<div><dt>配信済み都道府県</dt><dd>{covered} / 47</dd></div><div><dt>次回更新予定（JST）</dt><dd>{schedule}</dd></div></dl>
<section><h2>全国の配信状況</h2>{plan}<div class="legend"><span class="published">配信済み</span><span class="failed">更新失敗</span><span>未収集</span></div>
<p>位置を簡略化した都道府県図です。都道府県を選ぶと収録件数が確認できます。</p></section>
<div class="columns"><section><h2>検索とデータの状態</h2>{facts}<p>SQLite検索 p50 / p95 / p99　<strong>{times}</strong></p></section>
<section><h2>配信の検証</h2><p><a href="https://github.com/kaelvance/Today-public-candidate/actions/workflows/public-browser.yml">GitHub Actionsの実行結果</a></p>
<p>施設セルの配信容量 <strong>{data["cellBytes"] / 1e6:.1f} MB</strong>（圧縮前）</p>
<p>無料枠の月間使用量・利用者のタイル失敗率・利用者の初回表示・地域別成功率は未計測です。</p>
<p>公開データの品質確認用です。利用者の位置情報や閲覧ログは収集していません。</p></section></div>
<section><h2>情報源と更新状況</h2>{sources}{state}</section>
<section><h2>直近の実行履歴</h2><div class="scroll">{runs}</div></section>
<div class="columns"><section><h2>都道府県別</h2>{prefs}</section><section><h2>カテゴリ別</h2>{categories}</section></div>
<h2>データの出典と取得</h2><ul>
<li><a href="{LICENSES["osm"][2]}">© OpenStreetMap contributors</a> / Geofabrik（ODbL 1.0）。
<a href="../data/osm.ndjson.gz">機械可読の派生データベース（gzip NDJSON）</a></li>
<li><a href="{GSI_DOWNLOAD}">国土地理院「指定緊急避難場所・指定避難所データ」</a>を加工。
<a href="../data/gsi.ndjson.gz">行政データ（gzip NDJSON）</a>。{NOTICE}</li>
<li>都道府県の判定は<a href="{LICENSES["n03"][2]}">国土数値情報「行政区域データ」</a>（国土交通省、CC BY 4.0）を加工。</li>
</ul><p><a href="stats.json">集計 JSON</a></p></main></html>"""


def export(conn, db_path, output, settings):
    step = settings["tile_degrees"]
    data = output / "data"
    staging = output / ".data-stage"
    if staging.exists():
        shutil.rmtree(staging)
    staging.mkdir(parents=True)
    cell_dir = staging / "cells"
    cell_dir.mkdir()
    digest = hashlib.sha256()
    counts = {name: Counter() for name in ("source", "category", "prefecture")}
    # Store only keys and IDs in temporary SQLite storage. Serialize one cell at a time.
    conn.execute("CREATE TEMP TABLE export_ids (x INTEGER, y INTEGER, id INTEGER, PRIMARY KEY (x,y,id)) WITHOUT ROWID")
    ids = conn.execute("SELECT id,lng,lat FROM facilities WHERE removed_at IS NULL")
    conn.executemany("INSERT INTO export_ids VALUES (?,?,?)", (
        (math.floor(lng / step), math.floor(lat / step), facility_id) for facility_id, lng, lat in ids
    ))
    cells = []
    with gzip.open(staging / "osm.ndjson.gz", "wt", encoding="utf-8") as osm_file, gzip.open(
        staging / "gsi.ndjson.gz", "wt", encoding="utf-8"
    ) as gsi_file:
        for x, y in conn.execute("SELECT DISTINCT x,y FROM export_ids ORDER BY x,y"):
            key = f"{x}_{y}"
            cells.append(key)
            with (cell_dir / f"{key}.json").open("w", encoding="utf-8") as target:
                target.write('{"revision":"000000000000000000","items":[')
                separator = ""
                for raw in conn.execute("""SELECT facilities.* FROM export_ids JOIN facilities USING(id)
                    WHERE x=? AND y=? ORDER BY id""", (x, y)):
                    row = as_facility(raw)
                    counts["source"][row["source"]] += 1
                    counts["category"].update(row["categories"])
                    counts["prefecture"][row["prefecture"] or "所属不明"] += 1
                    line = encode(row)
                    digest.update(line.encode())
                    (osm_file if row["source"] == "osm" else gsi_file).write(line + "\n")
                    target.write(separator + line)
                    separator = ","
                target.write("]}")
    conn.execute("DROP TABLE export_ids")
    if not cells:
        raise ValueError("refusing to publish an empty database")
    revision = digest.hexdigest()[:18]
    for key in cells:
        with (cell_dir / f"{key}.json").open("r+b") as target:
            target.seek(len(b'{"revision":"'))
            target.write(revision.encode("ascii"))
    stats = diagnostics(conn, db_path, settings, benchmark(conn), counts)
    coverage = [json.loads(row[0]) for row in conn.execute(
        "SELECT coverage FROM sync_state WHERE coverage IS NOT NULL ORDER BY region"
    )]
    imported_regions = {row[0] for row in conn.execute("SELECT region FROM sync_state WHERE coverage IS NOT NULL")}
    stats["distribution"] = prefecture_summary(stats, settings, imported_regions)
    stats["cellBytes"] = sum(path.stat().st_size for path in cell_dir.iterdir())
    (staging / "index.json").write_text(encode({
        "schema": 1, "revision": revision, "step": step, "cells": sorted(cells),
        "coverage": coverage, "updatedAt": stats["lastSync"],
        "sources": stats["sourceStatus"], "licenses": LICENSES,
    }), encoding="utf-8")
    if data.exists():
        shutil.rmtree(data)
    staging.replace(data)
    analytic = output / "data-status"
    analytic.mkdir(parents=True, exist_ok=True)
    (analytic / "stats.json").write_text(encode(stats), encoding="utf-8")
    (analytic / "index.html").write_text(status_page(stats), encoding="utf-8")
    (analytic / "status.css").write_text(CSS, encoding="utf-8")
    return stats
