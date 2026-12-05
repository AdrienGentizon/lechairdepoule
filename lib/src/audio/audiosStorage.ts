import { createStorage, getEnvVar } from "@cdp/lib/s3";

const audiosStorage = createStorage({
  endpoint: getEnvVar("BUNNY_S3_ENDPOINT"),
  region: getEnvVar("BUNNY_S3_REGION"),
  credentials: {
    accessKeyId: getEnvVar("BUNNY_S3_ACCESS_KEY_ID"),
    secretAccessKey: getEnvVar("BUNNY_S3_SECRET_ACCESS_KEY"),
  },
  bucket: getEnvVar("BUNNY_S3_BUCKET"),
  publicUrl: getEnvVar("BUNNY_S3_PUBLIC_URL"),
  requestChecksumCalculation: "WHEN_REQUIRED",
});

export default audiosStorage;
