import { User } from "@cdp/lib/types";

import { OrganizationSocialLinks } from "@/lib/links";
import { OrganizationBiography } from "@/lib/validation";

export type Organization = {
  id: string;
  slug: string;
  type: "VENUE" | "BAND" | "ARTIST" | "BOOKER" | "OTHER" | null;
  name: string;
  description: string | null;
  imageUrl: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  country: string;
  zipcode: string;
  city: string;
  street: string | null;
  coordinates: [number, number] | null;
  createdAt: string;
  updatedAt: string;
  isOwner: boolean;
};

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
