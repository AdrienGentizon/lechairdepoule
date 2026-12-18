import sql from "@/lib/db";

function buildNormalizedName(name: string) {
  return sql`NULLIF(
    regexp_replace(
      btrim(regexp_replace(lower(immutable_unaccent(${name}::text)), '[^a-z0-9]+', ' ', 'g')),
      '^(le|la|les|l|the|el) ',
      ''
    ),
    ''
  )`;
}

export default async function upsertLocation(inputs: {
  name: string;
  street: string | null;
  zipcode: string | null;
  city: string;
  country: string;
  coordinates: [number, number] | null;
  provider: string | null;
}) {
  return (
    await sql<{ id: string }[]>`
      INSERT INTO
        locations (name, street, zipcode, city, country, coordinates, provider, name_normalized)
      VALUES (
        ${inputs.name},
        ${inputs.street},
        ${inputs.zipcode},
        ${inputs.city},
        ${inputs.country},
        ST_SetSRID(ST_MakePoint(${inputs.coordinates?.[0] ?? null}::float8, ${inputs.coordinates?.[1] ?? null}::float8), 4326)::geography,
        ${inputs.provider},
        ${buildNormalizedName(inputs.name)}
      )
      ON CONFLICT (name_normalized, city) WHERE name_normalized IS NOT NULL
      DO UPDATE SET name = locations.name
      RETURNING id::text;`
  ).at(0);
}
