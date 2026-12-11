import { ComponentProps, useState } from "react";

import { MAX_TRACKS_PER_ORGANIZATION } from "@cdp/lib/file";
import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Dialog from "@cdp/ui/Dialog";

import useT from "@/components/i18n/useT";
import OrganizationTrackForm from "@/components/organization/audio/OrganizationTrackForm";
import useCreateOrganizationTrack from "@/components/organization/hooks/useCreateOrganizationTrack";

export default function CreateOrganizationTrackTrigger({
  organizationId,
  trackCount,
  render,
  children,
}: {
  organizationId: string;
  trackCount: number;
} & Pick<ComponentProps<typeof Dialog.Trigger>, "render" | "children">) {
  const dictionary = useT(dictionaries);
  const { createOrganizationTrack, error, reset, isPending } =
    useCreateOrganizationTrack(organizationId);
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (open && trackCount >= MAX_TRACKS_PER_ORGANIZATION) {
          return window.alert(
            dictionary.organization_track_limit_reached(
              MAX_TRACKS_PER_ORGANIZATION,
            ),
          );
        }

        setIsOpen(open);
        reset();
      }}
    >
      <Dialog.Trigger render={render}>{children}</Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>{dictionary.organization_track_add}</Dialog.Title>
        <OrganizationTrackForm
          isPending={isPending}
          error={error}
          onSubmit={(inputs) => {
            createOrganizationTrack(inputs, {
              onSuccess: () => setIsOpen(false),
            });
          }}
        />
      </Dialog.Content>
    </Dialog>
  );
}
