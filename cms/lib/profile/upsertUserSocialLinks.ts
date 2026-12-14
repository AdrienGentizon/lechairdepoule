import sql from "@/lib/db";
import {
  OrganizationSocialLinks,
  OrganizationSocialLinksInput,
} from "@/lib/links";

export default async function upsertUserSocialLinks({
  userId,
  links,
}: {
  userId: string;
  links: OrganizationSocialLinksInput["links"];
}) {
  const profile = (
    await sql<{ socialLinks: OrganizationSocialLinks }[]>`
    INSERT INTO user_profiles (user_id, social_links)
    VALUES (${userId}, ${sql.json({ version: "1", links })})
    ON CONFLICT (user_id)
    DO UPDATE SET
      social_links = EXCLUDED.social_links,
      updated_at = NOW()
    RETURNING social_links;`
  ).at(0);

  return profile?.socialLinks;
}
