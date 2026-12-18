"use client";

import { notFound, useRouter } from "next/navigation";

import CustomError from "@cdp/lib/CustomError";
import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Loader from "@cdp/ui/Loader";

import useMe from "@/components/auth/useMe";
import useT from "@/components/i18n/useT";
import Main from "@/components/layout/Main";
import PageHeader from "@/components/layout/PageHeader";
import UpdateOrganizationForm from "@/components/organization/UpdateOrganizationForm";
import useDeleteOrganization from "@/components/organization/hooks/useDeleteOrganization";
import useUpdateOrganization from "@/components/organization/hooks/useUpdateOrganization";

export default function UpdateOrganizationPage({
  organizationSlug,
}: {
  organizationSlug: string;
}) {
  const { me, isFetching } = useMe();
  const dictionary = useT(dictionaries);
  const router = useRouter();

  const organization = me?.organizations.find(
    ({ slug }) => slug === organizationSlug,
  );

  const {
    updateOrganization,
    error,
    reset: resetMutationError,
    isPending: isOrganizationPending,
  } = useUpdateOrganization(organization?.id ?? "");
  const { deleteOrganization, isPending: isDeletePending } =
    useDeleteOrganization(organization?.id ?? "");

  if (isFetching)
    return (
      <Main>
        <Loader />
      </Main>
    );

  if (!organization || !organization.isOwner) return notFound();

  return (
    <Main className="flex flex-col gap-6 overflow-y-auto">
      <PageHeader
        heading={dictionary.organization_edit}
        navBack={{
          navAriaLabel: dictionary.nav_back(organization.name),
          linkAriaLabel: dictionary.page_header_nav_aria_label,
          href: `/organizations/${organization.slug}`,
        }}
      />
      <UpdateOrganizationForm
        defaultValue={organization}
        submitLabel={dictionary.organization_save}
        isPending={isOrganizationPending}
        errors={
          error instanceof CustomError && error.key === "slug_taken"
            ? { slug: [error.message] }
            : undefined
        }
        onResetErrors={resetMutationError}
        onSubmit={(inputs) => {
          updateOrganization(inputs, {
            onSuccess: ({ slug }) => {
              window.alert(dictionary.organization_updated);
              if (slug !== organization.slug) {
                router.replace(`/organizations/${slug}/edit`);
              }
            },
            onError: (updateError) => window.alert(updateError.message),
          });
        }}
        isDeletePending={isDeletePending}
        onDelete={() => {
          const confirmed = window.confirm(
            dictionary.organization_delete_confirm(organization.name),
          );
          if (!confirmed) return;
          deleteOrganization(undefined, {
            onSuccess: () => router.push("/"),
          });
        }}
      />
    </Main>
  );
}
