import { ComponentProps, useState } from "react";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Dialog from "@cdp/ui/Dialog";

import useT from "@/components/i18n/useT";
import SocialLinksForm from "@/components/profile/SocialLinksForm";
import useUpdateSocialLinks from "@/components/profile/hooks/useUpdateSocialLinks";

export default function UpdateSocialLinksTrigger({
  owner,
  defaultLinks,
  render,
  children,
}: {
  owner: { type: "user" } | { type: "organization"; organizationId: string };
  defaultLinks: ComponentProps<typeof SocialLinksForm>["defaultLinks"];
} & Pick<ComponentProps<typeof Dialog.Trigger>, "render" | "children">) {
  const dictionary = useT(dictionaries);
  const { updateSocialLinks, error, reset, isPending } = useUpdateSocialLinks({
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
        <Dialog.Title>{dictionary.organization_social_links_edit}</Dialog.Title>
        <SocialLinksForm
          defaultLinks={defaultLinks}
          isPending={isPending}
          errors={error ? [error.message] : undefined}
          onResetErrors={reset}
          onSubmit={(inputs) => {
            updateSocialLinks(inputs, { onSuccess: () => setIsOpen(false) });
          }}
        />
      </Dialog.Content>
    </Dialog>
  );
}
