export class EnvConfigError extends Error {
  readonly status = 503;
  constructor(missing: string[]) {
    super(`Missing required environment variable(s): ${missing.join(", ")}`);
    this.name = "EnvConfigError";
  }
}

function readRequired(key: string): string {
  const val = process.env[key]?.trim();
  if (!val) throw new EnvConfigError([key]);
  return val;
}

export function hasMongoUri(): boolean {
  return Boolean(process.env.MONGODB_URI?.trim());
}

export function getMongoUri(): string {
  return readRequired("MONGODB_URI");
}

export function getAuthSecret(): Uint8Array {
  const secret = readRequired("AUTH_SESSION_SECRET");
  return new TextEncoder().encode(secret);
}

export function getAwsConfig() {
  const missing = ["AWS_REGION", "AWS_S3_BUCKET", "AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY"].filter(
    (k) => !process.env[k]?.trim(),
  );
  if (missing.length > 0) throw new EnvConfigError(missing);

  return {
    region: process.env.AWS_REGION!.trim(),
    bucket: process.env.AWS_S3_BUCKET!.trim(),
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!.trim(),
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!.trim(),
    cloudfrontUrl: process.env.AWS_CLOUDFRONT_URL?.trim() || null,
  };
}
