import z from "zod";

import { ALLOWED_AUDIO_MIMES, MAX_AUDIO_SIZE_IN_BYTES } from "@cdp/lib/file";
import { slugify } from "@cdp/lib/slugify";
import { UrlSchema } from "@cdp/lib/validation";

export function nullableString(max: number) {
  return z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((value) => value || null);
}

const frLocaleError = z.locales.fr().localeError;

export const frErrorMap = ((issue) =>
  issue.code === "too_small" && issue.minimum === 1
    ? "requis"
    : frLocaleError(issue)) satisfies z.core.$ZodErrorMap;

export const OrganizationInputSchema = z.object({
  type: z
    .enum(["VENUE", "BAND", "ARTIST", "BOOKER", "OTHER"])
    .nullable()
    .transform((type) => (type === "OTHER" ? null : type)),
  name: z
    .string()
    .trim()
    .min(1)
    .max(255)
    .refine((name) => name.toLowerCase() !== "mon orga", {
      error: "choisissez un autre nom",
    }),
  description: nullableString(5000),
  country: z.string().trim().min(1).max(255),
  zipcode: z.string().trim().min(1).max(32),
  city: z.string().trim().min(1).max(255),
  street: nullableString(255),
  coordinates: z
    .tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)])
    .nullish()
    .transform((coordinates) => coordinates ?? null),
  slug: z
    .string()
    .max(255)
    .transform(slugify)
    .pipe(z.string().min(1))
    .optional(),
});

export type OrganizationInput = z.infer<typeof OrganizationInputSchema>;

export const OrganizationUpdateInputSchema = OrganizationInputSchema.pick({
  name: true,
  description: true,
  slug: true,
});

export type OrganizationUpdateInput = z.infer<
  typeof OrganizationUpdateInputSchema
>;

export const OrganizationBiographySchema = z.discriminatedUnion("version", [
  z.object({ version: z.literal("1"), body: z.string().nullable() }),
]);

export type OrganizationBiography = z.infer<typeof OrganizationBiographySchema>;

export const OrganizationBiographyInputSchema = z.object({
  body: nullableString(5000),
});

export type OrganizationBiographyInput = z.infer<
  typeof OrganizationBiographyInputSchema
>;

export const OrganizationVisualInputSchema = z.object({
  objectKey: z.string().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

export const OrganizationTrackInputSchema = z.object({
  title: z.string().trim().min(1).max(100),
  credits: nullableString(255),
  file: z
    .file()
    .min(1)
    .max(MAX_AUDIO_SIZE_IN_BYTES)
    .mime([...ALLOWED_AUDIO_MIMES]),
});

export type OrganizationTrackInput = z.infer<
  typeof OrganizationTrackInputSchema
>;

export const OrganizationAudioInputSchema = OrganizationTrackInputSchema.omit({
  file: true,
}).extend({
  objectKey: z.string().min(1),
});

const NewLocationFields = {
  name: z.string().trim().min(1).max(255),
  street: nullableString(255),
  zipcode: nullableString(20),
  city: z.string().trim().min(1).max(255),
  country: z
    .string()
    .regex(/^[a-zA-Z]{2}$/)
    .transform((country) => country.toLowerCase()),
  coordinates: z.tuple([z.number(), z.number()]).nullable(),
};

export const LocationInputSchema = z.discriminatedUnion("source", [
  z.object({ source: z.literal("db"), id: z.string().regex(/^\d+$/) }),
  z.object({
    source: z.literal("provider"),
    ...NewLocationFields,
    provider: z.literal("stadia.api-eu"),
  }),
  z.object({
    source: z.literal("manual"),
    ...NewLocationFields,
    provider: z.null(),
  }),
]);

export type LocationInput = z.infer<typeof LocationInputSchema>;

export const VenueOrganizationInputSchema = OrganizationInputSchema.pick({
  name: true,
  description: true,
  slug: true,
}).extend({
  type: z.literal("VENUE"),
  location: LocationInputSchema,
});

export type VenueOrganizationInput = z.infer<
  typeof VenueOrganizationInputSchema
>;

export const NonVenueOrganizationInputSchema = OrganizationInputSchema.omit({
  type: true,
  street: true,
  coordinates: true,
}).extend({
  type: z
    .enum(["BAND", "ARTIST", "BOOKER", "OTHER"])
    .transform((type) => (type === "OTHER" ? null : type)),
});

export type NonVenueOrganizationInput = z.infer<
  typeof NonVenueOrganizationInputSchema
>;

export const OrganizationCapacityInputSchema = z.object({
  capacity: z.number().int().nonnegative().max(1_000_000),
});

export type OrganizationCapacityInput = z.infer<
  typeof OrganizationCapacityInputSchema
>;

export const EventInputSchema = z.object({
  type: z.enum(["EVENT", "RELEASE"]),
  title: z.string().trim().min(1).max(100),
  shortDescription: nullableString(150),
  description: z.string().trim().min(1).max(5000),
  startDate: z.iso.date(),
  startTime: nullableString(5).pipe(z.iso.time({ precision: -1 }).nullable()),
  endDate: nullableString(10).pipe(z.iso.date().nullable()),
  endTime: nullableString(5).pipe(z.iso.time({ precision: -1 }).nullable()),
  timezone: z.string().trim().min(1).max(64),
  price: nullableString(255),
  venue: nullableString(255),
  location: LocationInputSchema.nullable(),
  url: nullableString(2048).pipe(UrlSchema.nullable()),
  capacity: z.number().int().nonnegative().nullable(),
  cover: z
    .object({
      objectKey: z.string().min(1),
      width: z.number().int().positive(),
      height: z.number().int().positive(),
    })
    .nullable(),
});

export type EventInput = z.infer<typeof EventInputSchema>;

export const EventUpdateInputSchema = EventInputSchema.omit({
  type: true,
  cover: true,
}).extend({
  cover: z.discriminatedUnion("action", [
    z.object({ action: z.literal("KEEP") }),
    z.object({ action: z.literal("REMOVE") }),
    z.object({
      action: z.literal("REPLACE"),
      objectKey: z.string().min(1),
      width: z.number().int().positive(),
      height: z.number().int().positive(),
    }),
  ]),
});

export type EventUpdateInput = z.infer<typeof EventUpdateInputSchema>;

export const EventDuplicateInputSchema = EventInputSchema.pick({
  title: true,
  startDate: true,
  startTime: true,
  endDate: true,
  endTime: true,
});

export type EventDuplicateInput = z.infer<typeof EventDuplicateInputSchema>;

export const EventStatusInputSchema = z.object({
  status: z.enum(["PUBLISHED", "UNPUBLISHED"]),
});

export type EventStatusInput = z.infer<typeof EventStatusInputSchema>;
