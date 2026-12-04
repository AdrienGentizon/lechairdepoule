BEGIN;

CREATE TABLE organization_profiles (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  organization_id INTEGER NOT NULL UNIQUE,
  biography JSONB NOT NULL DEFAULT '{"version":"1", "body": null}',
  image_storage_key TEXT,
  image_width INTEGER,
  image_height INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  CONSTRAINT organization_fk FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE RESTRICT,
  CHECK (
    image_storage_key IS NULL
    OR (image_width IS NOT NULL AND image_height IS NOT NULL)
  )
);

CREATE TABLE organization_audio (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  organization_id INTEGER NOT NULL,
  object_storage_key TEXT NOT NULL,
  title TEXT NOT NULL,
  credits TEXT,
  position INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  CONSTRAINT organization_fk FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE RESTRICT
);

INSERT INTO organization_profiles (organization_id, biography)
SELECT
  id,
  jsonb_build_object('version', '1', 'body', description)
FROM organizations
WHERE NULLIF(TRIM(description), '') IS NOT NULL;

COMMIT;
