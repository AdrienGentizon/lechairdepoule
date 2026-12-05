import sql from "@/lib/db";

export default async function countOrganizationAudios({
  organizationId,
}: {
  organizationId: string;
}) {
  const [{ count } = { count: 0 }] = await sql<{ count: number }[]>`
    SELECT COUNT(*)::integer AS count
    FROM organization_audio
    WHERE
      organization_id = ${organizationId}
      AND deleted_at IS NULL;`;

  return count;
}
