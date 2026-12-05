import { createStorage, getEnvVar } from "@cdp/lib/s3";

const imagesStorage = createStorage({
  endpoint: getEnvVar("S3_ENDPOINT"),
  region: getEnvVar("S3_REGION"),
  credentials: {
    accessKeyId: getEnvVar("S3_ACCESS_KEY_ID"),
    secretAccessKey: getEnvVar("S3_SECRET_ACCESS_KEY"),
  },
  bucket: getEnvVar("S3_BUCKET"),
  publicUrl: getEnvVar("S3_PUBLIC_URL"),
});

export default imagesStorage;
