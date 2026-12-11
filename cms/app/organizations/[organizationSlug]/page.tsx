import { redirect } from "next/navigation";

import OrganizationPage from "@/components/pages/OrganizationPage";
import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";

export default async function Organization({
  params,
}: {
  params: Promise<{ organizationSlug: string }>;
}) {
  const { organizationSlug } = await params;

  if (!(await getAuthenticatedUser())) {
    redirect(
      `/log-in?returnTo=${encodeURIComponent(`/organizations/${organizationSlug}`)}`,
    );
  }

  return <OrganizationPage organizationSlug={organizationSlug} />;
}
