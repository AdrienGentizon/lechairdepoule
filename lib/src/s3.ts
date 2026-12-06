import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  NoSuchKey,
  NotFound,
  PutObjectCommand,
  S3Client,
  S3ClientConfig,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const UPLOAD_URL_EXPIRES_IN_SECONDS = 300;
const DOWNLOAD_URL_EXPIRES_IN_SECONDS = 3600;

export function getEnvVar(key: string) {
  const value = process.env[key];
  if (!value) throw new Error(`[Error] getEnvVar: ${key} is required.`);
  return value;
}

export function toObjectKeyPrefix({
  owner,
  isQuarantine,
}: {
  owner: { userId: string } | { organizationId: string };
  isQuarantine: boolean;
}) {
  const ownerPrefix =
    "userId" in owner
      ? `files/${owner.userId}/`
      : `organizations/${owner.organizationId}/`;

  return isQuarantine ? `quarantine/${ownerPrefix}` : ownerPrefix;
}

export function createObjectKey(inputs: {
  owner: { userId: string } | { organizationId: string };
  isQuarantine: boolean;
}) {
  return `${toObjectKeyPrefix(inputs)}${crypto.randomUUID()}`;
}

function toAttachmentContentDisposition(name: string) {
  return `attachment; filename*=UTF-8''${encodeURIComponent(name)}`;
}

export function createStorage({
  bucket,
  publicUrl,
  ...clientConfig
}: {
  bucket: string;
  publicUrl: string;
} & Pick<
  S3ClientConfig,
  "endpoint" | "region" | "credentials" | "requestChecksumCalculation"
>) {
  const s3 = new S3Client({ ...clientConfig, forcePathStyle: true });

  function toPublicUrl(key: string) {
    return `${publicUrl}/${key}`;
  }

  async function signUploadUrl(inputs: {
    key: string;
    contentType: string;
    size?: number;
  }) {
    return await getSignedUrl(
      s3,
      new PutObjectCommand({
        Bucket: bucket,
        Key: inputs.key,
        ContentType: inputs.contentType,
        ContentLength: inputs.size,
      }),
      {
        expiresIn: UPLOAD_URL_EXPIRES_IN_SECONDS,
        signableHeaders: new Set(["content-type"]),
      },
    );
  }

  async function signDownloadUrl(inputs: { key: string; name: string }) {
    return await getSignedUrl(
      s3,
      new GetObjectCommand({
        Bucket: bucket,
        Key: inputs.key,
        ResponseContentDisposition: toAttachmentContentDisposition(inputs.name),
      }),
      { expiresIn: DOWNLOAD_URL_EXPIRES_IN_SECONDS },
    );
  }

  async function selectObjectMetadata(inputs: { key: string }) {
    try {
      const object = await s3.send(
        new HeadObjectCommand({ Bucket: bucket, Key: inputs.key }),
      );
      return { size: object.ContentLength, contentType: object.ContentType };
    } catch (error) {
      if (error instanceof NotFound) return;
      throw error;
    }
  }

  async function selectObjectKeys() {
    const keys: string[] = [];
    let continuationToken: string | undefined;
    do {
      const page = await s3.send(
        new ListObjectsV2Command({
          Bucket: bucket,
          ContinuationToken: continuationToken,
        }),
      );
      for (const object of page.Contents ?? []) {
        if (object.Key) keys.push(object.Key);
      }
      continuationToken = page.NextContinuationToken;
    } while (continuationToken);
    return keys;
  }

  async function selectObject(inputs: { key: string }) {
    try {
      const object = await s3.send(
        new GetObjectCommand({ Bucket: bucket, Key: inputs.key }),
      );
      if (!object.Body) return;
      return {
        body: object.Body.transformToWebStream(),
        contentType: object.ContentType,
      };
    } catch (error) {
      if (error instanceof NoSuchKey) return;
      throw error;
    }
  }

  async function putObject(inputs: {
    key: string;
    body: Uint8Array;
    contentType: string;
  }) {
    await s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: inputs.key,
        Body: inputs.body,
        ContentType: inputs.contentType,
      }),
    );
  }

  async function deleteObject(inputs: { key: string }) {
    await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: inputs.key }));
  }

  return {
    toPublicUrl,
    signUploadUrl,
    signDownloadUrl,
    selectObjectMetadata,
    selectObjectKeys,
    selectObject,
    putObject,
    deleteObject,
  };
}
