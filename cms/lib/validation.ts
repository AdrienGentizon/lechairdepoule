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
  url: nullableString(2048).pipe(UrlSchema.nullable()),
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

export const LocationSearchParamsSchema = z.object({
  q: z.string().trim().min(3),
  zipcode: z.string().trim().optional(),
  precision: z.enum(["city", "address"]).default("address"),
  country: z
    .string()
    .regex(/^[a-zA-Z]{2}$/)
    .transform((country) => country.toLowerCase()),
});
