-- Takes db/004_removed_tests.sql and db/005_finished.sql back, for the service before them. It changes nothing when they are not there.
SELECT to_regclass('public.test_once') IS NOT NULL AS there \gset
\if :there
SET ROLE ppl;
-- The earlier service would run a removed test again, and its rule allows a text only once.
DELETE FROM test WHERE removed_at IS NOT NULL;
ALTER TABLE test DROP COLUMN removed_at, DROP COLUMN removed_by;
DROP INDEX IF EXISTS test_once;
ALTER TABLE test ADD CONSTRAINT test_submission_id_sha256_key UNIQUE (submission_id, sha256);
ALTER TABLE submission DROP COLUMN finished_at, DROP COLUMN finished_by;
\endif
