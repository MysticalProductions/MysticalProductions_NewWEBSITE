"use client";

import { useRef, useState } from "react";
import { Crop, Film, FolderOpen, ImageIcon, Loader2, Upload } from "lucide-react";
import { ImageCropModal, presetFromSpec } from "./ImageCropModal";
import { MediaPickerModal } from "./MediaPickerModal";
import { IMAGE_SPECS } from "@frontend/lib/image-specs";
import { uploadFileToS3, type MediaFolder } from "@frontend/lib/admin-api";
import { cn } from "@frontend/lib/utils";

export interface EditablePageHero {
  title: string;
  subtitle: string;
  description: string;
  mediaType: "image" | "video";
  mediaUrl: string;
  mediaId?: string | null;
}

export function PageHeroEditorCard({
  heading,
  routePath,
  folder,
  hero,
  liveMode,
  onChange,
  onNotify,
  headerAction,
}: {
  heading: string;
  routePath: string;
  folder: MediaFolder;
  hero: EditablePageHero;
  liveMode: boolean;
  onChange: (next: EditablePageHero) => void;
  onNotify: (msg: string) => void;
  headerAction?: React.ReactNode;
}) {
  const [uploading, setUploading] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [cropSession, setCropSession] = useState<{
    src: string;
    isObjectUrl: boolean;
    fileName: string;
  } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const closeCropSession = () => {
    setCropSession((prev) => {
      if (prev?.isObjectUrl) URL.revokeObjectURL(prev.src);
      return null;
    });
  };

  const uploadMediaFile = async (file: File, nextMediaType: "image" | "video") => {
    if (liveMode) {
      setUploading(true);
      try {
        onNotify(`Uploading ${file.name} to S3...`);
        const { asset, publicUrl } = await uploadFileToS3(file, folder, file.name);
        onChange({
          ...hero,
          mediaType: nextMediaType,
          mediaUrl: publicUrl,
          mediaId: asset.id,
        });
        onNotify(`Uploaded hero ${nextMediaType} to S3`);
      } catch (err) {
        onNotify(err instanceof Error ? err.message : "Upload failed");
      } finally {
        setUploading(false);
      }
      return;
    }

    const url = URL.createObjectURL(file);
    onChange({ ...hero, mediaType: nextMediaType, mediaUrl: url });
    onNotify(`Updated hero ${nextMediaType}`);
  };

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const isVideo = file.type.startsWith("video/");
    if (isVideo) {
      await uploadMediaFile(file, "video");
      return;
    }

    const src = URL.createObjectURL(file);
    setCropSession((prev) => {
      if (prev?.isObjectUrl) URL.revokeObjectURL(prev.src);
      return { src, isObjectUrl: true, fileName: file.name };
    });
  };

  return (
    <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5">
      <input
        ref={fileRef}
        type="file"
        accept={hero.mediaType === "video" ? "video/*" : "image/*"}
        onChange={handleFilePick}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-white">{heading}</h2>
          <p className="mt-0.5 text-xs text-[#94a3b8]">
            Edit hero text and choose a photo or video for{" "}
            <span className="text-[#22d3ee]">{routePath}</span>.
          </p>
        </div>
        {headerAction}
      </div>

      <div className="mt-4 grid gap-5 lg:grid-cols-12">
        {/* Media Column */}
        <div className="space-y-2.5 lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[#94a3b8]">Hero Media</span>
            <div className="inline-flex rounded-lg border border-[#1e2949] bg-[#060a1b] p-0.5">
              <button
                type="button"
                onClick={() => onChange({ ...hero, mediaType: "image" })}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition",
                  hero.mediaType === "image"
                    ? "bg-[#22d3ee]/15 text-[#22d3ee]"
                    : "text-[#94a3b8] hover:text-white",
                )}
              >
                <ImageIcon className="h-3 w-3" />
                Photo
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...hero, mediaType: "video" })}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition",
                  hero.mediaType === "video"
                    ? "bg-[#e11d9a]/20 text-[#ff6bd6]"
                    : "text-[#94a3b8] hover:text-white",
                )}
              >
                <Film className="h-3 w-3" />
                Video
              </button>
            </div>
          </div>

          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-[#1e2949] bg-[#060a1b]">
            {hero.mediaType === "video" ? (
              hero.mediaUrl ? (
                <video
                  src={hero.mediaUrl}
                  muted
                  loop
                  playsInline
                  controls
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-1.5 text-xs text-[#64748b]">
                  <Film className="h-6 w-6 text-[#314170]" />
                  <span>No hero video uploaded yet</span>
                </div>
              )
            ) : hero.mediaUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={hero.mediaUrl} alt={hero.title} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-1.5 text-xs text-[#64748b]">
                <ImageIcon className="h-6 w-6 text-[#314170]" />
                <span>Uses default featured image</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#314170] bg-[#060a1b] px-3 py-1.5 text-xs font-medium text-white transition hover:border-[#22d3ee] disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#22d3ee]" />
              ) : (
                <Upload className="h-3.5 w-3.5 text-[#22d3ee]" />
              )}
              {uploading
                ? "Uploading..."
                : hero.mediaType === "video"
                  ? "Upload Video"
                  : "Upload & Crop"}
            </button>
            {hero.mediaType === "image" && (
              <>
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#1e2949] bg-[#060a1b] px-3 py-1.5 text-xs font-medium text-[#cbd5e1] transition hover:border-[#22d3ee] hover:text-white"
                >
                  <FolderOpen className="h-3.5 w-3.5 text-[#22d3ee]" />
                  Library
                </button>
                {hero.mediaUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      setCropSession({
                        src: hero.mediaUrl,
                        isObjectUrl: false,
                        fileName: "hero-image.webp",
                      })
                    }
                    className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-[#a855f7]/40 bg-[#a855f7]/10 px-2.5 py-1.5 text-xs font-medium text-[#d8b4fe] transition hover:border-[#a855f7]"
                  >
                    <Crop className="h-3.5 w-3.5" />
                    Crop
                  </button>
                )}
              </>
            )}
          </div>

          <p className="text-[10px] text-[#22d3ee]">
            {hero.mediaType === "video"
              ? "Recommended: 1280 × 720 px (16:9 · MP4 / WebM)"
              : "Recommended: 1200 × 675 px (16:9 · WebP)"}
          </p>
        </div>

        {/* Text Column */}
        <div className="space-y-3 lg:col-span-8">
          <label className="flex flex-col gap-1">
            <span className="text-xs text-[#94a3b8]">Hero Headline</span>
            <input
              type="text"
              value={hero.title}
              onChange={(e) => onChange({ ...hero, title: e.target.value })}
              className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm font-medium text-white focus:border-[#22d3ee] focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs text-[#94a3b8]">Hero Subtitle</span>
            <input
              type="text"
              value={hero.subtitle}
              onChange={(e) => onChange({ ...hero, subtitle: e.target.value })}
              className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-[#22d3ee] focus:border-[#22d3ee] focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs text-[#94a3b8]">Hero Description</span>
            <textarea
              rows={3}
              value={hero.description}
              onChange={(e) => onChange({ ...hero, description: e.target.value })}
              className="rounded-xl border border-[#1e2949] bg-[#060a1b] p-3 text-xs leading-relaxed text-[#cbd5e1] focus:border-[#22d3ee] focus:outline-none"
            />
          </label>
        </div>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        defaultFolder={folder}
        recommendedSpec={IMAGE_SPECS.industryHero}
        onSelect={(asset) => {
          onChange({
            ...hero,
            mediaType: "image",
            mediaUrl: asset.imageUrl,
            mediaId: asset.id,
          });
          onNotify(`Selected "${asset.title}" for Hero`);
        }}
      />

      {cropSession && (
        <ImageCropModal
          open={Boolean(cropSession)}
          imageSrc={cropSession.src}
          fileName={cropSession.fileName}
          preset={presetFromSpec(IMAGE_SPECS.industryHero)}
          onClose={closeCropSession}
          onConfirm={async (croppedFile) => {
            await uploadMediaFile(croppedFile, "image");
            closeCropSession();
          }}
        />
      )}
    </div>
  );
}
