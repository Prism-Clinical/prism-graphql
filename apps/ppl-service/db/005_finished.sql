-- The mark that a version is finished (SUBMIT R-SUB-5): from then on it means the text of this one submission.
ALTER TABLE submission
  ADD COLUMN finished_at timestamptz,
  ADD COLUMN finished_by text CHECK (length(btrim(finished_by)) BETWEEN 1 AND 200), -- identity not verified
  ADD CHECK ((finished_at IS NULL) = (finished_by IS NULL));
CREATE UNIQUE INDEX submission_finished_once ON submission (library, version) WHERE finished_at IS NOT NULL;
