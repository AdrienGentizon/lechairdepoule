import sql from "@/lib/db";

export default async function selectSimilarLaterEvents({
  query,
  after,
}: {
  query: string;
  after: string;
}) {
  return (
    await sql<
      {
        id: string;
        type: "EVENT" | "RELEASE";
        title: string;
        startDate: string;
        endDate: string | null;
        organizationId: string;
        organizationName: string;
      }[]
    >`
    SELECT
      e.id::text,
      e.type,
      e.title,
      e.start_date::text,
      e.end_date::text,
      e.organization_id::text,
      o.name AS organization_name
    FROM events e
    JOIN organizations o ON e.organization_id = o.id
    WHERE
      e.deleted_at IS NULL
      AND o.deleted_at IS NULL
      AND e.start_date > ${after}::date
      AND (
        immutable_unaccent(${query}) <% immutable_unaccent(e.title)
        OR immutable_unaccent(${query}) <% immutable_unaccent(o.name)
      )
    ORDER BY
      e.start_date ASC,
      e.title ASC
    LIMIT 5;`
  ).map(({ organizationId, organizationName, ...event }) => ({
    ...event,
    organization: { id: organizationId, name: organizationName },
  }));
}
