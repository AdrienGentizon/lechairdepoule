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
    SELECT
      id::text,
      title,
      credits,
      object_storage_key
    FROM organization_audio
    WHERE
      organization_id = ${organizationId}
      AND deleted_at IS NULL
    ORDER BY position, id;`;
}
