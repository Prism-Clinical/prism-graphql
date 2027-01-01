-- A test that was taken over from another submission of the plan (SUBMIT R-SUB-15). NULL for every other test.
ALTER TABLE test ADD COLUMN taken_from uuid REFERENCES submission(id);
