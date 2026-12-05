import { MAX_AUDIO_SIZE_IN_BYTES } from "@cdp/lib/file";
import type { Result } from "@cdp/lib/types";

import audiosStorage from "./audiosStorage";

export default async function readFromQuarantine(inputs: {
  quarantineObjectKey: string;
}): Promise<Result<{ bytes: Uint8Array }>> {
  const metadata = await audiosStorage.selectObjectMetadata({
    key: inputs.quarantineObjectKey,
  });
  if (!metadata) return { success: false, error: "not_found" };

  if (!metadata.size || metadata.size > MAX_AUDIO_SIZE_IN_BYTES)
    return { success: false, error: "file_too_large" };

  const object = await audiosStorage.selectObject({
    key: inputs.quarantineObjectKey,
  });
  if (!object) return { success: false, error: "not_found" };

  const bytes = new Uint8Array(await new Response(object.body).arrayBuffer());

  return { success: true, data: { bytes } };
}
