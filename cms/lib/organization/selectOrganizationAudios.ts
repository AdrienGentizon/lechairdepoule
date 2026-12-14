import sql from "@/lib/db";

export default async function selectOrganizationAudios({
  organizationId,
}: {
  organizationId: string;
}) {
  return await sql<
    {
      id: string;
      title: string;
      credits: string | null;
      objectStorageKey: string;
    }[]
  >`
    WITH organization AS (
      SELECT id FROM organizations
      WHERE
        id = ${organizationId}
        AND deleted_at IS NULL
    )
    SELECT
      a.id::text,
      a.title,
      a.credits,
      a.object_storage_key
    FROM organization_audio a
    JOIN organization o ON o.id = a.organization_id
    WHERE a.deleted_at IS NULL
    ORDER BY a.position, a.id;`;
}
