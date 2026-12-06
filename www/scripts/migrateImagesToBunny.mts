import imagesStorage from "@cdp/lib/image/imagesStorage";
import { createStorage, getEnvVar } from "@cdp/lib/s3";

const r2Storage = createStorage({
  endpoint: getEnvVar("S3_ENDPOINT"),
  region: getEnvVar("S3_REGION"),
  credentials: {
    accessKeyId: getEnvVar("S3_ACCESS_KEY_ID"),
    secretAccessKey: getEnvVar("S3_SECRET_ACCESS_KEY"),
  },
  bucket: getEnvVar("S3_BUCKET"),
  publicUrl: getEnvVar("S3_PUBLIC_URL"),
});

async function migrateObject(
  key: string,
): Promise<
  | { success: true; data: { status: "copied" | "skipped" } }
  | { success: false; error: string }
> {
  try {
    if (await imagesStorage.selectObjectMetadata({ key }))
      return { success: true, data: { status: "skipped" } };

    const object = await r2Storage.selectObject({ key });
    if (!object) return { success: false, error: "not_found" };

    await imagesStorage.putObject({
      key,
      body: new Uint8Array(await new Response(object.body).arrayBuffer()),
      contentType: object.contentType ?? "application/octet-stream",
    });

    return { success: true, data: { status: "copied" } };
  } catch (error) {
    return { success: false, error: `${(error as Error)?.message ?? error}` };
  }
}

const keys = (await r2Storage.selectObjectKeys()).filter(
  (key) => !key.startsWith("quarantine/"),
);

console.log(`${keys.length} objects to migrate`);

let failedCount = 0;

for (const key of keys) {
  const result = await migrateObject(key);
  if (result.success) {
    console.log(`${result.data.status} ${key}`);
  } else {
    failedCount++;
    console.error(`failed ${key} ${result.error}`);
  }
}

console.log(`done: ${keys.length - failedCount} ok, ${failedCount} failed`);
