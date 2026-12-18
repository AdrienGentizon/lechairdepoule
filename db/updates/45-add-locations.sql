BEGIN;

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

CREATE INDEX locations_name_trgm_idx
ON locations USING GIN (immutable_unaccent(name) gin_trgm_ops)
WHERE name IS NOT NULL;

CREATE UNIQUE INDEX locations_city_uq
ON locations (country, city, (COALESCE(zipcode, '')))
WHERE name IS NULL AND street IS NULL;

ALTER TABLE organizations
  ADD COLUMN location_id INTEGER REFERENCES locations(id) ON DELETE RESTRICT;

ALTER TABLE events
  ADD COLUMN location_id INTEGER REFERENCES locations(id) ON DELETE RESTRICT;

INSERT INTO locations (name, street, zipcode, city, country, coordinates)
SELECT DISTINCT ON (name, street, zipcode, city, country)
  name, street, zipcode, city, country, coordinates
FROM (
  SELECT CASE WHEN type = 'VENUE' THEN name END AS name, street, zipcode, city, country, coordinates
  FROM organizations
) AS addresses
ORDER BY name, street, zipcode, city, country, coordinates IS NULL;

UPDATE locations
SET name_normalized = NULLIF(
  regexp_replace(
    btrim(regexp_replace(lower(immutable_unaccent(name)), '[^a-z0-9]+', ' ', 'g')),
    '^(le|la|les|l|the|el) ',
    ''
  ),
  ''
)
WHERE name IS NOT NULL;

CREATE UNIQUE INDEX locations_name_normalized_city_uq
ON locations (name_normalized, city)
WHERE name_normalized IS NOT NULL;

UPDATE organizations o
SET location_id = l.id
FROM locations l
WHERE l.name IS NOT DISTINCT FROM CASE WHEN o.type = 'VENUE' THEN o.name END
  AND l.street IS NOT DISTINCT FROM o.street
  AND l.zipcode = o.zipcode
  AND l.city = o.city
  AND l.country = o.country;

UPDATE events e
SET location_id = o.location_id
FROM organizations o
WHERE e.venue_id = o.id
  AND (e.venue IS NULL OR e.venue IN ('', o.name));

WITH unambiguous_names AS (
  SELECT name, MIN(id) AS location_id
  FROM locations
  WHERE name IS NOT NULL
  GROUP BY name
  HAVING COUNT(*) = 1
)
UPDATE events e
SET location_id = u.location_id
FROM unambiguous_names u
WHERE e.location_id IS NULL
  AND e.venue = u.name;

COMMIT;

SELECT id, title, venue, venue_id
FROM events
WHERE location_id IS NULL
  AND (venue <> '' OR venue_id IS NOT NULL);
