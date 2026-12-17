import "server-only";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { MAX_UPLOAD_BYTES } from "./song-fields";

// Sheet music files live in Neon Object Storage (S3-compatible). Browsers
// upload straight to the bucket with a short-lived presigned POST, so files
// never pass through a Vercel function (whose request body limit is 4.5 MB),
// and the 10 MB cap is enforced by the bucket's signature policy.
// Credentials come from the standard AWS variables (see src/env/schema.ts).

const STORAGE_VARS = [
  "AWS_ACCESS_KEY_ID",
  "AWS_SECRET_ACCESS_KEY",
  "AWS_ENDPOINT_URL_S3",
  "AWS_REGION",
  "AWS_S3_BUCKET",
] as const;

/** True when every storage variable is set. Without them the app offers links only. */
export function storageConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return STORAGE_VARS.every((name) => (env[name] ?? "").trim() !== "");
}

let client: S3Client | null = null;

function s3() {
  // Neon needs path-style addressing; the SDK reads the rest from the environment.
  client ??= new S3Client({ forcePathStyle: true });
  return client;
}

const bucket = () => process.env.AWS_S3_BUCKET!;

/** A fresh object key under the song, keeping a tidy version of the file name. */
export function newFileKey(songId: string, fileName: string): string {
  const safe = fileName
    .normalize("NFKD")
    .replace(/[^\w.-]+/g, "-")
    .replace(/-+/g, "-")
    .slice(-80);
  return `songs/${songId}/${crypto.randomUUID()}-${safe}`;
}

/** A presigned POST that accepts one file at `key`, of this type, up to 10 MB, for 10 minutes. */
export async function presignUpload(key: string, contentType: string) {
  return createPresignedPost(s3(), {
    Bucket: bucket(),
    Key: key,
    Conditions: [
      ["content-length-range", 1, MAX_UPLOAD_BYTES],
      ["eq", "$Content-Type", contentType],
    ],
    Fields: { "Content-Type": contentType },
    Expires: 600,
  });
}

/** The stored size of an uploaded object, or null when it isn't there. */
export async function uploadedSize(key: string): Promise<number | null> {
  try {
    const head = await s3().send(new HeadObjectCommand({ Bucket: bucket(), Key: key }));
    return head.ContentLength ?? null;
  } catch {
    return null;
  }
}

/** A link that downloads the file for the next 5 minutes, under its original name. */
export async function downloadUrl(key: string, fileName: string) {
  return getSignedUrl(
    s3(),
    new GetObjectCommand({
      Bucket: bucket(),
      Key: key,
      ResponseContentDisposition: `attachment; filename*=UTF-8''${encodeURIComponent(fileName)}`,
    }),
    { expiresIn: 300 },
  );
}

export async function deleteFile(key: string) {
  await s3().send(new DeleteObjectCommand({ Bucket: bucket(), Key: key }));
}
