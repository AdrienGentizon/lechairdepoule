import {
  PencilSimpleIcon,
  PencilSimpleSlashIcon,
  PlusIcon,
} from "@phosphor-icons/react";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Button from "@cdp/ui/Button";
import Loader from "@cdp/ui/Loader";
import MarkdownRenderer from "@cdp/ui/MarkdownRenderer";

import useT from "@/components/i18n/useT";
import UpdateBiographyTrigger from "@/components/profile/UpdateBiographyTrigger";
import { Profile } from "@/lib/types";

function Biography({
  profile,
  isLoading,
  canEdit,
  owner,
}: {
  profile: Profile | undefined;
  isLoading: boolean;
  canEdit: boolean;
  owner: { type: "user" } | { type: "organization"; organizationId: string };
}) {
  const dictionary = useT(dictionaries);

  if (isLoading) return <Loader />;
  if (!profile) return null;

  const body = profile.biography?.body ?? null;

  if (!body)
    return (
      <div className="flex h-full flex-col justify-center">
        {canEdit && (
          <UpdateBiographyTrigger
            owner={owner}
            defaultValue={body}
            render={
              <Button
                variant="secondary"
                size="icon"
                title={dictionary.organization_biography_add}
                className="absolute right-3 top-3 border-neutral-700"
              />
            }
          >
            <PlusIcon weight="bold" size={18} aria-hidden />
            <span className="sr-only">
              {dictionary.organization_biography_add}
            </span>
          </UpdateBiographyTrigger>
        )}
        <p className="font-courier flex flex-col items-center text-sm text-neutral-300">
          <PencilSimpleSlashIcon size={16} aria-hidden />
          Pas de description
        </p>
      </div>
    );

  return (
    <>
      <MarkdownRenderer
        content={body}
        className="font-courier text-neutral-100 [&_p]:whitespace-pre-wrap"
      />
      {canEdit && (
        <UpdateBiographyTrigger
          owner={owner}
          defaultValue={body}
          render={
            <Button
              variant="secondary"
              size="icon"
              title={dictionary.organization_biography_edit}
              className="absolute right-3 top-3 border-neutral-700"
            />
          }
        >
          <PencilSimpleIcon size={18} aria-hidden />
          <span className="sr-only">
            {dictionary.organization_biography_edit}
          </span>
        </UpdateBiographyTrigger>
      )}
    </>
  );
}

export default function EditableBiography({
  className,
  ...props
}: Parameters<typeof Biography>[0] & { className?: string }) {
  return (
    <div className={className}>
      <Biography {...props} />
    </div>
  );
}
