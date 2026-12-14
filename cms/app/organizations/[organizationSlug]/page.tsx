import { notFound, redirect } from "next/navigation";

import OrganizationPage from "@/components/pages/OrganizationPage";
import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import selectOrganizationBySlug from "@/lib/organization/selectOrganizationBySlug";

export default async function Organization({
  params,
}: {
  params: Promise<{ organizationSlug: string }>;
}) {
  if (!(await getAuthenticatedUser())) redirect("/log-in");

  const { organizationSlug } = await params;

  const organization = await selectOrganizationBySlug({
    slug: organizationSlug,
  });
  if (!organization) return notFound();

  return <OrganizationPage organization={organization} />;
}
