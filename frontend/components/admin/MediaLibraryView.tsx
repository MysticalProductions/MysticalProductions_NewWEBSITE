"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, Film, ImageIcon, Loader2, Sparkles, Trash2, Upload, X } from "lucide-react";
import { INITIAL_MEDIA_ASSETS, type MediaAssetItem } from "./AdminState";
import { GENERAL_CROP_PRESETS, ImageCropModal } from "./ImageCropModal";
import {
  deleteMediaAsset,
  fetchMediaAssets,
  isMongoId,
  uploadFileToS3,
  type ApiMediaAsset,
  type MediaFolder,
} from "@frontend/lib/admin-api";
import { cn } from "@frontend/lib/utils";

const PAGE_CATEGORIES: { id: MediaAssetItem["category"]; label: string; folder: MediaFolder }[] = [
  { id: "home", label: "Home Page", folder: "home" },
  { id: "hse", label: "VR Safety Training", folder: "hse_training" },
  { id: "industries", label: "Industries", folder: "industries" },
  { id: "case-studies", label: "Case Studies", folder: "case_study" },
];

function folderToCategory(folder: MediaFolder): {
  category: MediaAssetItem["category"];
  categoryLabel: string;
} {
  const found = PAGE_CATEGORIES.find((c) => c.folder === folder);
  return found
    ? { category: found.id, categoryLabel: found.label }
    : { category: "home", categoryLabel: "Home Page" };
}

function mapApiAsset(a: ApiMediaAsset): MediaAssetItem {
  const { category, categoryLabel } = folderToCategory(a.folder);
  const isVideo = Boolean(a.videoUrl);
  const url = a.videoUrl || a.imageUrl || undefined;
  return {
    id: a.id,
    filename: a.title,
    kind: isVideo ? "Video" : a.title.toLowerCase().endsWith(".svg") ? "Logo" : "Image",
    category,
    categoryLabel,
    previewUrl: url,
  };
}

interface PendingUpload {
  file: File;
  filename: string;
  kind: MediaAssetItem["kind"];
  previewUrl: string;
  category: MediaAssetItem["category"];
}

export function MediaLibraryView({ onNotify }: { onNotify: (msg: string) => void }) {
  const [assets, setAssets] = useState<MediaAssetItem[]>(INITIAL_MEDIA_ASSETS);
  const [liveMode, setLiveMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [category, setCategory] = useState<string>("all");
  const [previewItem, setPreviewItem] = useState<MediaAssetItem | null>(null);
  const [pendingUpload, setPendingUpload] = useState<PendingUpload | null>(null);
  const [cropSession, setCropSession] = useState<{
    src: string;
    fileName: string;
    rawFile: File;
  } | null>(null);

  const closeCropSession = () => {
    setCropSession((prev) => {
      if (prev) URL.revokeObjectURL(prev.src);
      return null;
    });
  };
  const fileRef = useRef<HTMLInputElement>(null);
  const objectUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    let active = true;
    fetchMediaAssets()
      .then((rows) => {
        if (!active || !rows) return;
        setLiveMode(true);
        if (rows.length > 0) {
          setAssets(rows.map(mapApiAsset));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  useEffect(() => {
    if (!previewItem && !pendingUpload) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPreviewItem(null);
        setPendingUpload((cur) => {
          if (cur) URL.revokeObjectURL(cur.previewUrl);
          return null;
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewItem, pendingUpload]);

  const filterTabs = [{ id: "all", label: `All (${assets.length})` }, ...PAGE_CATEGORIES];

  const filtered =
    category === "all" ? assets : assets.filter((a) => a.category === category);

  const stagePendingUpload = (file: File) => {
    const isVideo = file.type.startsWith("video/");
    const objectUrl = URL.createObjectURL(file);
    setPendingUpload({
      file,
      filename: file.name,
      kind: isVideo ? "Video" : file.name.toLowerCase().endsWith(".svg") ? "Logo" : "Image",
      previewUrl: objectUrl,
      category: (category === "all" ? "home" : category) as MediaAssetItem["category"],
    });
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.type.startsWith("video/") || file.name.toLowerCase().endsWith(".svg")) {
      stagePendingUpload(file);
      return;
    }
    const src = URL.createObjectURL(file);
    setCropSession((prev) => {
      if (prev) URL.revokeObjectURL(prev.src);
      return { src, fileName: file.name, rawFile: file };
    });
  };

  const cancelPendingUpload = () => {
    if (pendingUpload) {
      URL.revokeObjectURL(pendingUpload.previewUrl);
      setPendingUpload(null);
    }
  };

  const confirmUpload = async () => {
    if (!pendingUpload) return;
    const catMeta =
      PAGE_CATEGORIES.find((c) => c.id === pendingUpload.category) ?? PAGE_CATEGORIES[0];

    setUploading(true);
    try {
      if (liveMode) {
        const { asset } = await uploadFileToS3(
          pendingUpload.file,
          catMeta.folder,
          pendingUpload.filename.trim() || pendingUpload.file.name,
        );
        URL.revokeObjectURL(pendingUpload.previewUrl);
        const mapped = mapApiAsset(asset);
        setAssets((prev) => [mapped, ...prev.filter((a) => isMongoId(a.id))]);
        onNotify(`Uploaded ${mapped.filename} to S3 (${catMeta.label})`);
      } else {
        objectUrlsRef.current.push(pendingUpload.previewUrl);
        const newItem: MediaAssetItem = {
          id: `ma-${Date.now()}`,
          filename: pendingUpload.filename.trim() || "untitled",
          kind: pendingUpload.kind,
          category: pendingUpload.category,
          categoryLabel: catMeta.label,
          previewUrl: pendingUpload.previewUrl,
          isObjectUrl: true,
        };
        setAssets((prev) => [newItem, ...prev]);
        onNotify(`Added ${newItem.filename} to ${catMeta.label}`);
      }
      setPendingUpload(null);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const updateItemCategory = (id: string, nextCat: MediaAssetItem["category"]) => {
    const catLabel = PAGE_CATEGORIES.find((c) => c.id === nextCat)?.label ?? "Home Page";
    setAssets((prev) =>
      prev.map((a) => (a.id === id ? { ...a, category: nextCat, categoryLabel: catLabel } : a)),
    );
    setPreviewItem((cur) =>
      cur && cur.id === id ? { ...cur, category: nextCat, categoryLabel: catLabel } : cur,
    );
    onNotify(`Moved to ${catLabel}`);
  };

  const handleDelete = async (item: MediaAssetItem) => {
    try {
      if (liveMode && isMongoId(item.id)) {
        await deleteMediaAsset(item.id);
      }
      if (item.isObjectUrl && item.previewUrl) {
        URL.revokeObjectURL(item.previewUrl);
      }
      setAssets((prev) => prev.filter((a) => a.id !== item.id));
      if (previewItem?.id === item.id) setPreviewItem(null);
      onNotify(`Deleted ${item.filename}`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to delete");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2.5 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-14 text-xs text-[#94a3b8]">
        <Loader2 className="h-4 w-4 animate-spin text-[#22d3ee]" />
        <span>Loading Media Library...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <input
        ref={fileRef}
        type="file"
        accept="image/*,video/mp4,video/webm"
        onChange={handleFilePick}
        className="hidden"
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Media</h1>
          <p className="mt-1 text-sm text-[#94a3b8]">
            Manage images, videos, and client logos stored in AWS S3.
          </p>
        </div>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="btn-primary inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white sm:w-auto sm:py-2"
        >
          <Upload className="h-3.5 w-3.5" />
          Upload File
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex max-w-full gap-2 overflow-x-auto border-b border-[#1e2949] pb-3 sm:flex-wrap sm:overflow-visible sm:pb-4">
        {filterTabs.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategory(c.id)}
            className={cn(
              "shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
              category === c.id
                ? "border-[#22d3ee] bg-[#22d3ee]/15 text-[#22d3ee]"
                : "border-[#1e2949] bg-[#0b1129] text-[#94a3b8] hover:text-white",
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Asset Grid */}
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {filtered.map((asset) => {
          const Icon =
            asset.kind === "Video" ? Film : asset.kind === "Logo" ? Sparkles : ImageIcon;
          const isPlayableVideo =
            asset.kind === "Video" &&
            asset.previewUrl &&
            (asset.isObjectUrl || asset.previewUrl.endsWith(".mp4") || asset.previewUrl.endsWith(".webm"));

          return (
            <div
              key={asset.id}
              onClick={() => setPreviewItem(asset)}
              className="group min-w-0 cursor-pointer overflow-hidden rounded-2xl border border-[#1e2949] bg-[#0b1129] p-2.5 transition hover:border-[#22d3ee]/60 sm:p-3.5"
            >
              <div className="relative flex h-32 items-center justify-center overflow-hidden rounded-xl border border-[#1e2949] bg-[#060a1b] sm:h-40">
                {isPlayableVideo ? (
                  <video
                    src={asset.previewUrl}
                    muted
                    playsInline
                    className="h-full w-full object-cover"
                  />
                ) : asset.previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={asset.previewUrl}
                    alt={asset.filename}
                    className={cn(
                      "h-full w-full transition duration-300 group-hover:scale-105",
                      asset.kind === "Logo" ? "object-contain p-6" : "object-cover",
                    )}
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <Icon className="h-6 w-6 text-[#22d3ee]" />
                    <span className="text-[11px] font-medium text-[#94a3b8]">{asset.kind}</span>
                  </div>
                )}

                <span className="absolute left-2.5 top-2.5 rounded-full bg-[#060a1b]/85 px-2.5 py-0.5 text-[10px] font-semibold text-[#cbd5e1] backdrop-blur">
                  {asset.kind}
                </span>

                <div className="absolute inset-0 flex items-center justify-center bg-[#060a1b]/45 opacity-0 transition group-hover:opacity-100">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1129]/95 px-3 py-1.5 text-xs font-medium text-white shadow-lg">
                    <Eye className="h-3.5 w-3.5 text-[#22d3ee]" />
                    Preview
                  </span>
                </div>
              </div>

              <p className="mt-2.5 truncate text-xs font-medium text-white sm:mt-3 sm:text-sm">
                {asset.filename}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-[#64748b] sm:mt-1 sm:text-xs">
                {asset.categoryLabel}
              </p>
            </div>
          );
        })}
      </div>

      {/* Upload Destination Modal */}
      {pendingUpload && (
        <div
          onClick={uploading ? undefined : cancelPendingUpload}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#314170] bg-[#0b1129] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#1e2949] px-5 py-3.5">
              <p className="text-sm font-semibold text-white">Add to Media Library</p>
              <button
                type="button"
                disabled={uploading}
                aria-label="Cancel upload"
                onClick={cancelPendingUpload}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#060a1b] text-[#cbd5e1] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="flex h-44 items-center justify-center overflow-hidden rounded-xl border border-[#1e2949] bg-[#060a1b]">
                {pendingUpload.kind === "Video" ? (
                  <video
                    src={pendingUpload.previewUrl}
                    controls
                    className="h-full w-full object-contain"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={pendingUpload.previewUrl}
                    alt={pendingUpload.filename}
                    className="h-full w-full object-contain"
                  />
                )}
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-[#94a3b8]">File Name</span>
                <input
                  type="text"
                  value={pendingUpload.filename}
                  onChange={(e) =>
                    setPendingUpload((prev) =>
                      prev ? { ...prev, filename: e.target.value } : null,
                    )
                  }
                  className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
                />
              </label>

              <div>
                <p className="text-xs text-[#94a3b8]">Where will this be used?</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {PAGE_CATEGORIES.map((c) => {
                    const selected = pendingUpload.category === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() =>
                          setPendingUpload((prev) => (prev ? { ...prev, category: c.id } : null))
                        }
                        className={cn(
                          "cursor-pointer rounded-xl border px-3 py-2 text-xs font-medium transition",
                          selected
                            ? "border-[#22d3ee] bg-[#22d3ee]/15 text-[#22d3ee]"
                            : "border-[#1e2949] bg-[#060a1b] text-[#cbd5e1] hover:border-[#314170]",
                        )}
                      >
                        {c.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={cancelPendingUpload}
                  className="cursor-pointer rounded-xl border border-[#1e2949] bg-[#060a1b] px-4 py-2 text-xs font-medium text-[#cbd5e1] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={confirmUpload}
                  className="btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Uploading to S3...
                    </>
                  ) : (
                    "Save Media"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full Preview Lightbox */}
      {previewItem && (
        <div
          onClick={() => setPreviewItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#314170] bg-[#0b1129] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#1e2949] px-4 py-3 sm:px-5 sm:py-3.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">{previewItem.filename}</p>
                <p className="text-xs text-[#94a3b8]">
                  {previewItem.categoryLabel} · {previewItem.kind}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDelete(previewItem)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#f43f5e]/40 bg-[#f43f5e]/10 px-3 py-1.5 text-xs font-medium text-[#fda4af] transition hover:bg-[#f43f5e]/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
                <button
                  type="button"
                  aria-label="Close preview"
                  onClick={() => setPreviewItem(null)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#060a1b] text-[#cbd5e1] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex max-h-[65vh] items-center justify-center bg-[#060a1b] p-4">
              {previewItem.kind === "Video" &&
              previewItem.previewUrl &&
              (previewItem.isObjectUrl ||
                previewItem.previewUrl.endsWith(".mp4") ||
                previewItem.previewUrl.endsWith(".webm")) ? (
                <video
                  src={previewItem.previewUrl}
                  controls
                  autoPlay
                  className="max-h-[58vh] w-full rounded-xl"
                />
              ) : previewItem.previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewItem.previewUrl}
                  alt={previewItem.filename}
                  className="max-h-[58vh] w-auto rounded-xl object-contain"
                />
              ) : (
                <p className="py-12 text-xs text-[#94a3b8]">No preview available</p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1e2949] px-5 py-3">
              <span className="text-xs text-[#94a3b8]">Used on:</span>
              <div className="flex flex-wrap gap-1.5">
                {PAGE_CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => updateItemCategory(previewItem.id, c.id)}
                    className={cn(
                      "cursor-pointer rounded-full border px-3 py-1 text-[11px] font-medium transition",
                      previewItem.category === c.id
                        ? "border-[#22d3ee] bg-[#22d3ee]/15 text-[#22d3ee]"
                        : "border-[#1e2949] bg-[#060a1b] text-[#94a3b8] hover:text-white",
                    )}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {cropSession && (
        <ImageCropModal
          open={Boolean(cropSession)}
          imageSrc={cropSession.src}
          fileName={cropSession.fileName}
          preset={GENERAL_CROP_PRESETS[0]}
          allowAspectSwitch
          allowUseOriginal={
            cropSession.rawFile.type.toLowerCase() === "image/webp" ||
            cropSession.rawFile.name.toLowerCase().endsWith(".webp")
          }
          confirmLabel="Crop & Continue"
          onClose={closeCropSession}
          onUseOriginal={() => {
            const raw = cropSession.rawFile;
            closeCropSession();
            stagePendingUpload(raw);
          }}
          onConfirm={(croppedFile) => {
            closeCropSession();
            stagePendingUpload(croppedFile);
          }}
        />
      )}
    </div>
  );
}
