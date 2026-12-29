import { Organization, User } from "@cdp/lib/types";

import { OrganizationSocialLinks } from "@/lib/links";
import { OrganizationBiography } from "@/lib/validation";

export type Profile = {
  biography: OrganizationBiography | null;
  socialLinks: OrganizationSocialLinks | null;
  image: { url: string; width: number; height: number } | null;
};

export type OrganizationWithProfile = Organization & {
  profile: Profile;
};

export type OrganizationTrack = {
  id: string;
  title: string;
  credits: string | null;
  url: string;
};

export type Me = User & {
  slug: string | null;
  cmsTosAcceptedAt: string | null;
  organizations: Organization[];
};

export type Subscriptions = {
  organizations: { id: string }[];
};
