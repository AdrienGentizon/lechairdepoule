BEGIN;

UPDATE users SET www_tos_accepted_at = tos_accepted_at
WHERE www_tos_accepted_at IS NULL AND tos_accepted_at IS NOT NULL;

ALTER TABLE users DROP COLUMN tos_accepted_at;

COMMIT;
