import { createStorage, getEnvVar } from "@cdp/lib/s3";

const imagesStorage = createStorage({
  endpoint: getEnvVar("IMAGE_S3_ENDPOINT"),
  region: getEnvVar("IMAGE_S3_REGION"),
  credentials: {
    accessKeyId: getEnvVar("IMAGE_S3_ACCESS_KEY_ID"),
    secretAccessKey: getEnvVar("IMAGE_S3_SECRET_ACCESS_KEY"),
  },
  bucket: getEnvVar("IMAGE_S3_BUCKET"),
  publicUrl: getEnvVar("IMAGE_S3_PUBLIC_URL"),
  requestChecksumCalculation: "WHEN_REQUIRED",
});

export default imagesStorage;
