import { ComponentProps, useState } from "react";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Dialog from "@cdp/ui/Dialog";

import useT from "@/components/i18n/useT";
import OrganizationSocialLinksForm from "@/components/organization/OrganizationSocialLinksForm";
import useUpdateOrganizationSocialLinks from "@/components/organization/hooks/useUpdateOrganizationSocialLinks";

export default function UpdateOrganizationSocialLinksTrigger({
  organizationId,
  defaultLinks,
  render,
  children,
  ...props
}: {
  organizationId: string;
  defaultLinks: ComponentProps<
    typeof OrganizationSocialLinksForm
  >["defaultLinks"];
} & ComponentProps<typeof Dialog.Trigger>) {
  const dictionary = useT(dictionaries);
  const { updateOrganizationSocialLinks, error, reset, isPending } =
    useUpdateOrganizationSocialLinks(organizationId);
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        reset();
      }}
    >
      <Dialog.Trigger render={render} {...props}>
        {children}
      </Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>{dictionary.organization_social_links_edit}</Dialog.Title>
        <OrganizationSocialLinksForm
          defaultLinks={defaultLinks}
          isPending={isPending}
          errors={error ? [error.message] : undefined}
          onResetErrors={reset}
          onSubmit={(inputs) => {
            updateOrganizationSocialLinks(inputs, {
              onSuccess: () => setIsOpen(false),
            });
          }}
        />
      </Dialog.Content>
    </Dialog>
  );
}
