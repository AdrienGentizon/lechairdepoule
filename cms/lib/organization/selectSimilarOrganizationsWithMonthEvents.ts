import { OrganizationType } from "@cdp/lib/types";

import sql from "@/lib/db";

export default async function selectSimilarOrganizationsWithMonthEvents({
  query,
  from,
  to,
}: {
  query: string;
  from: string;
  to: string;
}) {
  return sql<
    {
      id: string;
      slug: string;
      name: string;
      type: OrganizationType | null;
      monthEventsCount: number;
    }[]
  >`
    SELECT
      o.id::text,
      o.slug,
      o.name,
      o.type,
      COUNT(e.id)::int AS month_events_count
    FROM organizations o
    LEFT JOIN events e
      ON e.organization_id = o.id
      AND e.deleted_at IS NULL
      AND e.start_date <= ${to}::date
      AND COALESCE(e.end_date, e.start_date) >= ${from}::date
    WHERE
      o.deleted_at IS NULL
      AND o.name <> 'Mon orga'
      AND immutable_unaccent(${query}) <% immutable_unaccent(o.name)
    GROUP BY o.id
    ORDER BY
      word_similarity(immutable_unaccent(${query}), immutable_unaccent(o.name)) DESC,
      o.name ASC
    LIMIT 5;`;
}
