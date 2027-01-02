-- Plans that an author is still writing (BUILD R-BLD-18 to 20). Unlike a submission a draft changes, and can be removed.
CREATE TABLE draft (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name            text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 200),
  from_submission uuid REFERENCES submission(id),
  created_at      timestamptz NOT NULL DEFAULT now()
);

-- One row for each text that is kept: the present one, which has the highest number, and the earlier ones.
CREATE TABLE draft_change (
  draft_id   uuid NOT NULL REFERENCES draft(id) ON DELETE CASCADE,
  number     integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (draft_id, number)
);

-- From which change a file has this text. It holds until the next row of the same name.
CREATE TABLE draft_file (
  draft_id uuid NOT NULL REFERENCES draft(id) ON DELETE CASCADE,
  number   integer NOT NULL,
  name     text NOT NULL,
  kind     text NOT NULL CHECK (kind IN ('ppl', 'document', 'case')),
  sha256   char(64) REFERENCES file_text(sha256), -- NULL: the file is gone from this change on
  PRIMARY KEY (draft_id, name, number)
);
CREATE INDEX draft_file_text ON draft_file (sha256);
