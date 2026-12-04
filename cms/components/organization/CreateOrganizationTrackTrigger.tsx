import { ComponentProps, useState } from "react";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Dialog from "@cdp/ui/Dialog";

import useT from "@/components/i18n/useT";
import OrganizationTrackForm from "@/components/organization/OrganizationTrackForm";

export default function CreateOrganizationTrackTrigger({
  organizationId,
  render,
  children,
}: {
  organizationId: string;
} & Pick<ComponentProps<typeof Dialog.Trigger>, "render" | "children">) {
  const dictionary = useT(dictionaries);
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <Dialog.Trigger render={render}>{children}</Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>{dictionary.organization_track_add}</Dialog.Title>
        <OrganizationTrackForm
          onSubmit={(inputs) => {
            console.log({ organizationId, ...inputs });
            setIsOpen(false);
          }}
        />
      </Dialog.Content>
    </Dialog>
  );
}
