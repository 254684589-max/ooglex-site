-- Additive only: do not change existing public or private archive rows.
CREATE TABLE IF NOT EXISTS motion_authorized_exports_v1 (
  motion_id TEXT NOT NULL REFERENCES motions(id)
    CHECK(length(motion_id)=32 AND motion_id NOT GLOB '*[^0-9a-f]*'),
  kind TEXT NOT NULL CHECK(kind IN ('bvh','fbx')),
  source_skeleton_sha256 TEXT NOT NULL
    CHECK(length(source_skeleton_sha256)=64 AND source_skeleton_sha256 NOT GLOB '*[^0-9a-f]*'),
  object_key TEXT NOT NULL UNIQUE,
  size_bytes INTEGER NOT NULL CHECK(size_bytes>0),
  sha256 TEXT NOT NULL CHECK(length(sha256)=64 AND sha256 NOT GLOB '*[^0-9a-f]*'),
  qa_sha256 TEXT NOT NULL CHECK(length(qa_sha256)=64 AND qa_sha256 NOT GLOB '*[^0-9a-f]*'),
  public_allowed INTEGER NOT NULL DEFAULT 0 CHECK(public_allowed IN (0,1)),
  license TEXT NOT NULL DEFAULT '',
  publication_note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(motion_id,kind),
  CHECK(object_key='chinese-kung-fu/'||motion_id||'/exports/'||kind||'-'||sha256||'.'||kind),
  CHECK(public_allowed=0 OR (length(trim(license))>0 AND length(trim(publication_note))>0))
);
