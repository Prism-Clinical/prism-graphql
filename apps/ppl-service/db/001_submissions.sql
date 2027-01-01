-- The database of ppl-service. It is not prism_db, and its migrations are not in shared/data-layer.
BEGIN;

-- Every text once, under its own SHA-256. `text` is NULL once an operator has removed it (README).
CREATE TABLE file_text (
  sha256 char(64) PRIMARY KEY,
  text   text,
  bytes  integer NOT NULL
);

-- One save of a plan. Never changed afterwards.
CREATE TABLE submission (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  library       text NOT NULL,
  version       text NOT NULL,
  number        integer NOT NULL,
  author_name   text NOT NULL CHECK (length(btrim(author_name)) BETWEEN 1 AND 200), -- identity not verified
  library_build text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (library, version, number)
);

CREATE TABLE submission_file (
  submission_id uuid NOT NULL REFERENCES submission(id),
  position      integer NOT NULL,
  role          text NOT NULL CHECK (role IN ('plan', 'part', 'document')),
  name          text NOT NULL,
  sha256        char(64) NOT NULL REFERENCES file_text(sha256),
  PRIMARY KEY (submission_id, position)
);

COMMIT;
