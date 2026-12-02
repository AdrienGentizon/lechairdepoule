import sql from "@/lib/db";

export default async function selectOrganizationEvents({
  organizationId,
  userId,
  month,
}: {
  organizationId: string;
  userId: string;
  month: string;
}) {
  return sql<
    {
      id: string;
      type: "EVENT" | "RELEASE";
      title: string;
      shortDescription: string | null;
      description: string | null;
      imageKey: string | null;
      imageWidth: number | null;
      imageHeight: number | null;
      startDate: string;
      startTime: string | null;
      endDate: string | null;
      endTime: string | null;
      timezone: string;
      price: string | null;
      venue: string | null;
      url: string | null;
      visibility: string;
      publishedAt: string | null;
      createdAt: string;
      updatedAt: string;
      deletedAt: string | null;
    }[]
  >`
    SELECT
      e.id::text,
      e.type,
      e.title,
      e.short_description,
      e.description,
      e.image_key,
      e.image_width,
      e.image_height,
      e.start_date::text,
      to_char(e.start_time, 'HH24:MI') AS start_time,
      e.end_date::text,
      to_char(e.end_time, 'HH24:MI') AS end_time,      e.timezone,
      e.price,
      e.venue,
      e.url,
      e.visibility,
      e.published_at::text,
      e.created_at::text,
      e.updated_at::text,
      e.deleted_at::text
    FROM events e JOIN organizations o ON e.organization_id = o.id
    WHERE
      o.id = ${organizationId}
      AND (
        o.managed_by = ${userId}
        OR EXISTS (
          SELECT 1 FROM organization_members m
          WHERE
            m.organization_id = o.id
            AND m.user_id = ${userId}
            AND m.deleted_at IS NULL
        )
      )
      AND o.deleted_at IS NULL
      AND to_char(e.start_date, 'YYYY-MM') = ${month}
    ORDER BY e.start_date DESC, e.start_time DESC NULLS LAST;`;
}
