import CustomError from "@cdp/lib/CustomError";
import { AudioUploadUrl } from "@cdp/lib/types";

export default async function uploadAudio(inputs: {
  file: File;
  presignedUrlEndpoint: string;
}) {
  const presignedUrlResponse = await fetch(inputs.presignedUrlEndpoint, {
    method: "POST",
    body: JSON.stringify({
      contentType: inputs.file.type,
      size: inputs.file.size,
    }),
  });
  if (!presignedUrlResponse.ok)
    throw await CustomError.fromResponse(presignedUrlResponse);
  const { objectKey, url } =
    (await presignedUrlResponse.json()) as AudioUploadUrl;

  const uploadResponse = await fetch(url, {
    method: "PUT",
    headers: { "Content-Type": inputs.file.type },
    body: inputs.file,
  });
  if (!uploadResponse.ok)
    throw new CustomError("upload_failed", {}, uploadResponse.status);

  return { objectKey };
}
