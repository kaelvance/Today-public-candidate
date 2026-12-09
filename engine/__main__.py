import argparse
import json
import os
from pathlib import Path

from .api import serve
from .collect import sync
from .db import connect
from .export import benchmark, export
from .model import Rules, config


def main():
    parser = argparse.ArgumentParser(description="Spot regional collection, export and Search API")
    parser.add_argument("--work", type=Path, default=Path(".spot-data"))
    parser.add_argument("--config", type=Path)
    parser.add_argument("--db", type=Path)
    commands = parser.add_subparsers(dest="command", required=True)
    update = commands.add_parser("sync")
    update.add_argument("--region", action="append", help="repeat for multiple regions")
    update.add_argument("--seed-directory", type=Path)
    update.add_argument("--location-storage", default=os.environ.get("SPOT_OSMIUM_STORAGE", "flex_mem"))
    publish = commands.add_parser("export")
    publish.add_argument("output", type=Path)
    commands.add_parser("benchmark")
    http = commands.add_parser("serve")
    http.add_argument("--host", default="127.0.0.1")
    http.add_argument("--port", type=int, default=8765)
    http.add_argument("--allowed-origin")
    args = parser.parse_args()
    settings = config(args.config)
    args.work.mkdir(parents=True, exist_ok=True)
    db_path = args.db or args.work / "spot.sqlite3"
    if args.command == "sync":
        regions = args.region or settings["regions"]
        if set(regions) - set(settings["national_regions"]) or len(regions) != len(set(regions)):
            parser.error("configure distinct regions from national_regions")
        sync(args.work, db_path, settings, regions, args.seed_directory, args.location_storage)
    elif args.command == "serve":
        serve(db_path, args.host, args.port, Rules(settings["rules_file"]).rules, args.allowed_origin)
    else:
        with connect(db_path, readonly=True) as conn:
            conn.execute("BEGIN")
            result = benchmark(conn) if args.command == "benchmark" else export(conn, db_path, args.output, settings)
        print(json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    main()
