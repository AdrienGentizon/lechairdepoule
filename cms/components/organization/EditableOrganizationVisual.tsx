import { PencilSimpleIcon, PlusIcon } from "@phosphor-icons/react";

import Image from "next/image";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Button from "@cdp/ui/Button";

import useT from "@/components/i18n/useT";
import UpdateOrganizationVisualTrigger from "@/components/organization/UpdateOrganizationVisualTrigger";
import useOrganization from "@/components/organization/useOrganization";

function Visual({ organizationId }: { organizationId: string }) {
  const dictionary = useT(dictionaries);
  const { organization } = useOrganization(organizationId);

  if (!organization) return null;

  const { image } = organization.profile;

  if (!image)
    return (
      <div className="h-full">
        {organization.isOwner && (
          <UpdateOrganizationVisualTrigger
            organizationId={organization.id}
            defaultValue={null}
            render={
              <Button
                variant="secondary"
                size="icon"
                className="absolute right-3 top-3 border-neutral-700"
              />
            }
          >
            <PlusIcon weight="bold" aria-hidden />
            <span className="sr-only">
              {dictionary.organization_visual_add}
            </span>
          </UpdateOrganizationVisualTrigger>
        )}
        <p className="font-courier text-sm font-light text-neutral-300">
          {dictionary.organization_visual_empty}
        </p>
      </div>
    );

  return (
    <>
      <div className="flex h-full items-center justify-center">
        <Image
          alt={organization.name}
          src={image.url}
          width={image.width}
          height={image.height}
          className="h-auto max-h-full w-auto max-w-full rounded-sm object-contain"
        />
      </div>
      {organization.isOwner && (
        <UpdateOrganizationVisualTrigger
          organizationId={organization.id}
          defaultValue={image.url}
          render={
            <Button
              variant="secondary"
              size="icon"
              className="absolute right-3 top-3 border-neutral-700"
            />
          }
        >
          <PencilSimpleIcon size={18} aria-hidden />
          <span className="sr-only">{dictionary.organization_visual_edit}</span>
        </UpdateOrganizationVisualTrigger>
      )}
    </>
  );
}

export default function EditableOrganizationVisual({
  organizationId,
  className,
}: {
  organizationId: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <Visual organizationId={organizationId} />
    </div>
  );
}
