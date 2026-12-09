import hashlib
import json
import math
import re
import unicodedata
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OSM_LICENSE = "ODbL-1.0"
EARTH = 6_371_008.8
OSM_TAGS = {
    "amenity", "emergency", "healthcare", "shop", "atm", "shelter_type", "drinking_water",
    "access", "access:conditional", "toilets", "toilets:access", "toilets:access:conditional",
    "toilets:opening_hours", "toilets:wheelchair", "toilets:fee", "fee", "name", "name:ja", "name:en",
    "brand", "operator", "opening_hours", "wheelchair", "capacity", "charge", "maxstay", "parking",
    "internet_access", "internet_access:wlan", "internet_access:fee", "internet_access:free",
    "internet_access:access", "device_charging", "tourism", "leisure", "level", "addr:street",
    "addr:housenumber", "addr:full", "addr:province", "ref", "wikidata", "male", "female", "unisex", "indoor",
}
PREFECTURES = (
    "北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県", "茨城県", "栃木県", "群馬県",
    "埼玉県", "千葉県", "東京都", "神奈川県", "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県",
    "岐阜県", "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "兵庫県", "奈良県", "和歌山県",
    "鳥取県", "島根県", "岡山県", "広島県", "山口県", "徳島県", "香川県", "愛媛県", "高知県", "福岡県",
    "佐賀県", "長崎県", "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県",
)


def now():
    return datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


def config(path=None):
    path = Path(path).resolve() if path else ROOT / "config.json"
    settings = json.loads(path.read_text())
    settings["rules_file"] = path.parent / settings["rules"]
    return settings


def encode(value):
    return json.dumps(value, separators=(",", ":"), ensure_ascii=False, sort_keys=True)


def clean(value):
    return re.sub(r"[\x00-\x1f\x7f]", " ", value).strip()[:500] or None if isinstance(value, str) else None


def name_key(value):
    return re.sub(r"[\s‐‑‒–—-]+", "", unicodedata.normalize("NFKC", value).casefold()) if value else None


def usable(lat, lng):
    return math.isfinite(lat) and math.isfinite(lng) and -90 <= lat <= 90 and -180 <= lng <= 180


def distance(lat1, lng1, lat2, lng2):
    p1, p2 = math.radians(lat1), math.radians(lat2)
    a = math.sin((p1 - p2) / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(math.radians(lng1 - lng2) / 2) ** 2
    return 2 * EARTH * math.asin(math.sqrt(min(1, a)))


class Rules:
    def __init__(self, path):
        content = path.read_bytes()
        data = json.loads(content)
        self.hash = hashlib.sha256(content).hexdigest()
        self.rules = data["rules"]
        self.restricted = frozenset(data["exclude_access"])
        anchors = set()
        keys = set()
        for clauses in self.rules.values():
            for clause in clauses:
                keys.update(clause.keys() - {"$name"})
                anchors.update(key for key, condition in clause.items() if isinstance(condition, list) and key != "$name")
                for condition in clause.values():
                    if isinstance(condition, dict) and "regex" in condition:
                        condition["regex"] = re.compile(condition["regex"], re.IGNORECASE)
        self.anchors = sorted(anchors)
        self.keys = keys

    @staticmethod
    def matches(value, condition):
        if isinstance(condition, list):
            return value in condition
        if "not" in condition:
            return value not in condition["not"]
        if "regex" in condition:
            return bool(value and condition["regex"].search(value))
        return not value

    def categorize(self, tags):
        if tags.get("access") in self.restricted:
            return ()
        name = tags.get("name:ja") or tags.get("name") or tags.get("name:en")
        return tuple(category for category, choices in self.rules.items() if any(
            all(self.matches(name if key == "$name" else tags.get(key), condition) for key, condition in clause.items())
            for clause in choices
        ))


def record(source, source_id, lat, lng, prefecture, tags, categories, source_url, license_id,
           updated=None, version=0, verification="coordinate_checked"):
    name = tags.get("name:ja") or tags.get("name") or tags.get("name:en")
    address = tags.get("addr:full") or " ".join(filter(None, (tags.get("addr:street"), tags.get("addr:housenumber")))) or None
    payments = {key[8:]: value for key, value in tags.items() if key.startswith("payment:")}
    fields = {
        "source": source, "source_id": source_id, "name": name, "name_key": name_key(name),
        "lat": lat, "lng": lng, "prefecture": prefecture, "address": address,
        "brand": tags.get("brand"), "hours": tags.get("opening_hours"), "payments": encode(payments) if payments else None,
        "access": tags.get("access"), "tags": encode(tags), "categories": encode(categories),
        "source_url": source_url, "source_updated_at": updated, "source_version": version,
        "verification": verification, "license": license_id,
    }
    fields["fingerprint"] = hashlib.sha256(encode(fields).encode()).hexdigest()
    return fields
