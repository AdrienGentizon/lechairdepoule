BEGIN;


CREATE TABLE organization_profiles (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  organization_id INTEGER NOT NULL UNIQUE,
  biography JSONB NOT NULL DEFAULT '{"version":"1", "body": null}',
  image_storage_key TEXT,
  image_width INTEGER,
  image_height INTEGER,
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
  CONSTRAINT organization_fk FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE RESTRICT
);

COMMIT;
