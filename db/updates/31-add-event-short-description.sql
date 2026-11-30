BEGIN;

ALTER TABLE events ADD COLUMN short_description TEXT;

UPDATE events
SET short_description = metadata->>'shortDescription'
WHERE metadata->>'shortDescription' IS NOT NULL;

COMMIT;
