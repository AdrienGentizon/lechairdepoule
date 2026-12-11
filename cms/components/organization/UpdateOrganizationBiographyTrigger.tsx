import { ComponentProps, useState } from "react";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Dialog from "@cdp/ui/Dialog";

import useT from "@/components/i18n/useT";
import OrganizationBiographyForm from "@/components/organization/OrganizationBiographyForm";
import useUpdateOrganizationBiography from "@/components/organization/hooks/useUpdateOrganizationBiography";

export default function UpdateOrganizationBiographyTrigger({
  organizationId,
  defaultValue,
  render,
  children,
}: {
  organizationId: string;
  defaultValue: string | null;
} & Pick<ComponentProps<typeof Dialog.Trigger>, "render" | "children">) {
  const dictionary = useT(dictionaries);
  const { updateOrganizationBiography, error, reset, isPending } =
    useUpdateOrganizationBiography(organizationId);
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        reset();
      }}
    >
      <Dialog.Trigger render={render}>{children}</Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>{dictionary.organization_biography_edit}</Dialog.Title>
        <OrganizationBiographyForm
          defaultValue={defaultValue}
          isPending={isPending}
          errors={error ? [error.message] : undefined}
          onResetErrors={reset}
          onSubmit={(inputs) => {
            updateOrganizationBiography(inputs, {
              onSuccess: () => setIsOpen(false),
            });
          }}
        />
      </Dialog.Content>
    </Dialog>
  );
}
