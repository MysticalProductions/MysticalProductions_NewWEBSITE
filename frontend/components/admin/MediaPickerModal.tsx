"use client";

import { useEffect, useRef, useState } from "react";
import { ImageIcon, Loader2, Search, Upload, X } from "lucide-react";
import { INITIAL_MEDIA_ASSETS } from "./AdminState";
import {
  GENERAL_CROP_PRESETS,
  ImageCropModal,
  presetFromSpec,
  type CropPreset,
} from "./ImageCropModal";
import { formatSpecHint, type ImageSpec } from "@frontend/lib/image-specs";
import {
  fetchMediaAssets,
  isMongoId,
  uploadFileToS3,
  type ApiMediaAsset,
  type MediaFolder,
} from "@frontend/lib/admin-api";
import { cn } from "@frontend/lib/utils";

const CATEGORY_TO_FOLDER: Record<string, MediaFolder> = {
  home: "home",
  hse: "hse_training",
  industries: "industries",
  "case-studies": "case_study",
};

const FALLBACK_PICKER_ASSETS: ApiMediaAsset[] = INITIAL_MEDIA_ASSETS.filter(
  (m) => Boolean(m.previewUrl) && m.kind !== "Video",
).map((m) => ({
  id: m.id,
  title: m.filename,
  imageUrl: m.previewUrl ?? null,
  videoUrl: null,
  s3Key: null,
  folder: CATEGORY_TO_FOLDER[m.category] ?? "home",
}));

const FOLDER_FILTERS: { id: MediaFolder | "all"; label: string }[] = [
  { id: "all", label: "All Media" },
  { id: "home", label: "Home Page" },
  { id: "hse_training", label: "VR Safety Training" },
  { id: "industries", label: "Industries" },
  { id: "case_study", label: "Case Studies" },
  { id: "xr_tech", label: "XR Tech" },
  { id: "about", label: "About" },
];

export function MediaPickerModal({
  open,
  onClose,
  defaultFolder = "all",
  recommendedSpec,
  cropPreset,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  defaultFolder?: MediaFolder | "all";
  recommendedSpec?: ImageSpec;
  cropPreset?: CropPreset;
  onSelect: (asset: { id: string | null; imageUrl: string; title: string }) => void;
}) {
  const [assets, setAssets] = useState<ApiMediaAsset[]>(FALLBACK_PICKER_ASSETS);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectingId, setSelectingId] = useState<string | null>(null);
  const [folder, setFolder] = useState<MediaFolder | "all">(defaultFolder);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [cropSession, setCropSession] = useState<{
    src: string;
    isObjectUrl: boolean;
    fileName: string;
    existingAsset?: ApiMediaAsset;
    rawFile?: File;
  } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const closeCropSession = () => {
    setCropSession((prev) => {
      if (prev?.isObjectUrl) URL.revokeObjectURL(prev.src);
      return null;
    });
  };

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setError(null);
    let active = true;
    setLoading(true);
    fetchMediaAssets()
      .then((rows) => {
        if (!active) return;
        const dbImages = (rows ?? []).filter((a) => Boolean(a.imageUrl));
        const dbUrlSet = new Set(dbImages.map((a) => a.imageUrl));
        const remainingFallbacks = FALLBACK_PICKER_ASSETS.filter(
          (f) => !dbUrlSet.has(f.imageUrl),
        );
        const combined = [...dbImages, ...remainingFallbacks];
        setAssets(combined);
        const hasInDefault =
          defaultFolder === "all" || combined.some((a) => a.folder === defaultFolder);
        setFolder(hasInDefault ? defaultFolder : "all");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open, defaultFolder]);

  useEffect(() => {
    if (!open || cropSession) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, cropSession, onClose]);

  if (!open) return null;

  const visible = assets.filter((a) => {
    const matchFolder = folder === "all" || a.folder === folder;
    const matchQuery =
      !query.trim() || a.title.toLowerCase().includes(query.trim().toLowerCase());
    return matchFolder && matchQuery;
  });

  const targetFolder: MediaFolder =
    folder !== "all" ? folder : defaultFolder !== "all" ? defaultFolder : "home";

  const effectivePreset: CropPreset =
    cropPreset ?? (recommendedSpec ? presetFromSpec(recommendedSpec) : GENERAL_CROP_PRESETS[0]);

  const uploadCroppedFile = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const { asset, publicUrl } = await uploadFileToS3(file, targetFolder, file.name);
      onSelect({ id: asset.id, imageUrl: publicUrl, title: asset.title });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
      throw err;
    } finally {
      setUploading(false);
    }
  };

  const handleUploadNew = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const src = URL.createObjectURL(file);
    setCropSession((prev) => {
      if (prev?.isObjectUrl) URL.revokeObjectURL(prev.src);
      return { src, isObjectUrl: true, fileName: file.name, rawFile: file };
    });
  };

  const selectExistingAssetDirect = async (asset: ApiMediaAsset) => {
    if (!asset.imageUrl || selectingId) return;

    if (isMongoId(asset.id)) {
      onSelect({ id: asset.id, imageUrl: asset.imageUrl, title: asset.title });
      onClose();
      return;
    }

    // Register built-in image in media_assets so MongoDB records get a real ObjectId reference
    setSelectingId(asset.id);
    setError(null);
    try {
      const res = await fetch("/api/admin/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: asset.title,
          imageUrl: asset.imageUrl,
          videoUrl: null,
          s3Key: null,
          folder: asset.folder,
        }),
      });
      const json = await res.json();
      if (res.ok && json.asset?.id) {
        onSelect({
          id: String(json.asset.id),
          imageUrl: asset.imageUrl,
          title: asset.title,
        });
        onClose();
        return;
      }
      setError(json.error || "Could not register selected media asset");
    } catch {
      onSelect({ id: null, imageUrl: asset.imageUrl, title: asset.title });
      onClose();
    } finally {
      setSelectingId(null);
    }
  };

  const handlePickAsset = (asset: ApiMediaAsset) => {
    if (!asset.imageUrl || selectingId) return;
    setCropSession({
      src: asset.imageUrl,
      isObjectUrl: false,
      fileName: asset.title || "media-image.webp",
      existingAsset: asset,
    });
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={handleUploadNew}
        className="hidden"
      />
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#314170] bg-[#0b1129] shadow-2xl"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1e2949] px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold text-white">Pick from Media Library</h3>
            <p className="text-xs text-[#94a3b8]">
              {recommendedSpec
                ? formatSpecHint(recommendedSpec)
                : "Reuse any image already uploaded to AWS S3, or upload a new one."}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              {uploading ? "Uploading..." : "Upload New"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#060a1b] text-[#94a3b8] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1e2949] bg-[#060a1b]/60 px-5 py-3">
          <div className="flex flex-wrap gap-1.5">
            {FOLDER_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFolder(f.id)}
                className={cn(
                  "cursor-pointer rounded-full border px-3 py-1 text-[11px] font-medium transition",
                  folder === f.id
                    ? "border-[#22d3ee] bg-[#22d3ee]/15 text-[#22d3ee]"
                    : "border-[#1e2949] bg-[#0b1129] text-[#94a3b8] hover:text-white",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="relative min-w-[180px] flex-1 sm:max-w-[220px]">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748b]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search images..."
              className="h-8 w-full rounded-lg border border-[#1e2949] bg-[#0b1129] pl-8 pr-2.5 text-xs text-white focus:border-[#22d3ee] focus:outline-none"
            />
          </div>
        </div>

        {error && (
          <div className="mx-5 mt-3 rounded-xl border border-[#f43f5e]/40 bg-[#f43f5e]/10 px-3.5 py-2 text-xs text-[#fda4af]">
            {error}
          </div>
        )}

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-xs text-[#94a3b8]">
              <Loader2 className="h-4 w-4 animate-spin text-[#22d3ee]" />
              Loading media library...
            </div>
          ) : visible.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <ImageIcon className="h-8 w-8 text-[#314170]" />
              <p className="mt-2 text-xs font-medium text-white">No images found in this folder</p>
              <p className="mt-1 text-[11px] text-[#94a3b8]">
                Try switching to “All Media” or click “Upload New” above.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {visible.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  disabled={selectingId !== null}
                  onClick={() => handlePickAsset(asset)}
                  className="group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-[#1e2949] bg-[#060a1b] text-left transition hover:border-[#22d3ee] disabled:opacity-60"
                >
                  <div className="relative h-28 w-full overflow-hidden bg-[#080d25]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={asset.imageUrl ?? ""}
                      alt={asset.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-2">
                    <p className="truncate text-[11px] font-medium text-white group-hover:text-[#22d3ee]">
                      {asset.title}
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-[#64748b]">{asset.folder}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {cropSession && (
        <ImageCropModal
          open={Boolean(cropSession)}
          imageSrc={cropSession.src}
          fileName={cropSession.fileName}
          preset={effectivePreset}
          allowAspectSwitch={!cropPreset && !recommendedSpec}
          allowUseOriginal={Boolean(
            cropSession.existingAsset ||
              (cropSession.rawFile &&
                (cropSession.rawFile.type.toLowerCase() === "image/webp" ||
                  cropSession.rawFile.name.toLowerCase().endsWith(".webp"))),
          )}
          onClose={closeCropSession}
          onUseOriginal={async () => {
            const existing = cropSession.existingAsset;
            const rawFile = cropSession.rawFile;
            closeCropSession();
            if (existing) {
              await selectExistingAssetDirect(existing);
            } else if (rawFile) {
              await uploadCroppedFile(rawFile);
            }
          }}
          onConfirm={async (croppedFile) => {
            await uploadCroppedFile(croppedFile);
            closeCropSession();
          }}
        />
      )}
    </div>
  );
}
