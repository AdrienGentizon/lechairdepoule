import sql from "@/lib/db";

export default async function selectUserOrganization({
  organizationId,
  userId,
}: {
  organizationId: string;
  userId: string;
}) {
  return (
    await sql<
      {
        id: string;
        type: "VENUE" | "BAND" | "ARTIST" | "BOOKER" | "OTHER" | null;
        capacity: number | null;
      }[]
    >`
    SELECT
      o.id::text,
      o.type,
      o.capacity
    FROM organizations o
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
      AND o.deleted_at IS NULL;`
  ).at(0);
}
