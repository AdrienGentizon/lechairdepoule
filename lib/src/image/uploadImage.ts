import CustomError from "@cdp/lib/CustomError";
import resizeImage from "@cdp/lib/image/resizeImage";
import { ImageUploadUrl } from "@cdp/lib/types";

export default async function uploadImage(inputs: {
  file: File;
  presignedUrlEndpoint: string;
}) {
  const resizedImage = await resizeImage(inputs.file);
  if (!resizedImage.success) throw new CustomError(resizedImage.error, {}, 400);

  const presignedUrlResponse = await fetch(inputs.presignedUrlEndpoint, {
    method: "POST",
    body: JSON.stringify({
      contentType: resizedImage.data.file.type,
      size: resizedImage.data.file.size,
    }),
  });
  if (!presignedUrlResponse.ok)
    throw await CustomError.fromResponse(presignedUrlResponse);
  const { objectKey, url } =
    (await presignedUrlResponse.json()) as ImageUploadUrl;

  const uploadResponse = await fetch(url, {
    method: "PUT",
    headers: { "Content-Type": resizedImage.data.file.type },
    body: resizedImage.data.file,
  });
  if (!uploadResponse.ok)
    throw new CustomError("upload_failed", {}, uploadResponse.status);

  return {
    objectKey,
    width: resizedImage.data.width,
    height: resizedImage.data.height,
  };
}
