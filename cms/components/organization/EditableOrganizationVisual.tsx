import { PencilSimpleIcon, PlusIcon } from "@phosphor-icons/react";
import { ImageBrokenIcon } from "@phosphor-icons/react/dist/ssr";

import Image from "next/image";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Button from "@cdp/ui/Button";
import Loader from "@cdp/ui/Loader";

import useT from "@/components/i18n/useT";
import UpdateOrganizationVisualTrigger from "@/components/organization/UpdateOrganizationVisualTrigger";
import useOrganization from "@/components/organization/hooks/useOrganization";

export default function EditableOrganizationVisual({
  organizationId,
}: {
  organizationId: string;
}) {
  const dictionary = useT(dictionaries);
  const { organization, isLoading } = useOrganization(organizationId);

  if (isLoading) return <Loader />;
  if (!organization) return null;

  const { image } = organization.profile;

  if (!image)
    return (
      <div className="flex h-full flex-col justify-center">
        {organization.isOwner && (
          <UpdateOrganizationVisualTrigger
            organizationId={organization.id}
            defaultValue={null}
            render={
              <Button
                variant="secondary"
                size="icon"
                title={dictionary.organization_visual_add}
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
        <p className="font-courier flex flex-col items-center text-sm text-neutral-300">
          <ImageBrokenIcon size={16} aria-hidden />
          <span>{dictionary.organization_visual_empty}</span>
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
              title={dictionary.organization_visual_edit}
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
