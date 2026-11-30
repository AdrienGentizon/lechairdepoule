import sql from "@/lib/db";
import { EventInput } from "@/lib/validation";

export default async function insertEvent(
  inputs: Omit<EventInput, "cover"> & {
    organizationId: string;
    createdBy: string;
    imageKey: string | null;
    imageWidth: number | null;
    imageHeight: number | null;
  },
) {
  return (
    await sql<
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
    INSERT INTO
      events (type, title, short_description, description, image_key, image_width, image_height, start_date, start_time, end_date, end_time, timezone, price, venue, url, organization_id, venue_id, created_by, visibility, published_at, created_at, updated_at)
    SELECT
      ${inputs.type},
      ${inputs.title},
      ${inputs.shortDescription},
      ${inputs.description},
      ${inputs.imageKey},
      ${inputs.imageWidth}::int,
      ${inputs.imageHeight}::int,
      ${inputs.startDate}::date,
      ${inputs.startTime}::time,
      ${inputs.endDate}::date,
      ${inputs.endTime}::time,
      ${inputs.timezone},
      ${inputs.price},
      ${inputs.venue},
      ${inputs.url},
      o.id,
      CASE WHEN o.type = 'VENUE' THEN o.id END,
      ${inputs.createdBy}::int,
      'PUBLIC',
      NOW(),
      NOW(),
      NOW()
    FROM organizations o
    WHERE
      o.id = ${inputs.organizationId}
      AND (
        o.managed_by = ${inputs.createdBy}
        OR EXISTS (
          SELECT 1 FROM organization_members m
          WHERE
            m.organization_id = o.id
            AND m.user_id = ${inputs.createdBy}
            AND m.deleted_at IS NULL
        )
      )
      AND o.deleted_at IS NULL
    RETURNING
      id::text,
      type,
      title,
      short_description,
      description,
      image_key,
      image_width,
      image_height,
      start_date::text,
      to_char(start_time, 'HH24:MI') AS start_time,
      end_date::text,
      to_char(end_time, 'HH24:MI') AS end_time,      timezone,
      price,
      venue,
      url,
      visibility,
      published_at::text,
      created_at::text,
      updated_at::text,
      deleted_at::text;`
  ).at(0);
}
