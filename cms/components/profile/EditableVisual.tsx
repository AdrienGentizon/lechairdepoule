import { PencilSimpleIcon, PlusIcon } from "@phosphor-icons/react";
import { ImageBrokenIcon } from "@phosphor-icons/react/dist/ssr";

import Image from "next/image";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Button from "@cdp/ui/Button";
import Loader from "@cdp/ui/Loader";

import useT from "@/components/i18n/useT";
import UpdateVisualTrigger from "@/components/profile/UpdateVisualTrigger";
import { Profile } from "@/lib/types";

export default function EditableVisual({
  profile,
  isLoading,
  canEdit,
  alt,
  owner,
}: {
  profile: Profile | undefined;
  isLoading: boolean;
  canEdit: boolean;
  alt: string;
  owner: { type: "user" } | { type: "organization"; organizationId: string };
}) {
  const dictionary = useT(dictionaries);

  if (isLoading) return <Loader />;
  if (!profile) return null;

  const { image } = profile;

  if (!image)
    return (
      <div className="flex h-full flex-col justify-center">
        {canEdit && (
          <UpdateVisualTrigger
            owner={owner}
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
          </UpdateVisualTrigger>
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
          alt={alt}
          src={image.url}
          width={image.width}
          height={image.height}
          className="h-auto max-h-full w-auto max-w-full rounded-sm object-contain"
        />
      </div>
      {canEdit && (
        <UpdateVisualTrigger
          owner={owner}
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
        </UpdateVisualTrigger>
      )}
    </>
  );
}
