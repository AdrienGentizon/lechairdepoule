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
import UpdateOrganizationBiographyTrigger from "@/components/organization/UpdateOrganizationBiographyTrigger";
import useOrganization from "@/components/organization/hooks/useOrganization";

function Biography({ organizationId }: { organizationId: string }) {
  const dictionary = useT(dictionaries);
  const { organization, isLoading } = useOrganization(organizationId);

  if (isLoading) return <Loader />;
  if (!organization) return null;

  const body = organization.profile.biography?.body ?? null;

  if (!body)
    return (
      <div className="flex h-full flex-col justify-center">
        {organization.isOwner && (
          <UpdateOrganizationBiographyTrigger
            organizationId={organization.id}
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
          </UpdateOrganizationBiographyTrigger>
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
      {organization.isOwner && (
        <UpdateOrganizationBiographyTrigger
          organizationId={organization.id}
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
        </UpdateOrganizationBiographyTrigger>
      )}
    </>
  );
}

export default function EditableOrganizationBiography({
  organizationId,
  className,
}: {
  organizationId: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <Biography organizationId={organizationId} />
    </div>
  );
}
