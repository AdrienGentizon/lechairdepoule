import UpdateOrganizationPage from "@/components/pages/UpdateOrganizationPage";

export default async function UpdateOrganization({
  params,
}: {
  params: Promise<{ organizationSlug: string }>;
}) {
  const { organizationSlug } = await params;

  return <UpdateOrganizationPage organizationSlug={organizationSlug} />;
}
