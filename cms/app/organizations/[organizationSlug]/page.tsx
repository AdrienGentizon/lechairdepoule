import { redirect } from "next/navigation";

import OrganizationPage from "@/components/pages/OrganizationPage";
import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";

export default async function Organization({
  params,
}: {
  params: Promise<{ organizationSlug: string }>;
}) {
  if (!(await getAuthenticatedUser())) redirect("/log-in");

  const { organizationSlug } = await params;

  return <OrganizationPage organizationSlug={organizationSlug} />;
}
