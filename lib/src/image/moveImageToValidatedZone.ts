import sharp from "sharp";

import { MAX_IMAGE_SIZE_IN_BYTES } from "@cdp/lib/file";
import type { Result } from "@cdp/lib/types";

import imagesStorage from "./imagesStorage";

async function readImageFromQuarantine(inputs: {
  quarantineObjectKey: string;
}): Promise<Result<{ bytes: Uint8Array }>> {
  const metadata = await imagesStorage.selectObjectMetadata({
    key: inputs.quarantineObjectKey,
  });
  if (!metadata) return { success: false, error: "not_found" };

  if (!metadata.size || metadata.size > MAX_IMAGE_SIZE_IN_BYTES)
    return { success: false, error: "file_too_large" };

  const object = await imagesStorage.selectObject({
    key: inputs.quarantineObjectKey,
  });
  if (!object) return { success: false, error: "not_found" };

  const bytes = new Uint8Array(await new Response(object.body).arrayBuffer());

  return { success: true, data: { bytes } };
}

const ALLOWED_INPUT_FORMATS = ["jpeg", "png", "webp"];
const MAX_INPUT_PIXELS = 25_000_000;
const MAX_DIMENSION_IN_PIXELS = 1200;
const WEBP_QUALITY = 80;

async function sanitizeImage(
  bytes: Uint8Array,
): Promise<Result<{ image: Uint8Array; width: number; height: number }>> {
  try {
    const source = sharp(bytes, { limitInputPixels: MAX_INPUT_PIXELS });
    const { format } = await source.metadata();
    if (!ALLOWED_INPUT_FORMATS.includes(format))
      return { success: false, error: "unsupported_file_type" };

    const { data, info } = await source
      .autoOrient()
      .resize({
        width: MAX_DIMENSION_IN_PIXELS,
        height: MAX_DIMENSION_IN_PIXELS,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: WEBP_QUALITY })
      .toBuffer({ resolveWithObject: true });

    return {
      success: true,
      data: { image: data, width: info.width, height: info.height },
    };
  } catch {
    return { success: false, error: "unsupported_file_type" };
  }
}

export default async function moveImageToValidatedZone(inputs: {
  quarantineObjectKey: string;
  quarantineObjectKeyPrefix: string;
  validatedObjectKey: string;
}): Promise<Result<{ width: number; height: number }>> {
  if (
    !inputs.quarantineObjectKey.startsWith(inputs.quarantineObjectKeyPrefix)
  ) {
    return { success: false, error: "unauthorized" };
  }

  const quarantined = await readImageFromQuarantine({
    quarantineObjectKey: inputs.quarantineObjectKey,
  });
  if (!quarantined.success) {
    await imagesStorage.deleteObject({ key: inputs.quarantineObjectKey });
    return quarantined;
  }

  const sanitized = await sanitizeImage(quarantined.data.bytes);
  if (!sanitized.success) {
    await imagesStorage.deleteObject({ key: inputs.quarantineObjectKey });
    return sanitized;
  }
  const { image, width, height } = sanitized.data;

  await imagesStorage.putObject({
    key: inputs.validatedObjectKey,
    body: image,
    contentType: "image/webp",
  });
  await imagesStorage.deleteObject({ key: inputs.quarantineObjectKey });

  return { success: true, data: { width, height } };
}
