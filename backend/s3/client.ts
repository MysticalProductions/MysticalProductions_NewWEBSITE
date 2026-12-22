import crypto from "crypto";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getAwsConfig } from "@backend/env";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/svg+xml",
  "video/mp4",
  "video/webm",
]);

let cachedClient: S3Client | null = null;

function getS3Client(): S3Client {
  if (cachedClient) return cachedClient;
  const cfg = getAwsConfig();
  cachedClient = new S3Client({
    region: cfg.region,
    credentials: { accessKeyId: cfg.accessKeyId, secretAccessKey: cfg.secretAccessKey },
  });
  return cachedClient;
}

export function buildPublicAssetUrl(key: string): string {
  const cfg = getAwsConfig();
  if (cfg.cloudfrontUrl) {
    return `${cfg.cloudfrontUrl.replace(/\/$/, "")}/${key}`;
  }
  return `https://${cfg.bucket}.s3.${cfg.region}.amazonaws.com/${key}`;
}

export async function createPresignedUploadUrl(params: {
  folder: string;
  filename: string;
  contentType: string;
}) {
  if (!ALLOWED_MIME_TYPES.has(params.contentType)) {
    throw new Error(`Unsupported content type: ${params.contentType}`);
  }

  const cfg = getAwsConfig();
  const safeName = params.filename.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80);
  const key = `${params.folder}/${crypto.randomUUID()}-${safeName}`;

  const command = new PutObjectCommand({
    Bucket: cfg.bucket,
    Key: key,
    ContentType: params.contentType,
    CacheControl: "public, max-age=31536000, immutable",
  });

  const uploadUrl = await getSignedUrl(getS3Client(), command, { expiresIn: 300 });
  return { uploadUrl, key, publicUrl: buildPublicAssetUrl(key) };
}

export async function deleteS3ObjectByUrl(url: string | null | undefined) {
  if (!url) return;
  const cfg = getAwsConfig();
  const parsed = new URL(url);
  const key = parsed.pathname.replace(/^\//, "");
  if (!key) return;
  await getS3Client().send(new DeleteObjectCommand({ Bucket: cfg.bucket, Key: key }));
}
