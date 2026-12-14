import { ComponentProps, useState } from "react";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Dialog from "@cdp/ui/Dialog";

import useT from "@/components/i18n/useT";
import VisualForm from "@/components/profile/VisualForm";
import useUpdateVisual from "@/components/profile/hooks/useUpdateVisual";

export default function UpdateVisualTrigger({
  owner,
  defaultValue,
  render,
  children,
}: {
  owner: { type: "user" } | { type: "organization"; organizationId: string };
  defaultValue: string | null;
} & Pick<ComponentProps<typeof Dialog.Trigger>, "render" | "children">) {
  const dictionary = useT(dictionaries);
  const { updateVisual, error, reset, isPending } = useUpdateVisual({
    owner,
  });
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
        <VisualForm
          defaultValue={defaultValue}
          isPending={isPending}
          error={error}
          onSubmit={(visual) => {
            if (visual.action === "KEEP") return setIsOpen(false);

            updateVisual(visual, { onSuccess: () => setIsOpen(false) });
          }}
        />
      </Dialog.Content>
    </Dialog>
  );
}
