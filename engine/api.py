import json
import math
import sqlite3
import threading
import time
from collections import OrderedDict, deque
from dataclasses import dataclass
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit

from .db import connect
from .model import EARTH, distance, encode, usable


@dataclass(frozen=True)
class Query:
    lat: float
    lng: float
    bounds: tuple
    radius: int | None
    category: str | None
    page: int
    limit: int


def radius_bounds(lat, lng, radius):
    step = math.degrees(radius / EARTH)
    lat_edges = max(-90, lat - step), min(90, lat + step)
    greatest = max(abs(edge) for edge in lat_edges)
    if greatest == 90:
        return (lat_edges[0], -180, lat_edges[1], 180)
    delta = step / math.cos(math.radians(greatest))
    return (lat_edges[0], (lng - delta + 180) % 360 - 180, lat_edges[1], (lng + delta + 180) % 360 - 180)


def parameters(raw, categories):
    params = parse_qs(raw, keep_blank_values=True, max_num_fields=9)
    if any(len(values) != 1 for values in params.values()):
        raise ValueError("each parameter may occur only once")
    args = {key: values[0] for key, values in params.items()}
    if args.keys() - {"lat", "lng", "radius", "bbox", "category", "page", "limit"}:
        raise ValueError("unsupported parameter")
    page, limit = int(args.get("page", "1")), int(args.get("limit", "50"))
    if not (1 <= page <= 1000 and 1 <= limit <= 250):
        raise ValueError("page must be 1–1000 and limit must be 1–250")
    category = args.get("category")
    if category is not None and category not in categories:
        raise ValueError("unknown category")
    if "bbox" in args:
        if "radius" in args or ("lat" in args) != ("lng" in args):
            raise ValueError("bbox cannot be combined with a radius")
        s, w, n, e = map(float, args["bbox"].split(","))
        width = (e - w) % 360
        if not usable(s, w) or not usable(n, e) or not (0 < n - s <= 2 and 0 < width <= 2):
            raise ValueError("bbox must be south,west,north,east, spanning up to two degrees")
        lat, lng = (float(args["lat"]), float(args["lng"])) if "lat" in args else ((s + n) / 2, (w + width / 2 + 180) % 360 - 180)
        if not usable(lat, lng):
            raise ValueError("invalid center")
        return Query(lat, lng, (s, w, n, e), None, category, page, limit)
    lat, lng = float(args.get("lat", "nan")), float(args.get("lng", "nan"))
    radius = int(args.get("radius", "800"))
    if not usable(lat, lng) or not 200 <= radius <= 2000:
        raise ValueError("provide valid lat/lng and a radius of 200–2000 meters")
    return Query(lat, lng, radius_bounds(lat, lng, radius), radius, category, page, limit)


def as_facility(row, *, meters=None):
    source_id = row["source_id"]
    return {
        "id": source_id if row["source"] == "osm" else f"{row['source']}:{source_id}",
        "name": row["name"], "categories": json.loads(row["categories"]),
        "lat": row["lat"], "lng": row["lng"], "prefecture": row["prefecture"],
        "address": row["address"], "brand": row["brand"], "openingHours": row["hours"],
        "paymentMethods": json.loads(row["payments"]) if row["payments"] else None,
        "access": row["access"], "sourceId": source_id, "source": row["source"],
        "sourceUrl": row["source_url"], "sourceUpdatedAt": row["source_updated_at"],
        "collectedAt": row["collected_at"], "verification": row["verification"],
        "license": row["license"], "tags": json.loads(row["tags"]),
        **({"distanceMeters": round(meters, 1)} if meters is not None else {}),
    }


def search(conn, query):
    s, w, n, e = query.bounds
    lon_ranges = [(w, e)] if w <= e else [(w, 180), (-180, e)]
    category = """
        AND EXISTS (SELECT 1 FROM facility_categories c WHERE c.facility_id=f.id AND c.category=?)
    """ if query.category else ""
    matching = []
    for west, east in lon_ranges:
        params = [s, n, west, east, s, n, west, east]
        if query.category:
            params.append(query.category)
        rows = conn.execute(f"""
            SELECT f.* FROM facility_space i JOIN facilities f ON i.id=f.id
            WHERE i.north>=? AND i.south<=? AND i.east>=? AND i.west<=?
              AND f.lat BETWEEN ? AND ? AND f.lng BETWEEN ? AND ? AND f.removed_at IS NULL {category}
        """, params)
        for row in rows:
            meters = distance(query.lat, query.lng, row["lat"], row["lng"])
            if query.radius is None or meters <= query.radius:
                matching.append((meters, row["id"], row))
    matching.sort()
    offset = (query.page - 1) * query.limit
    return {
        "items": [as_facility(row, meters=meters) for meters, _, row in matching[offset:offset + query.limit]],
        "page": query.page, "limit": query.limit, "total": len(matching),
        "nextPage": query.page + 1 if len(matching) > offset + query.limit else None,
    }


def metadata(conn):
    rows = [dict(row) for row in conn.execute("""
        SELECT region, sequence, source_updated_at, synced_at, rules_hash FROM sync_state ORDER BY region
    """)]
    return {"sources": rows, "lastSync": max((row["synced_at"] for row in rows), default=None)}


def percentile(values, fraction):
    return sorted(values)[max(0, math.ceil(fraction * len(values)) - 1)] if values else None


class SearchService:
    def __init__(self, path, categories, allowed_origin):
        self.path = path
        self.categories = categories
        self.allowed_origin = allowed_origin
        self.cache = OrderedDict()
        self.cache_lock = threading.Lock()
        self.durations = deque(maxlen=1000)
        self.errors = 0
        self.cache_hits = 0

    def results(self, params):
        query = parameters(params, self.categories)
        with connect(self.path, readonly=True) as conn:
            # The run marker and the rows come from the same SQLite read snapshot.
            conn.execute("BEGIN")
            revision = conn.execute("SELECT COALESCE(MAX(id),0) FROM sync_runs WHERE status='ok'").fetchone()[0]
            key = (revision, query)
            with self.cache_lock:
                previous = self.cache.get(key)
                if previous and time.monotonic() - previous[0] < 60:
                    self.cache.move_to_end(key)
                    self.cache_hits += 1
                    return previous[1]
            started = time.perf_counter_ns()
            data = search(conn, query)
            data["dataset"] = metadata(conn)
            took = (time.perf_counter_ns() - started) / 1e6
        with self.cache_lock:
            self.cache[key] = (time.monotonic(), data)
            if len(self.cache) > 64:
                self.cache.popitem(last=False)
            self.durations.append(took)
        return data


def serve(path, host, port, categories, allowed_origin=None):
    service = SearchService(path, categories, allowed_origin)

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *_):
            # Query coordinates and request paths are never written to server logs.
            return

        def do_GET(self):
            try:
                route = urlsplit(self.path)
                if route.path == "/v1/facilities":
                    data = service.results(route.query)
                elif route.path in ("/v1/metadata", "/v1/health"):
                    with connect(service.path, readonly=True) as conn:
                        data = metadata(conn)
                    with service.cache_lock:
                        data["searchMetrics"] = {
                            "samples": len(service.durations), "p95Ms": percentile(service.durations, .95),
                            "cacheHits": service.cache_hits, "errors": service.errors,
                        }
                else:
                    self.respond(404, {"error": "route not found"})
                    return
                self.respond(200, data)
            except ValueError as error:
                self.respond(400, {"error": str(error)})
            except sqlite3.Error:
                with service.cache_lock:
                    service.errors += 1
                self.respond(503, {"error": "facility database unavailable"})
            except (BrokenPipeError, ConnectionResetError):
                return

        def respond(self, status, data):
            output = encode(data).encode()
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(output)))
            self.send_header("Cache-Control", "no-store")
            if service.allowed_origin:
                self.send_header("Access-Control-Allow-Origin", service.allowed_origin)
            self.end_headers()
            self.wfile.write(output)

    with ThreadingHTTPServer((host, port), Handler) as server:
        print(f"Spot Search API listening on {host}:{port}", flush=True)
        server.serve_forever()
