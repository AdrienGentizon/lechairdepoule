BEGIN;

CREATE TABLE organization_subscriptions (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  subscriber_id INTEGER NOT NULL,
  subscribed_to_id INTEGER NOT NULL,
  accepted_at TIMESTAMPTZ,
  rejected_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT subscriber_fk FOREIGN KEY (subscriber_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT subscribed_to_fk FOREIGN KEY (subscribed_to_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT subscription_uq UNIQUE (subscriber_id, subscribed_to_id),
  CHECK (subscriber_id <> subscribed_to_id),
  CHECK (accepted_at IS NULL OR rejected_at IS NULL)
);

COMMIT;
