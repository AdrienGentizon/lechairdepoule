import buildLocationFromEntity from "@cdp/lib/buildLocationFromEntity";
import imagesStorage from "@cdp/lib/image/imagesStorage";

import sql from "../db";
import { isEventType } from "../types";

export default async function selectEvents({
  from,
  to,
  organizationIds,
  excludedOrganizationIds,
}: {
  from: string;
  to: string;
  organizationIds?: string[];
  excludedOrganizationIds?: string[];
}) {
  return (
    await sql<
      {
        id: string;
        type: string;
        title: string;
        shortDescription: string | null;
        description: string | null;
        imageKey: string | null;
        imageWidth: string | null;
        imageHeight: string | null;
        startDate: string;
        startTime: string | null;
        endDate: string | null;
        endTime: string | null;
        timezone: string;
        price: string | null;
        venue: string | null;
        locationId: string | null;
        locationName: string | null;
        locationStreet: string | null;
        locationZipcode: string | null;
        locationCity: string | null;
        locationCountry: string | null;
        locationCoordinates: [number, number] | null;
        url: string | null;
        soldOutAt: string | null;
        createdAt: string;
        updatedAt: string;
        organizationId: string;
        userId: string;
        userPseudo: string | null;
        userBannedAt: string | null;
      }[]
    >`
    SELECT
      e.id::text,
      e.type,
      e.title,
      e.short_description as "shortDescription",
      e.description,
      e.image_key as "imageKey",
      e.image_width as "imageWidth",
      e.image_height as "imageHeight",
      e.start_date::text as "startDate",
      to_char(e.start_time, 'HH24:MI') as "startTime",
      e.end_date::text as "endDate",
      to_char(e.end_time, 'HH24:MI') as "endTime",
      e.timezone,
      e.price,
      e.venue,
      l.id::text as "locationId",
      l.name as "locationName",
      l.street as "locationStreet",
      l.zipcode as "locationZipcode",
      l.city as "locationCity",
      l.country as "locationCountry",
      ST_AsGeoJSON(l.coordinates)::json -> 'coordinates' as "locationCoordinates",
      e.url,
      COALESCE(e.sold_out_at, CASE WHEN e.available_tickets = 0 THEN e.updated_at END)::text as "soldOutAt",
      e.created_at::text as "createdAt",
      e.updated_at::text as "updatedAt",
      e.organization_id::text as "organizationId",
      u.id::text as "userId",
      u.pseudo as "userPseudo",
      u.banned_at::text as "userBannedAt"
    FROM
      public.events e
      JOIN public.users u ON e.created_by = u.id
      LEFT JOIN public.locations l ON l.id = e.location_id
    WHERE
      e.deleted_at IS NULL
      AND e.start_date <= (${to}::timestamptz AT TIME ZONE 'UTC')::date
      AND COALESCE(e.end_date, e.start_date) >= (${from}::timestamptz AT TIME ZONE 'UTC')::date
      ${organizationIds ? sql`AND e.organization_id IN ${sql(organizationIds)}` : sql``}
      ${excludedOrganizationIds ? sql`AND e.organization_id NOT IN ${sql(excludedOrganizationIds)}` : sql``}
    ORDER BY
      e.start_date ASC,
      e.start_time ASC NULLS FIRST;`
  )
    .map(buildLocationFromEntity)
    .map(
      ({
        type,
        userId,
        userPseudo,
        userBannedAt,
        imageKey,
        imageWidth,
        imageHeight,
        ...event
      }) => ({
        ...event,
        type: isEventType(type) ? type : "EVENT",
        imageUrl: imageKey ? imagesStorage.toPublicUrl(imageKey) : null,
        imageWidth: imageWidth ? parseInt(imageWidth) : null,
        imageHeight: imageHeight ? parseInt(imageHeight) : null,
        createdBy: {
          id: userId,
          pseudo: userPseudo ?? "",
          bannedAt: userBannedAt,
        },
      }),
    );
}
