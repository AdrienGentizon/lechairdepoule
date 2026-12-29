CREATE TABLE IF NOT EXISTS auth_users (
	"id" text NOT NULL PRIMARY KEY,
	"name" text NOT NULL,
	"email" text NOT NULL UNIQUE,
	"emailVerified" boolean NOT NULL,
	"image" text,
	"createdAt" timestamptz NOT NULL,
	"updatedAt" timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS auth_sessions (
	"id" text NOT NULL PRIMARY KEY,
	"userId" text NOT NULL,
	"token" text NOT NULL UNIQUE,
	"expiresAt" timestamptz NOT NULL,
	"ipAddress" text,
	"userAgent" text,
	"createdAt" timestamptz NOT NULL,
	"updatedAt" timestamptz NOT NULL,
	FOREIGN KEY ("userId") REFERENCES auth_users ("id") ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS auth_sessions_userId_idx ON auth_sessions ("userId");

CREATE TABLE IF NOT EXISTS auth_accounts (
	"id" text NOT NULL PRIMARY KEY,
	"userId" text NOT NULL,
	"accountId" text NOT NULL,
	"providerId" text NOT NULL,
	"accessToken" text,
	"refreshToken" text,
	"accessTokenExpiresAt" timestamptz,
	"refreshTokenExpiresAt" timestamptz,
	"scope" text,
	"idToken" text,
	"password" text,
	"createdAt" timestamptz NOT NULL,
	"updatedAt" timestamptz NOT NULL,
	FOREIGN KEY ("userId") REFERENCES auth_users ("id") ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS auth_accounts_userId_idx ON auth_accounts ("userId");

CREATE TABLE IF NOT EXISTS auth_verifications (
	"id" text NOT NULL PRIMARY KEY,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expiresAt" timestamptz NOT NULL,
	"createdAt" timestamptz NOT NULL,
	"updatedAt" timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS auth_verifications_identifier_idx ON auth_verifications ("identifier");

CREATE TABLE users (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    pseudo TEXT UNIQUE,
    created_at TIMESTAMPTZ,
    banned_at TIMESTAMPTZ,
    deleted_at TIMESTAMPTZ,
    www_tos_accepted_at TIMESTAMPTZ,
    cms_tos_accepted_at TIMESTAMPTZ,
    banned_by INTEGER,
    role TEXT,
    auth_id TEXT UNIQUE NOT NULL,
    auth_provider TEXT NOT NULL,
    slug TEXT UNIQUE,
    CONSTRAINT banned_by_fk FOREIGN KEY (banned_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE conversations (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    image_width INTEGER,
    image_height INTEGER,
    image_key TEXT,
	created_by INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    deleted_at TIMESTAMPTZ,
    reported_at TIMESTAMPTZ,
    reported_by INTEGER,
    type TEXT NOT NULL DEFAULT 'TOPIC',
    is_pinned BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT user_fk FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT reported_by_fk FOREIGN KEY (reported_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE messages (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    body TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ,
    reported_at TIMESTAMPTZ,
    reported_by INTEGER,
    deleted_at TIMESTAMPTZ,
    deleted_by INTEGER,
    user_id INTEGER NOT NULL,
    conversation_id INTEGER,
    parent_message_id INTEGER,
    CONSTRAINT user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT reported_by_fk FOREIGN KEY (reported_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT deleted_by_fk FOREIGN KEY (deleted_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT conversation_fk FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE RESTRICT,
    CONSTRAINT parent_message_fk FOREIGN KEY (parent_message_id) REFERENCES messages(id) ON DELETE RESTRICT
);

CREATE TABLE notifications (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL,
    read_at TIMESTAMPTZ,
    message_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    type TEXT NOT NULL DEFAULT 'mention',
    CONSTRAINT user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT message_fk FOREIGN KEY (message_id) REFERENCES messages(id) ON DELETE CASCADE,
    CONSTRAINT notification_uq UNIQUE(message_id, user_id)
);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_unread ON notifications(user_id, read_at) WHERE read_at IS NULL;

CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE locations (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT,
    street TEXT,
    zipcode TEXT,
    city TEXT NOT NULL,
    country TEXT NOT NULL,
    coordinates GEOGRAPHY(Point, 4326),
    provider TEXT,
    name_normalized TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX locations_name_normalized_city_uq
ON locations (name_normalized, city)
WHERE name_normalized IS NOT NULL;

CREATE UNIQUE INDEX locations_city_uq
ON locations (country, city, (COALESCE(zipcode, '')))
WHERE name IS NULL AND street IS NULL;

CREATE TABLE organizations (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    managed_by INTEGER NOT NULL,
    type TEXT,
    name TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    image_width INTEGER,
    image_height INTEGER,
    location_id INTEGER,
    country TEXT NOT NULL,
    zipcode TEXT NOT NULL,
    city TEXT NOT NULL,
    street TEXT,
    metadata JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    deleted_at TIMESTAMPTZ,
    slug TEXT UNIQUE,
    capacity INTEGER,
    CONSTRAINT user_fk FOREIGN KEY (managed_by) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT location_fk FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE RESTRICT
);

CREATE TABLE organization_members (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    organization_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,
    CONSTRAINT user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT organization_fk FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE RESTRICT,
    CONSTRAINT member_uq UNIQUE(organization_id, user_id)
);

CREATE TABLE events (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    short_description TEXT,
    description TEXT,
    location_id INTEGER,
    venue TEXT,
    venue_id INTEGER,
    price TEXT,
    sold_out_at TIMESTAMPTZ, -- ongoing deprecation
    url TEXT,
    metadata JSONB NOT NULL DEFAULT '{}',
    image_width INTEGER,
    image_height INTEGER,
    image_key TEXT,
    start_date DATE NOT NULL,
    start_time TIME,
    end_date DATE,
    end_time TIME,
    timezone TEXT NOT NULL,
    visibility TEXT NOT NULL DEFAULT 'PUBLIC',
    conversation_id INTEGER,
    organization_id INTEGER NOT NULL,
    created_by INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    deleted_at TIMESTAMPTZ,
    available_tickets INTEGER DEFAULT NULL,
    CONSTRAINT user_fk FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT conversation_fk FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE RESTRICT,
    CONSTRAINT organization_fk FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE RESTRICT,
    CONSTRAINT location_fk FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE RESTRICT,
    CONSTRAINT venue_fk FOREIGN KEY (venue_id) REFERENCES organizations(id) ON DELETE SET NULL,
    CONSTRAINT conversation_uq UNIQUE(conversation_id)
);

CREATE TABLE ban_appeals (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id INTEGER NOT NULL,
    body TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    reviewed_at TIMESTAMPTZ,
    reviewed_by INTEGER,
    CONSTRAINT user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT reviewed_by_fk FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE user_reports (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id INTEGER NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('BUG', 'QUESTION', 'FEATURE')),
    body TEXT NOT NULL,
    page_url TEXT,
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL,
    reviewed_at TIMESTAMPTZ,
    CONSTRAINT user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT
);

CREATE TABLE organization_profiles (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  organization_id INTEGER NOT NULL UNIQUE,
  biography JSONB NOT NULL DEFAULT '{"version":"1", "body": null}',
  social_links JSONB NOT NULL DEFAULT '{"version":"1", "links": []}',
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

CREATE TABLE user_subscriptions (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id INTEGER NOT NULL,
  organization_id INTEGER NOT NULL,
  CONSTRAINT user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT organization_fk FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT subscription_uq UNIQUE (user_id, organization_id)
);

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

CREATE TABLE event_tickets (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  event_id INTEGER NOT NULL,
  attributed_to TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT event_fk FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE RESTRICT
);

CREATE EXTENSION IF NOT EXISTS pg_trgm;
-- CREATE INDEX trgm_idx_gist ON users USING GIST (pseudo gist_trgm_ops);
-- SET pg_trgm.similarity_threshold = 0.3;
