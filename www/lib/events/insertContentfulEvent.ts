import imagesStorage from "@cdp/lib/image/imagesStorage";
import { createObjectKey } from "@cdp/lib/s3";
import { Result } from "@cdp/lib/types";

import { CDP_ORGANIZATION_ID, PP_ORGANIZATION_ID } from "@/lib/const";
import sql from "@/lib/db";

const CONTENTFUL_TIMEZONE = "Europe/Paris";
const MAX_DIMENSION_IN_PIXELS = 1200;
const WEBP_QUALITY = 80;

async function uploadCover({
  organizationId,
  picture,
}: {
  organizationId: string;
  picture: { url: string; width: number; height: number };
}) {
  const scale = Math.min(
    1,
    MAX_DIMENSION_IN_PIXELS / Math.max(picture.width, picture.height),
  );
  const width = Math.round(picture.width * scale);
  const height = Math.round(picture.height * scale);

  const response = await fetch(
    `${picture.url}?w=${width}&h=${height}&fm=webp&q=${WEBP_QUALITY}`,
  );
  if (!response.ok) throw new Error(`cover fetch failed ${response.status}`);

  const key = createObjectKey({
    owner: { organizationId },
    isQuarantine: false,
  });
  await imagesStorage.putObject({
    key,
    body: new Uint8Array(await response.arrayBuffer()),
    contentType: "image/webp",
  });

  return { key, width, height };
}

export default async function insertContentfulEvent(contentfulEvent: {
  sys: { id: string; firstPublishedAt: string; publishedAt: string };
  title: string;
  shortDescription: string | null;
  message: string;
  date: string;
  invitationOnly: boolean | null;
  soldOut: boolean | null;
  atPeinePerdue: boolean | null;
  picture: { url: string; width: number; height: number } | null;
}): Promise<Result<{ id: string }>> {
  try {
    const organizationId = contentfulEvent.atPeinePerdue
      ? PP_ORGANIZATION_ID
      : CDP_ORGANIZATION_ID;

    const cover = contentfulEvent.picture
      ? await uploadCover({ organizationId, picture: contentfulEvent.picture })
      : null;

    const soldOutAt = contentfulEvent.soldOut
      ? contentfulEvent.sys.publishedAt
      : null;

    const metadata = {
      source: "contentful",
      contentfulId: contentfulEvent.sys.id,
      shortDescription: contentfulEvent.shortDescription,
      invitationOnly: contentfulEvent.invitationOnly,
      soldOut: contentfulEvent.soldOut,
      atPeinePerdue: contentfulEvent.atPeinePerdue,
    };

    const [inserted] = await sql<{ id: string }[]>`
      INSERT INTO
        events (type, title, short_description, description, image_key, image_width, image_height, start_date, start_time, timezone, venue, organization_id, venue_id, created_by, visibility, sold_out_at, metadata, published_at, created_at, updated_at)
      SELECT
        'EVENT',
        ${contentfulEvent.title},
        ${contentfulEvent.shortDescription},
        ${contentfulEvent.message},
        ${cover?.key ?? null},
        ${cover?.width ?? null}::int,
        ${cover?.height ?? null}::int,
        (${contentfulEvent.date}::timestamptz AT TIME ZONE ${CONTENTFUL_TIMEZONE})::date,
        (${contentfulEvent.date}::timestamptz AT TIME ZONE ${CONTENTFUL_TIMEZONE})::time,
        ${CONTENTFUL_TIMEZONE},
        CASE WHEN o.type = 'VENUE' THEN o.name END,
        o.id,
        CASE WHEN o.type = 'VENUE' THEN o.id END,
        o.managed_by,
        'PUBLIC',
        ${soldOutAt}::timestamptz,
        ${sql.json(metadata)},
        ${contentfulEvent.sys.firstPublishedAt}::timestamptz,
        ${contentfulEvent.sys.firstPublishedAt}::timestamptz,
        ${contentfulEvent.sys.publishedAt}::timestamptz
      FROM organizations o
      WHERE
        o.id = ${organizationId}
        AND o.deleted_at IS NULL
      RETURNING
        id::text;`;
    if (!inserted) return { success: false, error: "not_found" };

    return { success: true, data: inserted };
  } catch {
    return { success: false, error: "server_error" };
  }
}
