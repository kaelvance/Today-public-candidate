import csv
import hashlib
import time
from datetime import date

from .db import import_snapshot, save_run
from .model import PREFECTURES, clean, now, record, usable

GSI_DOWNLOAD = "https://hinanmap.gsi.go.jp/index.html"
GSI_BASE = "https://hinanmap.gsi.go.jp/hinanjocp/defaultFtpData"
GSI_LICENSE = "PDL-1.0 (GSI terms)"
NOTICE = "指定緊急避難場所と指定避難所は異なります。指定緊急避難場所は災害種別ごとの指定です。市町村の登録情報は随時更新され、未掲載や最新でない場合があります。最新の指定・開設・施設詳細は当該市町村に確認してください。"
HAZARDS = ("洪水", "崖崩れ、土石流及び地滑り", "高潮", "地震", "津波", "大規模な火事", "内水氾濫", "火山現象")


def csv_text(path):
    try:
        return path.read_text(encoding="utf-8-sig")
    except UnicodeError:
        return path.read_text(encoding="cp932")


def shelter_records(paths, municipality, prefecture, updated, metrics):
    for designation, path in paths:
        with_text = csv_text(path)
        rows = csv.DictReader(with_text.splitlines(keepends=True))
        required = {"共通ID", "施設・場所名", "住所", "緯度", "経度"}
        if not required.issubset(rows.fieldnames or []):
            raise ValueError("GSI shelter CSV schema has changed")
        for row in rows:
            identifier = clean(row["共通ID"])
            try:
                lat, lng = float(row["緯度"]), float(row["経度"])
            except (ValueError, TypeError):
                metrics["invalid"] += 1
                continue
            if not usable(lat, lng) or not (20 <= lat <= 46 and 122 <= lng <= 155) or not identifier:
                metrics["invalid"] += 1
                continue
            tags = {
                "name": clean(row["施設・場所名"]), "addr:full": clean(row["住所"]),
                "designation": "指定避難所" if designation == "1" else "指定緊急避難場所",
                "hazards": "・".join(hazard for hazard in HAZARDS if row.get(hazard) == "1"),
            }
            tags = {key: value for key, value in tags.items() if value}
            yield record("gsi", f"{municipality}/{designation}/{identifier}", lat, lng, prefecture, tags, ("evacuation",),
                         GSI_DOWNLOAD, GSI_LICENSE, updated, verification="official_listing")


def import_gsi(conn, directory, municipalities, http, priorities):
    if not municipalities:
        return
    history = directory / "gsi-municipalities.csv"
    http.get(f"{GSI_BASE}/publicHistoryCSV/publicHistoryListData.csv", history, conditional=True)
    available = {row[0]: row for row in csv.reader(csv_text(history).splitlines()) if len(row) >= 5}
    for municipality in municipalities:
        started_at, started = now(), time.monotonic()
        source_region = f"gsi:{municipality}"
        errors_before = http.errors
        try:
            row = available[municipality]
            code = row[4].strip()
            if not row[3] or code in {"1", "2", "3", "9"}:
                # Publication withheld is not evidence that the shelters were removed.
                raise ValueError(f"GSI publication is currently unavailable for {municipality}")
            updated = date.fromisoformat(row[3]).isoformat()
            sequence = int(updated.replace("-", ""))
            last = conn.execute("SELECT sequence, rules_hash FROM sync_state WHERE region=?", (source_region,)).fetchone()
            if last and sequence < last[0]:
                raise ValueError(f"GSI source date moved backward for {municipality}")
            designations = ["2"] if code == "11" else ["1"] if code == "12" else ["1", "2"]
            paths = [(item, directory / f"gsi-{municipality}_{item}.csv") for item in designations]
            fingerprint = hashlib.sha256(b"gsi-v1")
            for item, path in paths:
                http.get(f"{GSI_BASE}/csv/{municipality}_{item}.csv", path, conditional=True)
                fingerprint.update(item.encode() + path.read_bytes())
            content_hash = fingerprint.hexdigest()
            if last and last[0] == sequence and last[1] == content_hash:
                with conn:
                    save_run(conn, source_region, started_at, started, "unchanged", "municipal source has not changed",
                             api_errors=http.errors - errors_before)
                continue
            metrics = {"duplicates": 0, "invalid": 0, "api_errors": http.errors - errors_before}
            prefecture = PREFECTURES[int(municipality[:2]) - 1]
            records = list(shelter_records(paths, municipality, prefecture, updated, metrics))
            if not records or metrics["invalid"] > max(5, len(records) // 10):
                raise ValueError(f"unexpectedly empty or invalid GSI data for {municipality}")
            result = import_snapshot(conn, source_region, sequence, updated, None, content_hash, records, metrics,
                                     priorities, started_at, started)
            print(f"{source_region}: {sequence} {result}", flush=True)
        except Exception as error:
            with conn:
                save_run(conn, source_region, started_at, started, "failed", str(error)[:300],
                         api_errors=http.errors - errors_before)
            # A municipality may withhold or revise a file. Keep its previously committed rows.
            print(f"{source_region}: {type(error).__name__}: {error}", flush=True)
