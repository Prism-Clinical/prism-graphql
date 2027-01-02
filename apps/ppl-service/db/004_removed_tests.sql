-- A test that somebody removed. The row stays, so that the page can say who removed it and when, and it no longer runs.
ALTER TABLE test
  ADD COLUMN removed_at timestamptz,
  ADD COLUMN removed_by text CHECK (length(btrim(removed_by)) BETWEEN 1 AND 200), -- identity not verified
  ADD CHECK ((removed_at IS NULL) = (removed_by IS NULL)),
  DROP CONSTRAINT test_submission_id_sha256_key;
-- The same text can be added again once it was removed.
CREATE UNIQUE INDEX test_once ON test (submission_id, sha256) WHERE removed_at IS NULL;
