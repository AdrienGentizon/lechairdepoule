import { notFound } from "next/navigation";

import UserPage from "@/components/pages/UserPage";
import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import selectUserFromSlug from "@/lib/auth/selectUserFromSlug";
import selectUserProfile from "@/lib/profile/selectUserProfile";

export default async function User({
  params,
}: {
  params: Promise<{ userSlug: string }>;
}) {
  const { userSlug } = await params;

  const owner = await selectUserFromSlug({ slug: userSlug });
  if (!owner) return notFound();

  const authenticatedUser = await getAuthenticatedUser();
  const { profile } = await selectUserProfile({ userId: owner.id });

  return (
    <UserPage
      owner={owner}
      visitor={authenticatedUser && { id: authenticatedUser.id }}
      profile={profile}
    />
  );
}
