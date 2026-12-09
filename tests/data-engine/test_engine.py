from pathlib import Path
from tempfile import TemporaryDirectory
import json
import unittest

from engine.api import SearchService, parameters, search
from engine.db import connect, import_snapshot
from engine.export import export
from engine.model import OSM_LICENSE, Rules, config, now, record
from engine.validate import verify

import time


def osm(source_id, name, lat=33.5671, lng=133.5438, version=1):
    return record("osm", f"node/{source_id}", lat, lng, "高知県", {"name": name}, ("toilet",),
                  f"https://www.openstreetmap.org/node/{source_id}", OSM_LICENSE, version=version)


class EngineTest(unittest.TestCase):
    def setUp(self):
        self.temp = TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.path = Path(self.temp.name) / "spot.sqlite3"
        self.config = config()
        self.rules = Rules(self.config["rules_file"])

    def load(self, rows, sequence, region="shikoku"):
        with connect(self.path) as conn:
            return import_snapshot(conn, region, sequence, now(), None, self.rules.hash, iter(rows),
                                   {"duplicates": 0, "invalid": 0, "api_errors": 0}, self.config["priorities"],
                                   now(), time.monotonic())

    def test_incremental_lifecycle_and_cache_invalidation(self):
        self.assertEqual(self.load([osm(1, "before"), osm(2, "removed"), osm(2, "repeat")], 1)["duplicates"], 1)
        service = SearchService(self.path, self.rules.rules, None)
        query = "lat=33.5671&lng=133.5438&radius=200&category=toilet"
        self.assertEqual([row["name"] for row in service.results(query)["items"]], ["before", "removed"])
        service.results(query)
        self.assertEqual(service.cache_hits, 1)
        modified = self.load([osm(1, "after", version=2), osm(3, "added")], 2)
        self.assertEqual((modified["added"], modified["updated"], modified["removed"]), (1, 1, 1))
        self.assertEqual([row["name"] for row in service.results(query)["items"]], ["after", "added"])
        repeated = self.load([osm(1, "after", version=2), osm(3, "added")], 2)
        self.assertEqual((repeated["added"], repeated["updated"], repeated["removed"]), (0, 0, 0))
        with connect(self.path, readonly=True) as conn:
            self.assertEqual(conn.execute("SELECT COUNT(*) FROM facility_space").fetchone()[0], 2)
            self.assertIsNotNone(conn.execute("SELECT removed_at FROM facilities WHERE source_id='node/2'").fetchone()[0])

    def test_transaction_rollback_and_source_overlap(self):
        self.load([osm(3, "present")], 1)
        self.load([osm(3, "present"), osm(4, "other")], 1, "neighbor")

        def broken():
            yield osm(6, "partial")
            raise ValueError("interrupted fixture")

        with connect(self.path) as conn:
            with self.assertRaises(ValueError):
                import_snapshot(conn, "shikoku", 2, now(), None, "rules", broken(), {"duplicates": 0, "invalid": 0, "api_errors": 0},
                                self.config["priorities"], now(), time.monotonic())
            self.assertEqual(conn.execute("SELECT sequence FROM sync_state WHERE region='shikoku'").fetchone()[0], 1)
        self.load([], 2)
        with connect(self.path, readonly=True) as conn:
            self.assertEqual(conn.execute("SELECT COUNT(*) FROM facility_space").fetchone()[0], 2)

    def test_pagination_bbox_and_no_unsafe_merge(self):
        nearby = record("gsi", "municipality/ref", 33.5671, 133.5438, "高知県", {"name": "テスト施設"}, ("toilet",),
                        "https://hinanmap.gsi.go.jp/index.html", "PDL-1.0")
        self.load([osm(1, "テスト施設"), osm(2, "別施設", lat=33.568), nearby], 1)
        with connect(self.path, readonly=True) as conn:
            self.assertEqual(conn.execute("SELECT COUNT(*) FROM match_candidates").fetchone()[0], 1)
            query = "bbox=33.565,133.54,33.57,133.55&category=toilet&limit=1&page=2"
            page = search(conn, parameters(query, self.rules.rules))
            self.assertEqual(page["total"], 3)
            self.assertEqual(page["items"][0]["id"], "gsi:municipality/ref")
            self.assertEqual(page["nextPage"], 3)
        for query in ("lat=nan&lng=140", "lat=91&lng=140", "lat=33&lng=133&radius=199", "bbox=30,100,50,160"):
            with self.assertRaises(ValueError):
                parameters(query, self.rules.rules)

    def test_rules_require_explicit_access_and_payment_evidence(self):
        self.assertEqual(self.rules.categorize({"shop": "convenience"}), ("shop",))
        self.assertEqual(self.rules.categorize({"shop": "convenience", "toilets": "yes"}), ("convenience", "shop"))
        self.assertEqual(self.rules.categorize({"amenity": "parking", "fee": "yes", "charge": "300 JPY/30 min"}), ("coin", "parking"))
        self.assertEqual(self.rules.categorize({"amenity": "toilets", "access": "private"}), ())
        self.assertEqual(self.rules.categorize({"internet_access": "wlan", "internet_access:fee": "yes"}), ())
        self.assertIsNone(osm(3, "施設")["payments"])
        self.assertIsNone(osm(3, "施設")["address"])

    def test_export_preserves_all_cells_and_removes_obsolete_files(self):
        output = Path(self.temp.name) / "site"
        self.load([osm(1, "before"), osm(2, "west", lng=133.5249)], 1)
        with connect(self.path, readonly=True) as conn:
            first = export(conn, self.path, output, self.config)
        checked = verify(output, False)
        self.assertEqual((first["count"], checked["cells"], checked["citiesWithin800m"]["高知"]), (2, 2, 1))
        self.assertEqual(len(first["distribution"]), 47)
        self.load([osm(1, "after", version=2)], 2)
        with connect(self.path, readonly=True) as conn:
            export(conn, self.path, output, self.config)
        after = verify(output, False)
        self.assertEqual((after["count"], after["cells"]), (1, 1))
        self.assertNotEqual(checked["revision"], after["revision"])


if __name__ == "__main__":
    unittest.main()
