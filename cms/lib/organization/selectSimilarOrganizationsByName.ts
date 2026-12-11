import sql from "@/lib/db";

export default async function selectSimilarOrganizationsByName({
  name,
}: {
  name: string;
}) {
  return sql<{ id: string; name: string }[]>`
    SELECT
      o.id::text,
      o.name
    FROM organizations o
    WHERE
      o.deleted_at IS NULL
      AND immutable_unaccent(${name}) <% immutable_unaccent(o.name)
    ORDER BY
      word_similarity(immutable_unaccent(${name}), immutable_unaccent(o.name)) DESC,
      o.name
    LIMIT 10;`;
}
