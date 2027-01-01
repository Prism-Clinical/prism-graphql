-- The test patients of a submission. A submission never changes, so they are not among its files.
CREATE TABLE test (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT NULL REFERENCES submission(id),
  name          text NOT NULL,
  sha256        char(64) NOT NULL REFERENCES file_text(sha256),
  -- How its expected results came about (SUBMIT R-SUB-13). Set by the service, never by a page.
  origin        text NOT NULL CHECK (origin IN ('file', 'before', 'after')),
  -- Who added it later, as typed. NULL for a test that came with the plan: its author is that of the submission.
  author_name   text CHECK (length(btrim(author_name)) BETWEEN 1 AND 200),
  created_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (submission_id, sha256)
);
