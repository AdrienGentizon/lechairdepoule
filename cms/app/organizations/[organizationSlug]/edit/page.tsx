import { redirect } from "next/navigation";

import UpdateOrganizationPage from "@/components/pages/UpdateOrganizationPage";
import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";

export default async function UpdateOrganization({
  params,
}: {
  params: Promise<{ organizationSlug: string }>;
}) {
  if (!(await getAuthenticatedUser())) redirect("/log-in");

  const { organizationSlug } = await params;

  return <UpdateOrganizationPage organizationSlug={organizationSlug} />;
}
