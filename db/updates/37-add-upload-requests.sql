BEGIN;

CREATE TABLE upload_requests (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id INTEGER NOT NULL,
  organization_id INTEGER,
  media_type TEXT NOT NULL CHECK (media_type IN ('AUDIO', 'IMAGE')),
  storage_provider TEXT NOT NULL CHECK (storage_provider IN ('R2', 'BUNNY')),
  object_key TEXT NOT NULL,
  validated_object_key TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  validated_at TIMESTAMPTZ,
  CONSTRAINT user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
  CONSTRAINT organization_fk FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE RESTRICT,
  CONSTRAINT upload_requests_object_uq UNIQUE (storage_provider, object_key)
);

CREATE INDEX upload_requests_user_media_created_idx
  ON upload_requests (user_id, media_type, created_at);

COMMIT;
