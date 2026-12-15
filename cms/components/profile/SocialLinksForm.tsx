"use client";

import {
  CircleNotchIcon,
  FloppyDiskBackIcon,
  TrashIcon,
} from "@phosphor-icons/react";

import { useState } from "react";

import formsDictionaries from "@cdp/lib/i18n/dictionaries/forms";
import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Button from "@cdp/ui/Button";
import { ErrorMessage, Input } from "@cdp/ui/Form";

import useT from "@/components/i18n/useT";
import SocialPlatformIcon, {
  socialPlatformLabels,
} from "@/components/organization/SocialPlatformIcon";
import {
  OrganizationSocialLinksInput,
  OrganizationSocialLinksInputSchema,
  SocialPlatformSchema,
} from "@/lib/links";
import { frErrorMap } from "@/lib/validation";

export default function SocialLinksForm({
  defaultLinks,
  isPending,
  errors: errorsFromProps = [],
  onResetErrors,
  onSubmit,
}: {
  defaultLinks: OrganizationSocialLinksInput["links"];
  isPending: boolean;
  errors?: string[];
  onResetErrors: () => void;
  onSubmit: (inputs: OrganizationSocialLinksInput) => void;
}) {
  const dictionary = useT(dictionaries);
  const formDictionary = useT(formsDictionaries);
  const [urls, setUrls] = useState(() =>
    Object.fromEntries(
      SocialPlatformSchema.options.map((platform) => [
        platform,
        defaultLinks.find((link) => link.platform === platform)?.url ?? "",
      ]),
    ),
  );
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  return (
    <form
      className="flex min-h-0 flex-col overflow-y-auto p-1"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isPending) return;

        const links = SocialPlatformSchema.options
          .map((platform) => ({ platform, url: urls[platform].trim() }))
          .filter(({ url }) => url !== "");

        const parsedInputs = OrganizationSocialLinksInputSchema.safeParse(
          { links },
          { error: frErrorMap },
        );

        if (!parsedInputs.success) {
          return setLocalErrors(
            Object.fromEntries(
              parsedInputs.error.issues.flatMap((issue) => {
                const [, index] = issue.path;
                return typeof index === "number"
                  ? [[links[index].platform, issue.message]]
                  : [];
              }),
            ),
          );
        }

        onSubmit(parsedInputs.data);
      }}
    >
      <ul className="flex flex-col gap-2 overflow-y-auto">
        {SocialPlatformSchema.options.map((platform) => {
          const label = socialPlatformLabels[platform];
          const error = localErrors[platform];

          return (
            <li key={platform}>
              <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2">
                <SocialPlatformIcon platform={platform} size={24} />
                <Input
                  id={platform}
                  name={platform}
                  type="url"
                  placeholder={label}
                  aria-label={label}
                  aria-invalid={Boolean(error)}
                  aria-describedby={`errors--${platform}`}
                  value={urls[platform]}
                  onChange={(e) => {
                    setUrls({ ...urls, [platform]: e.target.value });
                    setLocalErrors(
                      Object.fromEntries(
                        Object.entries(localErrors).filter(
                          ([erroredPlatform]) => erroredPlatform !== platform,
                        ),
                      ),
                    );
                    onResetErrors();
                  }}
                />
                <button
                  type="button"
                  className="text-neutral-200 hover:text-red-500"
                  onClick={() => setUrls({ ...urls, [platform]: "" })}
                >
                  <TrashIcon size={18} aria-hidden />
                  <span className="sr-only">
                    {formDictionary.org_social_link_clear(label)}
                  </span>
                </button>
              </div>
              {error && (
                <ErrorMessage
                  id={`errors--${platform}`}
                  role="alert"
                  className="pl-10"
                >
                  {error}
                </ErrorMessage>
              )}
            </li>
          );
        })}
      </ul>
      {errorsFromProps.length > 0 && (
        <ErrorMessage role="alert">{errorsFromProps.join(", ")}</ErrorMessage>
      )}
      <footer className="pt-8 text-right">
        <Button type="submit" className="w-full" aria-disabled={isPending}>
          {isPending ? (
            <CircleNotchIcon
              size={18}
              aria-hidden
              className="motion-safe:animate-spin"
            />
          ) : (
            <FloppyDiskBackIcon size={18} aria-hidden />
          )}
          {dictionary.organization_save}
        </Button>
      </footer>
    </form>
  );
}
