import postgres from "postgres";

import { slugify } from "@cdp/lib/slugify";

const FALLBACK_SLUG = "user";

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
    FROM users
    WHERE
      slug IS NOT NULL;`;

  const takenSlugs = new Set(existing.map(({ slug }) => slug));

  const users = await sql<{ id: string; pseudo: string }[]>`
    SELECT
      id::text,
      pseudo
    FROM users
    WHERE
      slug IS NULL
      AND pseudo IS NOT NULL
    ORDER BY users.id;`;

  console.log(`${users.length} users without slug`);

  for (const { id, pseudo } of users) {
    const slug = findAvailableSlug(
      slugify(pseudo) || FALLBACK_SLUG,
      takenSlugs,
    );

    await sql`
      UPDATE users
      SET
        slug = ${slug}
      WHERE
        id = ${id}::int;`;

    takenSlugs.add(slug);

    console.log(`user ${id} -> ${slug}`);
  }

  await sql.end();
}

main();
