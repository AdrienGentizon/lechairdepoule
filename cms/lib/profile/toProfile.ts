import imagesStorage from "@cdp/lib/image/imagesStorage";

import { dropInvalidSocialLinks } from "@/lib/links";
import { Profile } from "@/lib/types";
import { OrganizationBiographySchema } from "@/lib/validation";

export default function toProfile({
  biography,
  socialLinks,
  visualStorageKey,
  visualWidth,
  visualHeight,
}: {
  biography: unknown;
  socialLinks: { version: string; links: unknown[] } | null;
  visualStorageKey: string | null;
  visualWidth: number | null;
  visualHeight: number | null;
}): Profile {
  const parsedBiography = OrganizationBiographySchema.safeParse(biography);
  const validSocialLinks =
    socialLinks?.version === "1"
      ? dropInvalidSocialLinks(socialLinks.links)
      : null;

  return {
    biography: parsedBiography.success ? parsedBiography.data : null,
    socialLinks: validSocialLinks
      ? { version: "1", links: validSocialLinks }
      : null,
    image:
      visualStorageKey && visualWidth && visualHeight
        ? {
            url: imagesStorage.toPublicUrl(visualStorageKey),
            width: visualWidth,
            height: visualHeight,
          }
        : null,
  };
}
