import sql from "@/lib/db";

export default async function upsertCityLocation(inputs: {
  country: string;
  zipcode: string;
  city: string;
}) {
  return (
    await sql<{ id: string }[]>`
      INSERT INTO
        locations (name, street, zipcode, city, country, coordinates, provider, name_normalized)
      VALUES (
        NULL,
        NULL,
        ${inputs.zipcode},
        ${inputs.city},
        ${inputs.country},
        NULL,
        NULL,
        NULL
      )
      ON CONFLICT (country, city, (COALESCE(zipcode, ''))) WHERE name IS NULL AND street IS NULL
      DO UPDATE SET city = locations.city
      RETURNING id::text;`
  ).at(0);
}
