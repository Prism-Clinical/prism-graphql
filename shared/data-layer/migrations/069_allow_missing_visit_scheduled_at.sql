-- A visit synced from Epic may have no start time. Store that as NULL instead
-- of inventing one. When the row was stored stays in visits.created_at.
-- Existing rows are not changed.
ALTER TABLE visits ALTER COLUMN scheduled_at DROP NOT NULL;
