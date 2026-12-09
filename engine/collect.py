import fcntl
import hashlib
import json
import os
import re
import sqlite3
import time
import zipfile
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

import osmium
from shapely import Point, STRtree, from_wkb, make_valid, prepare
from shapely.geometry import mapping, shape

from .db import connect, import_snapshot, save_run
from .government import import_gsi
from .model import OSM_LICENSE, OSM_TAGS, Rules, clean, now, record, usable

HTTPS_HOSTS = {"download.geofabrik.de", "nlftp.mlit.go.jp", "hinanmap.gsi.go.jp"}


class Download:
    def __init__(self):
        self.errors = 0

    def get(self, url, path, *, resume=False, conditional=False):
        if urlsplit(url).scheme != "https" or urlsplit(url).hostname not in HTTPS_HOSTS:
            raise ValueError("unrecognized source URL")
        partial = path.with_name(path.name + ".part")
        headers_file = path.with_name(path.name + ".http.json")
        for attempt in range(4):
            headers = {"User-Agent": "TacCityPark-Spot-Data-Engine/0.1 (regional open-data sync)"}
            if conditional and path.exists() and headers_file.exists():
                headers.update(json.loads(headers_file.read_text()))
            offset = partial.stat().st_size if resume and partial.exists() else 0
            if offset:
                headers["Range"] = f"bytes={offset}-"
            try:
                with urlopen(Request(url, headers=headers), timeout=90) as response:
                    if response.status == 206:
                        if not response.headers.get("Content-Range", "").startswith(f"bytes {offset}-"):
                            raise OSError("response has the wrong byte range")
                        mode = "ab"
                    else:
                        mode = "wb"
                    with partial.open(mode) as output:
                        while chunk := response.read(1024 * 1024):
                            output.write(chunk)
                    if response.headers.get("Content-Length") and partial.stat().st_size != (
                        int(response.headers["Content-Length"]) + (offset if mode == "ab" else 0)
                    ):
                        raise OSError("download is incomplete")
                    partial.replace(path)
                    validators = {key: response.headers[val] for key, val in (
                        ("If-None-Match", "ETag"), ("If-Modified-Since", "Last-Modified")
                    ) if response.headers.get(val)}
                    headers_file.write_text(json.dumps(validators))
                    return True
            except HTTPError as error:
                if error.code == 304 and path.exists():
                    return False
                self.errors += 1
                if error.code < 500 and error.code not in (408, 416, 429):
                    raise
                if error.code == 416:
                    partial.unlink(missing_ok=True)
                retry = error.headers.get("Retry-After")
                if attempt == 3:
                    raise
                if retry:
                    seconds = int(retry) if retry.isdigit() else (
                        parsedate_to_datetime(retry) - datetime.now(timezone.utc)
                    ).total_seconds()
                    if seconds > 120:
                        raise
                    time.sleep(max(0, seconds, 2 ** attempt))
                    continue
            except (URLError, OSError) as error:
                self.errors += 1
                if attempt == 3:
                    raise error
            time.sleep(2 ** attempt)
        raise OSError("source download failed")


def replication_state(path):
    fields = dict(line.split("=", 1) for line in path.read_text().splitlines() if "=" in line and not line.startswith("#"))
    return int(fields["sequenceNumber"]), fields["timestamp"].replace("\\:", ":")


def pbf_state(path):
    with osmium.io.Reader(str(path)) as reader:
        header = reader.header()
        return int(header.get("osmosis_replication_sequence_number")), header.get("osmosis_replication_timestamp")


def apply_diffs(original, changes, output, sequence, timestamp, update_url):
    partial = output.with_name(".merge.osm.pbf")
    partial.unlink(missing_ok=True)
    header = osmium.io.Header()
    header.set("osmosis_replication_sequence_number", str(sequence))
    header.set("osmosis_replication_timestamp", timestamp)
    header.set("osmosis_replication_base_url", update_url)
    merge = osmium.MergeInputReader()
    for diff in changes:
        merge.add_file(str(diff))
    with osmium.io.Reader(str(original)) as reader:
        writer = osmium.io.Writer(str(partial), header)
        try:
            merge.apply_to_reader(reader, writer)
        finally:
            writer.close()
    partial.replace(output)


def acquire_pbf(directory, region, urls, current, settings, http, seed):
    update_url = urls["updates"].rstrip("/")
    state = directory / "upstream.state"
    http.get(f"{update_url}/state.txt", state, conditional=True)
    remote, remote_time = replication_state(state)
    original = directory / f"{current}.osm.pbf"
    if current is not None and remote < current:
        raise ValueError("upstream replication sequence moved backward")
    checkpoint = directory / f"{remote}.osm.pbf"
    if (current is None or not original.exists()) and checkpoint.is_file() and pbf_state(checkpoint) == (remote, remote_time):
        # A validated extract can survive an interruption before its DB transaction.
        return checkpoint, remote, remote_time
    if current is None or not original.exists():
        if seed and seed.exists():
            latest = seed
        else:
            latest = directory / "bootstrap.osm.pbf"
            checksum = directory / "bootstrap.md5"
            http.get(urls["pbf"] + ".md5", checksum, conditional=True)
            expected = checksum.read_text().split()[0]
            if not re.fullmatch("[0-9a-fA-F]{32}", expected):
                raise ValueError("Geofabrik checksum format has changed")
            if not latest.exists() or digest_file(latest, "md5") != expected.lower():
                http.get(urls["pbf"], latest, resume=True)
            if digest_file(latest, "md5") != expected.lower():
                latest.unlink(missing_ok=True)
                raise ValueError("PBF checksum changed during download; retry the next sync")
        current, original_time = pbf_state(latest)
        if not original_time:
            raise ValueError(f"{region}: missing PBF timestamp")
        original = directory / f"{current}.osm.pbf"
        if latest == seed:
            if not original.exists():
                os.link(latest, original)
        elif not original.exists():
            latest.replace(original)
        else:
            latest.unlink()
    if remote <= current:
        return original, current, pbf_state(original)[1]
    target = min(remote, current + settings["max_diffs_per_run"])
    output = directory / f"{target}.osm.pbf"
    if output.exists() and pbf_state(output)[0] == target:
        return output, target, pbf_state(output)[1]
    updates = []
    timestamp = remote_time
    for sequence in range(current + 1, target + 1):
        path = f"{sequence:09d}"
        key = f"{path[:3]}/{path[3:6]}/{path[6:]}"
        change = directory / f"{sequence}.osc.gz"
        if not change.exists():
            http.get(f"{update_url}/{key}.osc.gz", change, resume=True)
        if sequence == target and target != remote:
            target_state = directory / f"{sequence}.state"
            http.get(f"{update_url}/{key}.state.txt", target_state, conditional=True)
            actual, timestamp = replication_state(target_state)
            if actual != target:
                raise ValueError("replication state does not match the requested sequence")
        updates.append(change)
    apply_diffs(original, updates, output, target, timestamp, update_url)
    return output, target, timestamp


def digest_file(path, algorithm="sha256"):
    with path.open("rb") as source:
        return hashlib.file_digest(source, algorithm).hexdigest()


class Prefectures:
    def __init__(self, codes, settings, sources, http):
        self.labels = []
        geometries = []
        for code in codes:
            path = sources / f"n03-{code}.zip"
            if not path.exists():
                http.get(settings["base"].format(code=code), path, resume=True)
            with zipfile.ZipFile(path) as archive:
                names = [name for name in archive.namelist() if name.lower().endswith(f"_{code}.geojson")]
                if len(names) != 1:
                    raise ValueError("expected one GeoJSON file in the N03 ZIP")
                data = json.loads(archive.read(names[0]))
            # N03 EPSG:6668 geodetic coordinates use longitude/latitude in the GeoJSON.
            for feature in data["features"]:
                label = feature["properties"]["N03_001"]
                if not label or not feature["geometry"]:
                    continue
                geom = shape(feature["geometry"])
                if not geom.is_valid:
                    geom = make_valid(geom)
                if not geom.is_empty:
                    geometries.append(geom)
                    self.labels.append(label)
        self.tree = STRtree(geometries)

    def find(self, lat, lng):
        hits = {self.labels[index] for index in self.tree.query(Point(lng, lat), predicate="intersects")}
        return next(iter(hits)) if len(hits) == 1 else None


def extract_osm(path, rules, prefectures, coverage, metrics, location_storage="flex_mem"):
    factory = osmium.geom.WKBFactory()
    prepare(coverage)
    allowed_tags = OSM_TAGS | rules.keys
    # Only classified multipolygon relations need locality reconstruction.
    anchors = osmium.filter.KeyFilter(*rules.anchors)
    reader = osmium.FileProcessor(str(path)).with_locations(location_storage).with_areas(anchors)
    reader.with_filter(osmium.filter.KeyFilter(*rules.anchors))
    for item in reader:
        tags = {tag.k: value for tag in item.tags
                if (tag.k in allowed_tags or tag.k.startswith("payment:")) and (value := clean(tag.v))}
        categories = rules.categorize(tags)
        if not categories:
            continue
        kind = item.type_str()
        if kind == "r":
            continue
        try:
            if kind == "n":
                lat, lng = item.location.lat, item.location.lon
                key = f"node/{item.id}"
            elif kind == "w":
                if item.is_closed():
                    # The corresponding Area callback represents the interior if present.
                    continue
                center = from_wkb(bytes.fromhex(factory.create_linestring(item))).interpolate(0.5, normalized=True)
                lat, lng = center.y, center.x
                key = f"way/{item.id}"
            else:
                geom = from_wkb(bytes.fromhex(factory.create_multipolygon(item)))
                center = geom.representative_point()
                lat, lng = center.y, center.x
                key = f"{'way' if item.from_way() else 'relation'}/{item.orig_id()}"
        except (osmium.InvalidLocationError, RuntimeError, ValueError):
            metrics["invalid"] += 1
            continue
        if not usable(lat, lng):
            metrics["invalid"] += 1
            continue
        if not coverage.covers(Point(lng, lat)):
            # Geofabrik includes some complete ways outside the regional polygon.
            continue
        if "convenience" in categories:
            categories = tuple(category for category in categories if category != "toilet")
        raw_time = str(item.timestamp)
        updated = raw_time if not raw_time.startswith("1970-01-01") else None
        yield record("osm", key, round(lat, 7), round(lng, 7), prefectures.find(lat, lng), tags, categories,
                     f"https://www.openstreetmap.org/{key}", OSM_LICENSE, updated, item.version)


def prune(directory, sequence):
    applied = sorted((int(path.name.split(".")[0]), path) for path in directory.glob("*.osm.pbf")
                     if path.name.split(".")[0].isdigit() and int(path.name.split(".")[0]) <= sequence)
    for _, path in applied[:-2]:
        path.unlink()
    for path in directory.glob("*.osc.gz"):
        if int(path.name.split(".")[0]) <= sequence:
            path.unlink()


def backup_database(conn, path):
    temporary = path.with_suffix(".part")
    temporary.unlink(missing_ok=True)
    target = sqlite3.connect(temporary)
    try:
        conn.backup(target)
    finally:
        target.close()
    temporary.replace(path)


def sync(work, db_path, settings, regions, seed_directory=None, storage="flex_mem"):
    work.mkdir(parents=True, exist_ok=True)
    sources = work / "sources"
    sources.mkdir(exist_ok=True)
    with (work / "sync.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        http = Download()
        index_path = sources / "geofabrik-index.json"
        started_at, started = now(), time.monotonic()
        try:
            http.get(settings["geofabrik_index"], index_path, conditional=True)
        except (URLError, OSError) as error:
            with connect(db_path) as conn, conn:
                for region in regions:
                    save_run(conn, region, started_at, started, "failed", f"Geofabrik index: {error}"[:300],
                             api_errors=http.errors if region == regions[0] else 0)
            raise
        features = {f["properties"]["id"]: f for f in json.loads(index_path.read_text())["features"]
                    if f["properties"].get("parent") == "japan"}
        rules = Rules(settings["rules_file"])
        failures = []
        with connect(db_path) as conn:
            for region in regions:
                directory = sources / region
                directory.mkdir(exist_ok=True)
                started_at, started = now(), time.monotonic()
                initial_errors = http.errors
                metrics = {"duplicates": 0, "invalid": 0}
                try:
                    feature = features[region]
                    urls = feature["properties"]["urls"]
                    last = conn.execute("SELECT * FROM sync_state WHERE region=?", (region,)).fetchone()
                    seed = seed_directory / f"{region}-latest.osm.pbf" if seed_directory else None
                    path, sequence, timestamp = acquire_pbf(directory, region, urls, last["sequence"] if last else None,
                                                            settings, http, seed)
                    if last and sequence == last["sequence"] and last["rules_hash"] == rules.hash:
                        with conn:
                            save_run(conn, region, started_at, started, "unchanged", f"sequence {sequence}",
                                     api_errors=http.errors - initial_errors)
                        print(f"{region}: unchanged ({sequence})", flush=True)
                        continue
                    codes = settings["boundaries"]["area_codes"][region]
                    prefectures = Prefectures(codes, settings["boundaries"], sources, http)
                    boundary = make_valid(shape(feature["geometry"]))
                    # Slightly shrink the generalized outline before declaring complete coverage.
                    coverage = mapping(boundary.buffer(-0.001).simplify(0.0008, preserve_topology=True))
                    rows = extract_osm(path, rules, prefectures, boundary, metrics, storage)
                    metrics["api_errors"] = http.errors - initial_errors
                    if last:
                        backup_database(conn, work / "previous.sqlite3")
                    changed = import_snapshot(conn, region, sequence, timestamp, coverage, rules.hash, rows, metrics,
                                              settings["priorities"], started_at, started)
                    prune(directory, sequence)
                    print(json.dumps({"region": region, "sequence": sequence, **changed}, ensure_ascii=False), flush=True)
                except Exception as error:
                    with conn:
                        save_run(conn, region, started_at, started, "failed", str(error)[:300],
                                 api_errors=http.errors - initial_errors)
                    failures.append(region)
                    print(f"{region}: {error}", flush=True)
            municipalities = [code for region in regions for code in settings.get("gsi", {}).get(region, ())]
            import_gsi(conn, sources, municipalities, http, settings["priorities"])
        if failures:
            raise RuntimeError(f"sync failed for {', '.join(failures)}; last committed records retained")
        return db_path
