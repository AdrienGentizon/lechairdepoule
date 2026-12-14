import { notFound, redirect } from "next/navigation";

import OrganizationPage from "@/components/pages/OrganizationPage";
import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import selectOrganizationBySlug from "@/lib/organization/selectOrganizationBySlug";

export default async function Organization({
  params,
}: {
  params: Promise<{ organizationSlug: string }>;
}) {
  const { organizationSlug } = await params;

  if (!(await getAuthenticatedUser())) {
    const returnTo = `/organizations/${organizationSlug}`;
    redirect(`/log-in?returnTo=${encodeURIComponent(returnTo)}`);
  }

  const organization = await selectOrganizationBySlug({
    slug: organizationSlug,
  });
  if (!organization) return notFound();

  return <OrganizationPage organization={organization} />;
}
