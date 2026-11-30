import sql from "@/lib/db";

export default async function deleteOrganization({
  organizationId,
  userId,
}: {
  organizationId: string;
  userId: string;
}) {
  return (
    await sql<{ id: string }[]>`
    WITH deleted_organization AS (
      UPDATE organizations
      SET
        deleted_at = NOW(),
        updated_at = NOW()
      WHERE
        id = ${organizationId}
        AND managed_by = ${userId}
        AND deleted_at IS NULL
      RETURNING id
    ),
    unpublished_events AS (
      UPDATE events
      SET
        deleted_at = NOW(),
        updated_at = NOW()
      WHERE
        organization_id IN (SELECT id FROM deleted_organization)
        AND deleted_at IS NULL
    )
    SELECT id::text FROM deleted_organization;`
  ).at(0);
}
