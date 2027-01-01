-- Independent private pilot database. Never apply to the public motion catalog.
CREATE TABLE IF NOT EXISTS motion_jobs_v1 (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  request_id TEXT NOT NULL,
  name TEXT NOT NULL,
  mode TEXT NOT NULL CHECK(mode IN ('standard','advanced')),
  start_seconds INTEGER NOT NULL CHECK(start_seconds BETWEEN 0 AND 600),
  duration_seconds INTEGER NOT NULL CHECK(duration_seconds BETWEEN 1 AND 600),
  mime TEXT NOT NULL,
  size_bytes INTEGER NOT NULL CHECK(size_bytes BETWEEN 0 AND 20971520),
  status TEXT NOT NULL CHECK(status IN ('uploading','stored','failed','deleting','deleted')),
  object_key TEXT NOT NULL UNIQUE,
  sha256 TEXT,
  created_ms INTEGER NOT NULL,
  updated_ms INTEGER NOT NULL,
  consent_version TEXT NOT NULL,
  UNIQUE(owner_id,request_id)
);
CREATE INDEX IF NOT EXISTS motion_jobs_v1_owner_created ON motion_jobs_v1(owner_id,created_ms DESC);
CREATE INDEX IF NOT EXISTS motion_jobs_v1_owner_status ON motion_jobs_v1(owner_id,status);
CREATE TABLE IF NOT EXISTS motion_jobs_rate_v1 (
  owner_id TEXT PRIMARY KEY,
  window_ms INTEGER NOT NULL,
  hits INTEGER NOT NULL CHECK(hits BETWEEN 1 AND 30)
);
