BEGIN;

CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;

CREATE OR REPLACE FUNCTION immutable_unaccent(value TEXT) RETURNS TEXT
LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT
AS $$ SELECT public.unaccent('public.unaccent'::regdictionary, value) $$;

CREATE INDEX IF NOT EXISTS organizations_name_trgm_idx
ON organizations USING GIN (immutable_unaccent(name) gin_trgm_ops)
WHERE deleted_at IS NULL;

COMMIT;
