import {
  CircleNotchIcon,
  PencilSimpleIcon,
  TrashIcon,
} from "@phosphor-icons/react";

import { useState } from "react";

import { useRouter } from "next/navigation";

import CustomError from "@cdp/lib/CustomError";
import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import { Organization } from "@cdp/lib/types";
import Button from "@cdp/ui/Button";
import Dialog from "@cdp/ui/Dialog";

import useT from "@/components/i18n/useT";
import UpdateOrganizationForm from "@/components/organization/UpdateOrganizationForm";
import useDeleteOrganization from "@/components/organization/hooks/useDeleteOrganization";
import useUpdateOrganization from "@/components/organization/hooks/useUpdateOrganization";

export default function UpdateOrganizationTrigger({
  organization,
}: {
  organization: Organization;
}) {
  const dictionary = useT(dictionaries);

  const {
    updateOrganization,
    error,
    reset: resetMutationError,
    isPending: isOrganizationPending,
  } = useUpdateOrganization(organization.id);
  const { deleteOrganization, isPending: isDeletePending } =
    useDeleteOrganization(organization.id);
  const router = useRouter();

  const [isEditOrganizationOpen, setIsEditOrganizationOpen] = useState(false);

  return (
    <Dialog
      open={isEditOrganizationOpen}
      onOpenChange={setIsEditOrganizationOpen}
    >
      <Dialog.Trigger render={<Button variant="secondary" />}>
        <PencilSimpleIcon size={18} aria-hidden />
        {dictionary.organization_edit}
      </Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>{dictionary.organization_edit}</Dialog.Title>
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
                setIsEditOrganizationOpen(false);
                if (slug !== organization.slug) {
                  window.location.replace(`/organizations/${slug}`);
                }
              },
            });
          }}
        />
        {organization.isOwner && (
          <Button
            variant="text"
            className="ml-auto px-0 text-xs text-pink-400"
            disabled={isDeletePending}
            onClick={() => {
              const confirmed = window.confirm(
                dictionary.organization_delete_confirm(organization.name),
              );
              if (!confirmed) return;
              deleteOrganization(undefined, {
                onSuccess: () => {
                  router.push("/");
                  router.refresh();
                },
              });
            }}
          >
            {isDeletePending ? (
              <CircleNotchIcon
                size={18}
                aria-hidden
                className="motion-safe:animate-spin"
              />
            ) : (
              <TrashIcon size={18} aria-hidden />
            )}
            {dictionary.organization_delete}
          </Button>
        )}
      </Dialog.Content>
    </Dialog>
  );
}
