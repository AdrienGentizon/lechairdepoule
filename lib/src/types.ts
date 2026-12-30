export const SUPPORTED_LOCALES = ["en", "fr"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export type Dictionaries<T> = Record<Locale, T>;

export type AuthErrorKeys =
  "INVALID_OTP" | "OTP_EXPIRED" | "TOO_MANY_ATTEMPTS" | "UNKNOWN_AUTH_ERROR";

export type ErrorKeys =
  | "unknown_error"
  | "server_error"
  | "bad_request"
  | "not_found"
  | "unauthorized"
  | "upsert_user_failed"
  | "email_not_sent"
  | "file_too_large"
  | "unsupported_file_type"
  | "upload_failed"
  | "upload_limit_reached"
  | "track_limit_reached"
  | "pseudo_taken"
  | "slug_taken"
  | AuthErrorKeys;

export type Result<T = unknown> =
  { success: true; data: T } | { success: false; error: ErrorKeys };

export type ImageUploadUrl = {
  objectKey: string;
  url: string;
};

export type AudioUploadUrl = {
  objectKey: string;
  url: string;
};

export type User = {
  id: string;
  pseudo: string | null;
  role: string | null;
  createdAt: string;
  bannedAt: string | null;
  deletedAt: string | null;
  wwwTosAcceptedAt: string | null;
};

export type Location = {
  name: string | null;
  street: string | null;
  zipcode: string | null;
  city: string;
  country: string;
  coordinates: [number, number] | null;
};

export type Event = {
  id: string;
  type: "EVENT" | "RELEASE";
  title: string;
  shortDescription: string | null;
  description: string | null;
  imageUrl: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  startDate: string;
  startTime: string | null;
  endDate: string | null;
  endTime: string | null;
  timezone: string;
  price: string | null;
  venue: string | null;
  location: (Location & { id: string }) | null;
  url: string | null;
  visibility: string;
  soldOutAt: string | null;
  availableTickets?: number | null;
  soldTickets?: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export type SimpleEvent = Pick<
  Event,
  | "id"
  | "title"
  | "type"
  | "venue"
  | "shortDescription"
  | "startDate"
  | "startTime"
  | "endDate"
  | "endTime"
  | "timezone"
> & {
  organization: {
    id: string;
    name: string;
    coordinates: [number, number] | null;
  };
};

export type OrganizationType = "VENUE" | "BAND" | "ARTIST" | "BOOKER" | "OTHER";

export type HomeCalendarSearchEvent = Pick<
  Event,
  "id" | "type" | "title" | "startDate" | "endDate"
> & {
  organization: { id: string; name: string };
};

export type HomeCalendarSearchOrganization = Pick<
  Organization,
  "id" | "slug" | "name" | "type"
> & {
  monthEventsCount: number;
};

export type HomeCalendarSearchResult = {
  organizations: HomeCalendarSearchOrganization[];
  monthEvents: HomeCalendarSearchEvent[];
  laterEvents: HomeCalendarSearchEvent[];
};

export type Organization = {
  id: string;
  slug: string;
  type: OrganizationType | null;
  name: string;
  description: string | null;
  imageUrl: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  location: (Location & { id: string }) | null;
  capacity: number | null;
  createdAt: string;
  updatedAt: string;
  isOwner: boolean;
};

export type SimpleOrganization = Pick<
  Organization,
  "id" | "slug" | "name" | "type"
> & {
  zipcode: string | null;
};

export type Venue = {
  id: string;
  name: string | null;
  coordinates: [number, number];
  eventsCount: number;
  organizations: { id: string; name: string }[];
};

export type LocationSearchResult =
  | ({ source: "db"; id: string } & Location)
  | { source: "provider"; gid: string; name: string; description: string };

export type UserReport = {
  id: string;
  userId: string;
  type: "BUG" | "QUESTION" | "FEATURE";
  body: string;
  pageUrl: string | null;
  userAgent: string | null;
  createdAt: string;
  reviewedAt: string | null;
};
