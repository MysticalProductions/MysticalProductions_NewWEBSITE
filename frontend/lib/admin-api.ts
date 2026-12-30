import { linkCroppedUpload } from "./crop-source-cache";

export type MediaFolder =
  | "home"
  | "case_study"
  | "hse_training"
  | "industries"
  | "xr_tech"
  | "product"
  | "about"
  | "contact_us";

export interface AuthSessionUser {
  id: string;
  name: string;
  email: string;
  role: "admin" | "editor";
}

export interface ApiMediaAsset {
  id: string;
  title: string;
  imageUrl?: string | null;
  videoUrl?: string | null;
  s3Key?: string | null;
  folder: MediaFolder;
  createdAt?: string;
}

export interface ResolvedMediaInfo {
  title: string;
  imageUrl?: string | null;
  videoUrl?: string | null;
}

export interface ApiChangeRequest {
  id: string;
  targetTable: string;
  targetRecordId?: string | null;
  action: "create" | "update" | "delete";
  draftSaved: Record<string, unknown>;
  previousRecord?: Record<string, unknown> | null;
  resolvedMedia?: Record<string, ResolvedMediaInfo>;
  status: "pending_review" | "approved_pushed" | "rejected";
  submittedBy: string;
  submittedByName?: string;
  reviewedBy?: string | null;
  reviewComment?: string | null;
  submittedAt: string;
}

export async function fetchCurrentUser(): Promise<AuthSessionUser | null> {
  try {
    const res = await fetch("/api/admin/auth/me");
    if (!res.ok) return null;
    const json = await res.json();
    return (json.data as AuthSessionUser) ?? null;
  } catch {
    return null;
  }
}

/**
 * Uploads a File directly to AWS S3 using a presigned PUT URL,
 * then saves the asset metadata in MongoDB `media_assets`.
 */
export async function uploadFileToS3(
  file: File,
  folder: MediaFolder,
  title?: string,
): Promise<{ asset: ApiMediaAsset; publicUrl: string }> {
  const isVideo = file.type.startsWith("video/");
  if (!isVideo) {
    const isWebpMime = file.type.toLowerCase() === "image/webp";
    const isWebpExt = file.name.toLowerCase().endsWith(".webp");
    if (!isWebpMime && !isWebpExt) {
      throw new Error("Only .webp images are allowed. Please convert your image to WebP format.");
    }
  }

  const presignRes = await fetch("/api/admin/media/presign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      folder,
      filename: file.name,
      contentType: isVideo ? file.type : "image/webp",
    }),
  });
  const presignJson = await presignRes.json();
  if (!presignRes.ok) {
    throw new Error(presignJson.error || "Failed to generate S3 upload URL");
  }

  const { uploadUrl, key, publicUrl } = presignJson.data as {
    uploadUrl: string;
    key: string;
    publicUrl: string;
  };

  const putRes = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": isVideo ? file.type || "application/octet-stream" : "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
    body: file,
  });
  if (!putRes.ok) {
    throw new Error("S3 upload failed (check bucket CORS/permissions)");
  }

  const createRes = await fetch("/api/admin/media", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: (title || file.name).trim(),
      imageUrl: isVideo ? null : publicUrl,
      videoUrl: isVideo ? publicUrl : null,
      s3Key: key,
      folder,
    }),
  });
  const createJson = await createRes.json();
  if (!createRes.ok) {
    throw new Error(createJson.error || "Failed to save media record");
  }

  linkCroppedUpload(file, publicUrl);
  return { asset: createJson.asset as ApiMediaAsset, publicUrl };
}

export async function fetchMediaAssets(folder?: MediaFolder): Promise<ApiMediaAsset[] | null> {
  try {
    const url = folder ? `/api/admin/media?folder=${encodeURIComponent(folder)}` : "/api/admin/media";
    const res = await fetch(url);
    if (!res.ok) return null;
    const json = await res.json();
    return (json.assets as ApiMediaAsset[]) ?? [];
  } catch {
    return null;
  }
}

export async function deleteMediaAsset(id: string): Promise<void> {
  const res = await fetch(`/api/admin/media/${id}`, { method: "DELETE" });
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json.error || "Failed to delete media asset");
  }
}

export async function cmsList<T = Record<string, unknown>>(table: string): Promise<T[] | null> {
  try {
    const res = await fetch(`/api/admin/cms/${table}`);
    if (!res.ok) return null;
    const json = await res.json();
    return (json.items as T[]) ?? [];
  } catch {
    return null;
  }
}

export async function cmsCreate(table: string, payload: Record<string, unknown>) {
  const res = await fetch(`/api/admin/cms/${table}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || `Failed to create ${table}`);
  return json as { mode: "applied" | "queued"; record?: Record<string, unknown>; changeRequest?: ApiChangeRequest };
}

export async function cmsUpdate(table: string, id: string, payload: Record<string, unknown>) {
  const res = await fetch(`/api/admin/cms/${table}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || `Failed to update ${table}`);
  return json as { mode: "applied" | "queued"; record?: Record<string, unknown>; changeRequest?: ApiChangeRequest };
}

export async function cmsDelete(table: string, id: string) {
  const res = await fetch(`/api/admin/cms/${table}/${id}`, { method: "DELETE" });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || `Failed to delete ${table}`);
  return json as { mode: "applied" | "queued" };
}

export async function fetchChangeRequests(): Promise<ApiChangeRequest[] | null> {
  try {
    const res = await fetch("/api/admin/change-requests");
    if (!res.ok) return null;
    const json = await res.json();
    return (json.changeRequests as ApiChangeRequest[]) ?? [];
  } catch {
    return null;
  }
}

export async function approveRequestApi(id: string, reviewComment?: string) {
  const res = await fetch(`/api/admin/change-requests/${id}/approve`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reviewComment }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Failed to approve request");
  return json;
}

export async function rejectRequestApi(id: string, reviewComment?: string) {
  const res = await fetch(`/api/admin/change-requests/${id}/reject`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reviewComment }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Failed to reject request");
  return json;
}

export function isMongoId(id: string): boolean {
  return /^[a-f\d]{24}$/i.test(id);
}
