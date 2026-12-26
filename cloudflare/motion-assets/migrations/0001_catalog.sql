PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS collections (
  id TEXT PRIMARY KEY, name TEXT NOT NULL
);
INSERT OR IGNORE INTO collections VALUES ('chinese-kung-fu','中国功夫');
CREATE TABLE IF NOT EXISTS motions (
  id TEXT PRIMARY KEY, collection_id TEXT NOT NULL REFERENCES collections(id),
  name TEXT NOT NULL, category TEXT NOT NULL, duration REAL NOT NULL CHECK(duration>=0),
  fps REAL, frames INTEGER, observed_frames INTEGER,
  status TEXT NOT NULL DEFAULT 'private' CHECK(status IN ('private','published')),
  license TEXT NOT NULL DEFAULT '', publication_note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK(status='private' OR (length(trim(license))>0 AND length(trim(publication_note))>0))
);
CREATE TABLE IF NOT EXISTS motion_files (
  motion_id TEXT NOT NULL REFERENCES motions(id), kind TEXT NOT NULL
    CHECK(kind IN ('white_mesh','skeleton','bvh','npz','report','thumbnail')),
  object_key TEXT NOT NULL UNIQUE, size_bytes INTEGER NOT NULL CHECK(size_bytes>0),
  sha256 TEXT NOT NULL CHECK(length(sha256)=64),
  public_allowed INTEGER NOT NULL DEFAULT 0 CHECK(public_allowed IN (0,1)),
  PRIMARY KEY(motion_id,kind)
);
CREATE INDEX IF NOT EXISTS motions_collection_status ON motions(collection_id,status,created_at);
