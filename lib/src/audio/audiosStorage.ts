import { createStorage, getEnvVar } from "@cdp/lib/s3";

const audiosStorage = createStorage({
  endpoint: getEnvVar("AUDIO_S3_ENDPOINT"),
  region: getEnvVar("AUDIO_S3_REGION"),
  credentials: {
    accessKeyId: getEnvVar("AUDIO_S3_ACCESS_KEY_ID"),
    secretAccessKey: getEnvVar("AUDIO_S3_SECRET_ACCESS_KEY"),
  },
  bucket: getEnvVar("AUDIO_S3_BUCKET"),
  publicUrl: getEnvVar("AUDIO_S3_PUBLIC_URL"),
  requestChecksumCalculation: "WHEN_REQUIRED",
});

export default audiosStorage;
