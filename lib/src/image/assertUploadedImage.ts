import CustomError from "@cdp/lib/CustomError";
import { MAX_IMAGE_SIZE_IN_BYTES, isAllowedImageMime } from "@cdp/lib/file";

import imagesStorage from "./imagesStorage";

export default async function assertUploadedImage(inputs: {
  objectKey: string;
  keyPrefix: string;
}) {
  if (!inputs.objectKey.startsWith(inputs.keyPrefix)) {
    throw new CustomError("unauthorized", {}, 403);
  }

  const metadata = await imagesStorage.selectObjectMetadata({
    key: inputs.objectKey,
  });
  if (!metadata) throw new CustomError("not_found", {}, 404);

  if (!metadata.size || metadata.size > MAX_IMAGE_SIZE_IN_BYTES) {
    await imagesStorage.deleteObject({ key: inputs.objectKey });
    throw new CustomError("file_too_large", {}, 400);
  }

  if (!isAllowedImageMime(metadata.contentType)) {
    await imagesStorage.deleteObject({ key: inputs.objectKey });
    throw new CustomError("unsupported_file_type", {}, 400);
  }
}
