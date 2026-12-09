"""Verify the generated Pages package against its catalog without loading nationwide data at once."""
import argparse
import json
import math
from collections import Counter
from pathlib import Path

from .model import PREFECTURES

CITIES = {
    "札幌": (43.06866, 141.35073), "仙台": (38.26010, 140.88225), "東京": (35.68124, 139.76717),
    "横浜": (35.46616, 139.62205), "新潟": (37.91298, 139.06177), "金沢": (36.57806, 136.64786),
    "名古屋": (35.17092, 136.88153), "京都": (34.98565, 135.75876), "大阪": (34.70249, 135.49595),
    "神戸": (34.69419, 135.19531), "岡山": (34.66517, 133.91853), "広島": (34.39747, 132.47563),
    "高松": (34.35008, 134.04607), "松山": (33.84010, 132.75121), "徳島": (34.07429, 134.55139),
    "高知": (33.5671, 133.5438), "福岡": (33.59031, 130.42064), "熊本": (32.78944, 130.68830),
    "鹿児島": (31.58372, 130.54131), "那覇": (26.2151, 127.6803),
}


def verify(output, require_national):
    data = output / "data"
    catalog = json.loads((data / "index.json").read_text())
    stats = json.loads((output / "data-status" / "stats.json").read_text())
    counts = Counter()
    cities = Counter()
    ids = set()
    step = catalog["step"]
    city_cells = {}
    for name, (lat, lng) in CITIES.items():
        for x in range(math.floor((lng - .022) / step), math.floor((lng + .022) / step) + 1):
            for y in range(math.floor((lat - .018) / step), math.floor((lat + .018) / step) + 1):
                city_cells.setdefault(f"{x}_{y}", []).append((name, lat, lng))
    paths = {path.stem for path in (data / "cells").glob("*.json")}
    if not paths or paths != set(catalog["cells"]):
        raise ValueError("catalog and cells differ")
    for key in paths:
        payload = json.loads((data / "cells" / f"{key}.json").read_text())
        if payload["revision"] != catalog["revision"] or not payload["items"]:
            raise ValueError(f"invalid revision or empty cell: {key}")
        for item in payload["items"]:
            lat, lng = item["lat"], item["lng"]
            if not (math.isfinite(lat) and math.isfinite(lng) and 19 < lat < 47 and 120 < lng < 157):
                raise ValueError(f"facility outside Japan bounds: {item['id']}")
            if f"{math.floor(lng / step)}_{math.floor(lat / step)}" != key:
                raise ValueError(f"facility in incorrect cell: {item['id']}")
            if item["id"] in ids:
                raise ValueError(f"duplicate facility: {item['id']}")
            ids.add(item["id"])
            counts[item["prefecture"] or "所属不明"] += 1
            for name, lat0, lng0 in city_cells.get(key, ()):
                if math.hypot((lat - lat0) * 111_195, (lng - lng0) * 111_195 * math.cos(math.radians(lat0))) <= 800:
                    cities[name] += 1
    if len(ids) != stats["count"] or dict(counts) != stats["byPrefecture"]:
        raise ValueError("published cells and counts differ")
    missing = [name for name in PREFECTURES if not counts[name]]
    empty_cities = [name for name in CITIES if not cities[name]]
    if require_national and (missing or empty_cities):
        raise ValueError(f"not nationwide: {missing}; cities without facilities: {empty_cities}")
    return {"revision": catalog["revision"], "cells": len(paths), "count": len(ids), "missingPrefectures": missing,
            "citiesWithin800m": {name: cities[name] for name in CITIES}, "p95SqliteMs": stats["benchmark"]["p95_ms"]}


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("output", type=Path)
    parser.add_argument("--require-national", action="store_true")
    args = parser.parse_args()
    print(json.dumps(verify(args.output, args.require_national), ensure_ascii=False))
