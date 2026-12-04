import { PencilSimpleIcon } from "@phosphor-icons/react";

import { useState } from "react";

import { useRouter } from "next/navigation";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Button from "@cdp/ui/Button";
import Dialog from "@cdp/ui/Dialog";

import useT from "@/components/i18n/useT";
import OrganizationForm from "@/components/organization/OrganizationForm";
import useDeleteOrganization from "@/components/organization/useDeleteOrganization";
import useUpdateOrganization from "@/components/organization/useUpdateOrganization";
import { Organization } from "@/lib/types";

export default function UpdateOrganizationTrigger({
  organization,
}: {
  organization: Organization;
}) {
  const dictionary = useT(dictionaries);

  const { updateOrganization, isPending: isOrganizationPending } =
    useUpdateOrganization(organization.id);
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
        <OrganizationForm
          defaultValue={organization}
          submitLabel={dictionary.organization_save}
          isPending={isOrganizationPending}
          onSubmit={(inputs) => {
            updateOrganization(inputs, {
              onSuccess: () => setIsEditOrganizationOpen(false),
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
                onSuccess: () => router.push("/"),
              });
            }}
          >
            {dictionary.organization_delete}
          </Button>
        )}
      </Dialog.Content>
    </Dialog>
  );
}
