import { AtIcon } from "@phosphor-icons/react";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Button from "@cdp/ui/Button";
import cn from "@cdp/ui/cn";

import useT from "@/components/i18n/useT";
import SocialPlatformIcon, {
  socialPlatformLabels,
} from "@/components/organization/SocialPlatformIcon";
import UpdateOrganizationSocialLinksTrigger from "@/components/organization/UpdateOrganizationSocialLinksTrigger";
import useOrganization from "@/components/organization/hooks/useOrganization";

export default function EditableOrganizationSocialLinks({
  organizationId,
  className,
}: {
  organizationId: string;
  className?: string;
}) {
  const dictionary = useT(dictionaries);
  const { organization } = useOrganization(organizationId);

  if (!organization) return null;

  const links = organization.profile.socialLinks?.links ?? [];

  if (links.length === 0 && !organization.isOwner) return null;

  return (
    <div
      className={cn(
        "relative flex items-center gap-3 px-3 py-2",
        organization.isOwner &&
          "rounded border border-neutral-700 bg-neutral-900 p-2",
        className,
      )}
    >
      {links.length > 0 && (
        <ul
          role="list"
          aria-label={dictionary.organization_social_links}
          className="flex items-center gap-3"
        >
          {links.map(({ platform, url }, index) => (
            <li key={index}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="block hover:text-inherit"
              >
                <SocialPlatformIcon platform={platform} size={20} />
                <span className="sr-only">
                  {socialPlatformLabels[platform]}{" "}
                  {dictionary.organization_social_link_new_tab}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
      {organization.isOwner && (
        <UpdateOrganizationSocialLinksTrigger
          organizationId={organization.id}
          defaultLinks={links}
          render={<Button variant="text" className="gap-2" />}
        >
          {links.length === 0 ? (
            <>
              <AtIcon weight="bold" size={18} aria-hidden />
              {dictionary.organization_social_links_add}
            </>
          ) : (
            <>{dictionary.organization_social_links_edit}</>
          )}
        </UpdateOrganizationSocialLinksTrigger>
      )}
    </div>
  );
}
