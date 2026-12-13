import OrganizationPage from "@/components/pages/OrganizationPage";

export default async function Organization({
  params,
}: {
  params: Promise<{ organizationSlug: string }>;
}) {
  const { organizationSlug } = await params;

  return <OrganizationPage organizationSlug={organizationSlug} />;
}
