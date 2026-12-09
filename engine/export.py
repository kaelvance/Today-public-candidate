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
            "p95_ms": round(percentile(values, .95), 3), "max_ms": round(max(values), 3),
            "target_ms": 100, "method": "SQLite RTree + precise radius and ranking; no application cache; limit 50"}


def diagnostics(conn, db_path, settings, perf, rows):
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
        "count": len(rows), "byPrefecture": dict(Counter(row["prefecture"] or "所属不明" for row in rows)),
        "prefectures": PREFECTURES,
        "byCategory": dict(Counter(category for row in rows for category in row["categories"])),
        "bySource": dict(Counter(row["source"] for row in rows)),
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


def status_page(data):
    perf = data["benchmark"]
    timing = f'{perf["p95_ms"]} ms（{perf["samples"]}件、目標 {perf["target_ms"]} ms）' if perf else "未計測"
    facts = table(("指標", "実測値"), (
        ("国内の収集済み件数", data["count"]), ("最終同期 (UTC)", data["lastSync"] or "未計測"),
        ("次回実行予定 (UTC)", data["nextSync"]), ("SQLite論理容量", f'{data["databaseBytes"]:,} B'),
        ("取得元への通信失敗（再試行を含む）", data["apiErrors"]), ("照合候補（未統合）", data["matchCandidates"]),
        ("データベース検索 p95", timing),
    ))
    region_rows = [(name, data["byPrefecture"].get(name, "データなし")) for name in (*PREFECTURES, "所属不明")]
    prefs = table(("都道府県", "収録件数"), region_rows)
    categories = table(("カテゴリID", "件数"), data["byCategory"].items())
    sources = table(("情報源", "件数"), ((LICENSES.get(source, (source,))[0], count) for source, count in data["bySource"].items()))
    state = table(("対象", "データ日時", "最終取込", "要更新確認"), (
        (r["region"], r["source_updated_at"] or "不明", r["synced_at"], "対象" if r["stale"] else "なし")
        for r in data["sourceStatus"]
    ))
    runs = table(("対象", "状態", "追加", "更新", "削除", "重複", "座標等の不備", "取得時間（ms）"),
                 ((r["region"], r["status"], r["added"], r["updated"], r["removed"], r["duplicates"], r["invalid"], r["elapsed_ms"])
                 for r in data["recentRuns"]))
    return f"""<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Spot Data Analytics</title><link rel="stylesheet" href="status.css">
<main><a href="../">Spotへ戻る</a><h1>Spot Data Analytics</h1>
<p>データ収集・検索の実測値です。収集済みの地域だけを集計し、カテゴリは複数登録を含みます。</p>
{facts}<h2>情報源と更新状況</h2>{sources}{state}
<h2>直近の実行履歴</h2><div class="scroll">{runs}</div>
<div class="columns"><section><h2>都道府県別</h2>{prefs}</section><section><h2>カテゴリ別</h2>{categories}</section></div>
<h2>データの出典と取得</h2><ul>
<li><a href="{LICENSES["osm"][2]}">© OpenStreetMap contributors</a> / Geofabrik（ODbL 1.0）。
<a href="../data/osm.ndjson.gz">機械可読の派生データベース（gzip NDJSON）</a></li>
<li><a href="{GSI_DOWNLOAD}">国土地理院「指定緊急避難場所・指定避難所データ」</a>を加工。
<a href="../data/gsi.ndjson.gz">行政データ（gzip NDJSON）</a>。{NOTICE}</li>
<li>都道府県の判定は<a href="{LICENSES["n03"][2]}">国土数値情報「行政区域データ」</a>（国土交通省、CC BY 4.0）を加工。</li>
</ul><p><a href="stats.json">集計 JSON</a></p></main></html>"""


def export(conn, db_path, output, settings):
    rows = [as_facility(row) for row in conn.execute("SELECT * FROM facilities WHERE removed_at IS NULL ORDER BY id")]
    if not rows:
        raise ValueError("refusing to publish an empty database")
    stats = diagnostics(conn, db_path, settings, benchmark(conn), rows)
    step = settings["tile_degrees"]
    data = output / "data"
    staging = output / ".data-stage"
    if staging.exists():
        shutil.rmtree(staging)
    staging.mkdir(parents=True)
    cells = {}
    for row in rows:
        key = f'{math.floor(row["lng"] / step)}_{math.floor(row["lat"] / step)}'
        cells.setdefault(key, []).append(row)
    revision = hashlib.sha256(encode(rows).encode()).hexdigest()[:18]
    (staging / "cells").mkdir()
    for key, values in cells.items():
        (staging / "cells" / f"{key}.json").write_text(encode({"revision": revision, "items": values}), encoding="utf-8")
    coverage = [json.loads(row[0]) for row in conn.execute(
        "SELECT coverage FROM sync_state WHERE coverage IS NOT NULL ORDER BY region"
    )]
    (staging / "index.json").write_text(encode({
        "schema": 1, "revision": revision, "step": step, "cells": sorted(cells),
        "coverage": coverage, "updatedAt": stats["lastSync"],
        "sources": stats["sourceStatus"], "licenses": LICENSES,
    }), encoding="utf-8")
    for source in ("osm", "gsi"):
        with gzip.open(staging / f"{source}.ndjson.gz", "wt", encoding="utf-8", compresslevel=6) as target:
            for row in rows:
                if row["source"] == source:
                    target.write(encode(row) + "\n")
    if data.exists():
        shutil.rmtree(data)
    staging.replace(data)
    analytic = output / "data-status"
    analytic.mkdir(parents=True, exist_ok=True)
    (analytic / "stats.json").write_text(encode(stats), encoding="utf-8")
    (analytic / "index.html").write_text(status_page(stats), encoding="utf-8")
    (analytic / "status.css").write_text(
        "body{font:16px system-ui,sans-serif;color:#142341;background:#eff3f9;margin:0}"
        "main{max-width:1000px;margin:auto;padding:26px}a{color:#194fdb}h2{margin-top:32px}"
        "td,th{padding:8px 12px;text-align:left;border-bottom:1px solid #d1dded}"
        "table{border-collapse:collapse;width:100%;background:#fff}th{color:#233e75}"
        ".columns{display:grid;grid-template-columns:1fr 1fr;gap:20px}.scroll{overflow:auto}"
        "@media(max-width:580px){main{padding:16px}.columns{display:block}td,th{padding:6px}}",
        encoding="utf-8",
    )
    return stats
