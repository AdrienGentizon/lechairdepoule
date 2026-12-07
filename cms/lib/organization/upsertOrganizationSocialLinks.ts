import sql from "@/lib/db";
import {
  OrganizationSocialLinks,
  OrganizationSocialLinksInput,
} from "@/lib/links";

export default async function upsertOrganizationSocialLinks({
  organizationId,
  userId,
  links,
}: {
  organizationId: string;
  userId: string;
  links: OrganizationSocialLinksInput["links"];
}) {
  const profile = (
    await sql<{ socialLinks: OrganizationSocialLinks }[]>`
    INSERT INTO organization_profiles (organization_id, social_links)
    SELECT
      id,
      ${sql.json({ version: "1", links })}
    FROM organizations
    WHERE
      id = ${organizationId}
      AND managed_by = ${userId}
      AND deleted_at IS NULL
    ON CONFLICT (organization_id)
    DO UPDATE SET
      social_links = EXCLUDED.social_links,
      updated_at = NOW()
    RETURNING social_links;`
  ).at(0);

  return profile?.socialLinks;
}
