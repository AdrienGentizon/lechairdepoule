BEGIN;

ALTER TABLE users ADD COLUMN cms_tos_accepted_at TIMESTAMPTZ;

ALTER TABLE users ADD COLUMN www_tos_accepted_at TIMESTAMPTZ;

UPDATE users SET www_tos_accepted_at = tos_accepted_at;

COMMIT;
