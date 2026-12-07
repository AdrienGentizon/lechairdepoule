import { Result } from "@cdp/lib/types";

import sql from "@/lib/db";

const CONTENTFUL_TIMEZONE = "Europe/Paris";

export default async function updateContentfulEvent(contentfulEvent: {
  sys: { id: string; publishedAt: string };
  title: string;
  shortDescription: string | null;
  message: string;
  date: string;
  invitationOnly: boolean | null;
  soldOut: boolean | null;
  atPeinePerdue: boolean | null;
}): Promise<Result<{ id: string }>> {
  try {
    const soldOutAt = contentfulEvent.soldOut
      ? contentfulEvent.sys.publishedAt
      : null;

    const metadata = {
      shortDescription: contentfulEvent.shortDescription,
      invitationOnly: contentfulEvent.invitationOnly,
      soldOut: contentfulEvent.soldOut,
      atPeinePerdue: contentfulEvent.atPeinePerdue,
    };

    const [updated] = await sql<{ id: string }[]>`
      UPDATE events
      SET
        title = ${contentfulEvent.title},
        short_description = ${contentfulEvent.shortDescription},
        description = ${contentfulEvent.message},
        start_date = (${contentfulEvent.date}::timestamptz AT TIME ZONE ${CONTENTFUL_TIMEZONE})::date,
        start_time = (${contentfulEvent.date}::timestamptz AT TIME ZONE ${CONTENTFUL_TIMEZONE})::time,
        sold_out_at = ${soldOutAt}::timestamptz,
        metadata = metadata || ${sql.json(metadata)}::jsonb,
        updated_at = ${contentfulEvent.sys.publishedAt}::timestamptz
      WHERE
        metadata->>'contentfulId' = ${contentfulEvent.sys.id}
      RETURNING
        id::text;`;
    if (!updated) return { success: false, error: "not_found" };

    return { success: true, data: updated };
  } catch {
    return { success: false, error: "server_error" };
  }
}
