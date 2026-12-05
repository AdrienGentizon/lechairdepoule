import z from "zod";

export const ALLOWED_IMAGE_TYPES = [
  { mime: "image/jpeg", extensions: [".jpg", ".jpeg"] },
  { mime: "image/png", extensions: [".png"] },
  { mime: "image/webp", extensions: [".webp"] },
] as const;

export const ALLOWED_IMAGE_MIMES = ALLOWED_IMAGE_TYPES.map(({ mime }) => mime);

export const MAX_IMAGE_SIZE_IN_BYTES = 3 * 1024 * 1024;

export function isAllowedImageMime(
  mime: string | undefined,
): mime is (typeof ALLOWED_IMAGE_MIMES)[number] {
  return ALLOWED_IMAGE_MIMES.some((allowedMime) => allowedMime === mime);
}

export const MAX_IMAGE_UPLOADS_PER_DAY = 50;

export const ImageUploadInputSchema = z.object({
  contentType: z.enum(ALLOWED_IMAGE_MIMES),
  size: z.number().int().positive().max(MAX_IMAGE_SIZE_IN_BYTES),
});

export const ALLOWED_AUDIO_MIMES = ["audio/mpeg"] as const;

export const MAX_AUDIO_SIZE_IN_BYTES = 10 * 1024 * 1024;

export const MAX_TRACKS_PER_ORGANIZATION = 3;

export const AudioUploadInputSchema = z.object({
  contentType: z.enum(ALLOWED_AUDIO_MIMES),
  size: z.number().int().positive().max(MAX_AUDIO_SIZE_IN_BYTES),
});
