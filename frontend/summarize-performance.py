"""Prepare the release dashboard from the same-profile browser runs."""
import argparse
import json
from pathlib import Path
from statistics import median


def read(path):
    return json.loads(path.read_text())


def sum_field(groups, key):
    return sum(value.get(key, 0) for value in groups.values())


def total_wire(sample):
    foreign = [sample["phases"]["cold"].get(name, {}) for name in ("tiles", "glyphs")]
    return sample["originCold"]["bytes"] + sum(item.get("bytes", 0) for item in foreign)


def total_requests(sample):
    return sample["originCold"]["count"] + sum(
        sample["phases"]["cold"].get(name, {}).get("count", 0) for name in ("tiles", "glyphs"))


def data_group(sample, field):
    return sum(sample["phases"]["cold"].get(key, {}).get(field, 0) for key in ("catalog", "startup", "cells"))


def report(root, before_release, after_release, baseline_stats):
    profiles = [read(root / "wire" / version / "results.json") for version in ("before", "after")]

    def row(label, func, decimals=0):
        values = [median([func(sample) for sample in version]) for version in profiles]
        return dict(label=label, before=round(values[0], decimals), after=round(values[1], decimals))

    def p95(values):
        values = sorted(values)
        return values[max(0, (95 * len(values) + 99) // 100 - 1)]

    def aerial(sample, mode, field):
        return sample["phases"][mode].get("tiles", {}).get(field, 0)

    webkit = []
    for version in ("before", "after"):
        timings = [read(path)["webkit"]["frameTiming"]["p95FrameMs"]
                   for path in (root / "webkit-frame").glob(version + "*/*-results.json")]
        webkit.append(round(median(timings)) if timings else None)
    runtime_path = root / "runtime-profile.json"
    runtime = read(runtime_path) if runtime_path.exists() else {}
    overview = [
        row("初回の本文描画 FCP 中央値（ms）", lambda s: s["cold"]["fcp"]),
        row("初回施設表示 中央値（ms）", lambda s: s["cold"]["list"]),
        row("再訪時の初回施設表示 中央値（ms）", lambda s: s["warm"]["list"]),
        row("初回の通信量 中央値（KiB）", lambda s: total_wire(s)/1024, 1),
        row("初回のネットワーク要求数 中央値", total_requests),
        row("初回の同一パスの重複要求数 中央値", lambda s: s["originCold"]["duplicate"]),
        row("初回の施設データ要求数 中央値", lambda s: data_group(s, "count")),
        row("初回の施設データ転送 中央値（KiB）", lambda s: data_group(s, "bytes")/1024, 1),
        row("施設データの応答からJSON利用可まで 各試行のp95中央値（ms）",
            lambda s: p95(s["cold"]["dataDecode"])),
        row("初回施設データのTTFB 各試行の最大p95の中央値（ms）", lambda s:
            max((s["phases"]["cold"].get(key, {}).get("ttfbP95") or 0) for key in ("catalog", "startup", "cells"))),
        dict(label="初回施設表示までのChromium JavaScript処理（1試行、ms）",
             before=runtime.get("before", {}).get("coldListScriptMs"),
             after=runtime.get("after", {}).get("coldListScriptMs")),
        dict(label="初回施設表示までのChromiumメインスレッド処理（1試行、ms）",
             before=runtime.get("before", {}).get("coldListMainThreadMs"),
             after=runtime.get("after", {}).get("coldListMainThreadMs")),
        row("標準地図のタイルTTFB 各試行のp95中央値（ms）",
            lambda s: s["phases"]["cold"]["tiles"]["ttfbP95"]),
        row("決定済みカテゴリ操作から2描画フレーム 各試行のp95中央値（ms）",
            lambda s: s["categoryTwoFrameP95"]),
        row("初回50 ms以上のメインスレッドタスク 中央値", lambda s: len(s["cold"]["long"])),
        row("Chromiumパン時のフレーム間隔 各試行のp95中央値（ms）", lambda s: s["panFrameP95"]),
        dict(label="WebKitピンチ時のフレーム間隔 各試行のp95中央値（ms）", before=webkit[0], after=webkit[1]),
        row("再訪時のブラウザキャッシュ判定割合 中央値（%）", lambda s:
            sum_field(s["phases"]["warm"], "cache") / sum_field(s["phases"]["warm"], "count") * 100, 1),
        dict(label="iPhone実機フレーム間隔p95（ms）", before=None, after=None),
        dict(label="iPhone実機のCPU・GPU処理時間（ms）", before=None, after=None),
    ]
    modes = [
        row("標準の初回タイル要求数 中央値", lambda s: aerial(s, "cold", "count")),
        row("標準の初回タイル転送 中央値（KiB）", lambda s: aerial(s, "cold", "bytes")/1024, 1),
        row("航空写真に切替時のタイル要求数 中央値", lambda s: aerial(s, "aerial", "count")),
        row("航空写真に切替時のタイル転送 中央値（KiB）", lambda s: aerial(s, "aerial", "bytes")/1024, 1),
        row("航空写真に切替時のタイルTTFB 各試行のp95中央値（ms）", lambda s: aerial(s, "aerial", "ttfbP95")),
        row("航空写真からハイブリッドへの追加要求数 中央値", lambda s: aerial(s, "hybrid", "count")),
        row("航空写真からハイブリッドへの追加転送 中央値（KiB）", lambda s: aerial(s, "hybrid", "bytes")/1024, 1),
        row("撮影画像のリクエスト失敗数 中央値", lambda s: aerial(s, "aerial", "failed")),
    ]
    return {"beforeVersion": before_release, "afterVersion": after_release,
            "environment": "クラウドのChromium、iPhone相当ビューポート、DPR 2、ソフトウェア描画、CPU 2倍スロットリング、遅延65 ms・下り8 Mbps。同じ固定施設データで各3試行。ゲートウェイの実転送と外部タイルのブラウザ転送を集計。WebKitのフレーム計測はソフトウェア描画・別試行です。JavaScriptとメインスレッド処理はDPR 1・スロットリングなしの1試行で、開発者プロトコルの累積時間を計測しました。",
            "baselineSQLiteP95Ms": baseline_stats["benchmark"]["p95_ms"], "overview": overview, "modes": modes}


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("root", type=Path)
    p.add_argument("output", type=Path)
    p.add_argument("--before", required=True)
    p.add_argument("--after", required=True)
    args = p.parse_args()
    data = report(args.root, args.before, args.after, read(args.root / "baseline-stats.json"))
    args.output.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
