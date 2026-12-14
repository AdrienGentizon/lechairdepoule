BEGIN;

CREATE TABLE user_profiles (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id INTEGER NOT NULL UNIQUE,
  biography JSONB NOT NULL DEFAULT '{"version":"1", "body": null}',
  social_links JSONB NOT NULL DEFAULT '{"version":"1", "links": []}',
  image_storage_key TEXT,
  image_width INTEGER,
  image_height INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CHECK (
    image_storage_key IS NULL
    OR (image_width IS NOT NULL AND image_height IS NOT NULL)
  )
);

COMMIT;
