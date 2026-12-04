import postgres from "postgres";

import { slugify } from "@cdp/lib/slugify";

const FALLBACK_SLUG = "organization";

const connectionString = process.env.PG_CONNECTION_STRING;
if (!connectionString) throw new Error("PG_CONNECTION_STRING is required");

const sql = postgres(connectionString, { transform: postgres.camel });

function findAvailableSlug(base: string, takenSlugs: Set<string>) {
  let candidate = base;
  for (let counter = 2; takenSlugs.has(candidate); counter++) {
    candidate = `${base}-${counter}`;
  }
  return candidate;
}

async function main() {
  const existing = await sql<{ slug: string }[]>`
    SELECT
      slug
    FROM organizations
    WHERE
      slug IS NOT NULL;`;

  const takenSlugs = new Set(existing.map(({ slug }) => slug));

  const organizations = await sql<{ id: string; name: string }[]>`
    SELECT
      id::text,
      name
    FROM organizations
    WHERE
      slug IS NULL
    ORDER BY organizations.id;`;

  console.log(`${organizations.length} organizations without slug`);

  for (const { id, name } of organizations) {
    const slug = findAvailableSlug(slugify(name) || FALLBACK_SLUG, takenSlugs);

    await sql`
      UPDATE organizations
      SET
        slug = ${slug}
      WHERE
        id = ${id}::int;`;

    takenSlugs.add(slug);

    console.log(`organization ${id} -> ${slug}`);
  }

  await sql.end();
}

main();
