import sql from "@/lib/db";

export default async function updateUploadRequestValidated({
  storageProvider,
  objectKey,
  validatedObjectKey,
}: {
  storageProvider: "R2" | "BUNNY";
  objectKey: string;
  validatedObjectKey: string;
}) {
  await sql`
    UPDATE upload_requests
    SET
      validated_object_key = ${validatedObjectKey},
      validated_at = NOW()
    WHERE
      storage_provider = ${storageProvider}
      AND object_key = ${objectKey};`;
}
