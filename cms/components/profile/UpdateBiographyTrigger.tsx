import { ComponentProps, useState } from "react";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Dialog from "@cdp/ui/Dialog";

import useT from "@/components/i18n/useT";
import BiographyForm from "@/components/profile/BiographyForm";
import useUpdateBiography from "@/components/profile/hooks/useUpdateBiography";

export default function UpdateBiographyTrigger({
  owner,
  defaultValue,
  render,
  children,
}: {
  owner: { type: "user" } | { type: "organization"; organizationId: string };
  defaultValue: string | null;
} & Pick<ComponentProps<typeof Dialog.Trigger>, "render" | "children">) {
  const dictionary = useT(dictionaries);
  const { updateBiography, error, reset, isPending } = useUpdateBiography({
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
        <Dialog.Title>{dictionary.organization_biography_edit}</Dialog.Title>
        <BiographyForm
          defaultValue={defaultValue}
          isPending={isPending}
          errors={error ? [error.message] : undefined}
          onResetErrors={reset}
          onSubmit={(inputs) => {
            updateBiography(inputs, { onSuccess: () => setIsOpen(false) });
          }}
        />
      </Dialog.Content>
    </Dialog>
  );
}
