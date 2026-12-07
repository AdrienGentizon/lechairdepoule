BEGIN;

ALTER TABLE organization_profiles
ADD COLUMN social_links JSONB NOT NULL DEFAULT '{"version":"1", "links": []}';

COMMIT;
