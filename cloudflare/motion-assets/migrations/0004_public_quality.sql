-- Public summaries only. Full reports remain in private storage.
CREATE TABLE IF NOT EXISTS motion_public_quality_v1 (
  motion_id TEXT NOT NULL REFERENCES motions(id),
  source_skeleton_sha256 TEXT NOT NULL CHECK(length(source_skeleton_sha256)=64),
  summary_json TEXT NOT NULL CHECK(length(summary_json)<=12000),
  summary_sha256 TEXT NOT NULL CHECK(length(summary_sha256)=64),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(motion_id,source_skeleton_sha256)
);
