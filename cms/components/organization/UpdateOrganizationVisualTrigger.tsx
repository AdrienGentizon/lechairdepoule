import { ComponentProps, useState } from "react";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Dialog from "@cdp/ui/Dialog";

import useT from "@/components/i18n/useT";
import OrganizationVisualForm from "@/components/organization/OrganizationVisualForm";
import useUpdateOrganizationVisual from "@/components/organization/hooks/useUpdateOrganizationVisual";

export default function UpdateOrganizationVisualTrigger({
  organizationId,
  defaultValue,
  render,
  children,
}: {
  organizationId: string;
  defaultValue: string | null;
} & Pick<ComponentProps<typeof Dialog.Trigger>, "render" | "children">) {
  const dictionary = useT(dictionaries);
  const { updateOrganizationVisual, error, reset, isPending } =
    useUpdateOrganizationVisual(organizationId);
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
        <Dialog.Title>{dictionary.organization_visual_edit}</Dialog.Title>
        <OrganizationVisualForm
          defaultValue={defaultValue}
          isPending={isPending}
          error={error}
          onSubmit={(visual) => {
            if (visual.action === "KEEP") return setIsOpen(false);

            updateOrganizationVisual(visual, {
              onSuccess: () => setIsOpen(false),
            });
          }}
        />
      </Dialog.Content>
    </Dialog>
  );
}
