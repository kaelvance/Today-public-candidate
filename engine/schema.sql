PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS facilities (
  id INTEGER PRIMARY KEY,
  source TEXT NOT NULL,
  source_id TEXT NOT NULL,
  name TEXT,
  name_key TEXT,
  lat REAL NOT NULL CHECK(lat BETWEEN -90 AND 90),
  lng REAL NOT NULL CHECK(lng BETWEEN -180 AND 180),
  prefecture TEXT,
  address TEXT,
  brand TEXT,
  hours TEXT,
  payments TEXT,
  access TEXT,
  tags TEXT NOT NULL,
  categories TEXT NOT NULL,
  source_url TEXT NOT NULL,
  source_updated_at TEXT,
  source_version INTEGER NOT NULL DEFAULT 0,
  collected_at TEXT NOT NULL,
  verification TEXT NOT NULL,
  license TEXT NOT NULL,
  fingerprint TEXT NOT NULL,
  removed_at TEXT,
  UNIQUE(source, source_id)
);
CREATE INDEX IF NOT EXISTS facilities_names ON facilities(name_key) WHERE removed_at IS NULL;
CREATE VIRTUAL TABLE IF NOT EXISTS facility_space USING rtree(id, south, north, west, east);

CREATE TRIGGER IF NOT EXISTS facility_insert AFTER INSERT ON facilities WHEN new.removed_at IS NULL
BEGIN
  INSERT INTO facility_space VALUES(new.id, new.lat, new.lat, new.lng, new.lng);
END;
CREATE TRIGGER IF NOT EXISTS facility_change AFTER UPDATE OF lat, lng, removed_at ON facilities
BEGIN
  DELETE FROM facility_space WHERE id = new.id;
  INSERT INTO facility_space SELECT new.id, new.lat, new.lat, new.lng, new.lng WHERE new.removed_at IS NULL;
END;
CREATE TRIGGER IF NOT EXISTS facility_delete AFTER DELETE ON facilities
BEGIN
  DELETE FROM facility_space WHERE id = old.id;
END;

CREATE TABLE IF NOT EXISTS presence (
  region TEXT NOT NULL,
  facility_id INTEGER NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  PRIMARY KEY(region, facility_id)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS presence_by_facility ON presence(facility_id);
CREATE TABLE IF NOT EXISTS facility_categories (
  facility_id INTEGER NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  PRIMARY KEY(facility_id, category)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS category_members ON facility_categories(category, facility_id);

CREATE TABLE IF NOT EXISTS sync_state (
  region TEXT PRIMARY KEY,
  sequence INTEGER NOT NULL,
  source_updated_at TEXT,
  synced_at TEXT NOT NULL,
  coverage TEXT,
  rules_hash TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sync_runs (
  id INTEGER PRIMARY KEY,
  region TEXT NOT NULL,
  started_at TEXT NOT NULL,
  ended_at TEXT NOT NULL,
  elapsed_ms REAL NOT NULL,
  status TEXT NOT NULL,
  added INTEGER NOT NULL DEFAULT 0,
  updated INTEGER NOT NULL DEFAULT 0,
  removed INTEGER NOT NULL DEFAULT 0,
  duplicates INTEGER NOT NULL DEFAULT 0,
  invalid INTEGER NOT NULL DEFAULT 0,
  api_errors INTEGER NOT NULL DEFAULT 0,
  detail TEXT
);

CREATE TABLE IF NOT EXISTS match_candidates (
  preferred_id INTEGER NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  other_id INTEGER NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  distance_m REAL NOT NULL,
  PRIMARY KEY(preferred_id, other_id)
) WITHOUT ROWID;
