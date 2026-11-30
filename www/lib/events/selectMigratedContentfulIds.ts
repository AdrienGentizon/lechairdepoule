import sql from "@/lib/db";

export default async function selectMigratedContentfulIds(
  contentfulIds: string[],
) {
  const rows = await sql<{ contentfulId: string }[]>`
    SELECT
      metadata->>'contentfulId' AS contentful_id
    FROM events
    WHERE
      metadata->>'contentfulId' IN ${sql(contentfulIds)};`;

  return rows.map(({ contentfulId }) => contentfulId);
}
