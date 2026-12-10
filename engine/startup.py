"""Derive the initial search response from the same immutable Pages export."""
import argparse
import json
import math
from pathlib import Path

# Match the default public landmark and Ht() radius band in the frontend.
LAT, LNG, RADIUS = 33.567, 133.544, 800


def in_ring(point, ring):
    x, y = point
    inside = False
    previous = ring[-1]
    for current in ring:
        a, b = current
        c, d = previous
        if (b > y) != (d > y) and x < (c - a) * (y - b) / (d - b) + a:
            inside = not inside
        previous = current
    return inside


def covered(point, polygons):
    for geometry in polygons:
        parts = [geometry["coordinates"]] if geometry["type"] == "Polygon" else geometry["coordinates"]
        for outer, *holes in parts:
            if in_ring(point, outer) and not any(in_ring(point, ring) for ring in holes):
                return True
    return False


def write_startup(site):
    data = site / "data"
    catalog = json.loads((data / "index.json").read_text())
    assert catalog["schema"] == 1
    lat_pad = (RADIUS + 100) / 110500
    lon_pad = lat_pad / math.cos(math.radians(max(abs(LAT - lat_pad), abs(LAT + lat_pad))))
    south, north, west, east = LAT - lat_pad, LAT + lat_pad, LNG - lon_pad, LNG + lon_pad
    corners = ((x, y) for x in (west, east) for y in (south, north))
    partial = not all(covered(point, catalog["coverage"]) for point in corners)
    step = catalog["step"]
    keys = set(catalog["cells"])
    items = []
    for y in range(math.floor(south / step), math.floor(north / step) + 1):
        for x in range(math.floor(west / step), math.floor(east / step) + 1):
            key = f"{x}_{y}"
            if key not in keys:
                continue
            cell = json.loads((data / "cells" / f"{key}.json").read_text())
            if cell["revision"] != catalog["revision"]:
                raise ValueError("Startup cells must match the published catalog revision")
            items.extend(item for item in cell["items"]
                         if south <= item["lat"] <= north and west <= item["lng"] <= east)
    path = data / "start.json"
    path.write_text(json.dumps({
        "schema": 1, "revision": catalog["revision"], "updatedAt": catalog["updatedAt"],
        "center": [LAT, LNG], "radius": RADIUS, "partial": partial, "items": items,
    }, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Validated start.json from catalog {catalog['revision']}: {len(items)} rows, {path.stat().st_size} bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("site", type=Path)
    parser.add_argument("--performance-report", type=Path)
    args = parser.parse_args()
    write_startup(args.site)
    if args.performance_report:
        from .performance_report import write_status
        write_status(args.site, args.performance_report)
