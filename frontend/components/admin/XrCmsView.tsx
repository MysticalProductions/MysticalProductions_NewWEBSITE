"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Crop, ImageIcon, Save, Upload } from "lucide-react";
import { DEFAULT_XR_PAGE_DATA, type XrPageData } from "@backend/db/xr-defaults";
import { uploadFileToS3 } from "@frontend/lib/admin-api";
import type { AdminRoleView, ChangeRequestItem } from "./AdminState";
import { ImageCropModal, type CropPreset } from "./ImageCropModal";
import { MediaPickerModal } from "./MediaPickerModal";

type XrTab = "hero" | "capabilities" | "ecosystem";
type XrImageTarget = { type: "hero" | "capability"; id?: string };

const XR_CROP_PRESETS: Record<XrImageTarget["type"], CropPreset> = {
  hero: {
    label: "XR Hero Background",
    aspect: 16 / 7,
    outputWidth: 1600,
    outputHeight: 700,
  },
  capability: {
    label: "XR Capability Card",
    aspect: 16 / 10,
    outputWidth: 800,
    outputHeight: 500,
  },
};

export function XrCmsView({
  roleView,
  onNotify,
  onSubmitDraft,
}: {
  roleView: AdminRoleView;
  onNotify: (msg: string) => void;
  onSubmitDraft: (
    draft: Pick<ChangeRequestItem, "section" | "action" | "title" | "summary">,
  ) => void;
}) {
  const [data, setData] = useState<XrPageData>(DEFAULT_XR_PAGE_DATA);
  const initialDataRef = useRef<XrPageData>(DEFAULT_XR_PAGE_DATA);
  const [tab, setTab] = useState<XrTab>("hero");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [pickerTarget, setPickerTarget] = useState<XrImageTarget | null>(null);
  const [cropSession, setCropSession] = useState<{
    src: string;
    isObjectUrl: boolean;
    fileName: string;
    target: XrImageTarget;
  } | null>(null);

  const closeCropSession = useCallback(() => {
    setCropSession((prev) => {
      if (prev?.isObjectUrl) URL.revokeObjectURL(prev.src);
      return null;
    });
  }, []);

  useEffect(() => {
    return () => {
      if (cropSession?.isObjectUrl) URL.revokeObjectURL(cropSession.src);
    };
  }, [cropSession]);

  const openCropForFile = (file: File, target: XrImageTarget) => {
    const src = URL.createObjectURL(file);
    setCropSession((prev) => {
      if (prev?.isObjectUrl) URL.revokeObjectURL(prev.src);
      return { src, isObjectUrl: true, fileName: file.name, target };
    });
  };

  const openCropForUrl = (url: string, fileName: string, target: XrImageTarget) => {
    setCropSession((prev) => {
      if (prev?.isObjectUrl) URL.revokeObjectURL(prev.src);
      return { src: url, isObjectUrl: false, fileName, target };
    });
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/xr", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        if (json?.data?.data) {
          setData(json.data.data);
          initialDataRef.current = json.data.data;
        }
      }
    } catch {
      onNotify("Failed to load XR Technologies settings");
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async () => {
    if (JSON.stringify(data) === JSON.stringify(initialDataRef.current)) {
      onNotify("No changes to save");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/xr", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || "Failed to save");

      initialDataRef.current = data;
      if (json?.data?.mode === "queued") {
        onSubmitDraft({
          section: "XR Technologies",
          action: "Edit",
          title: "XR Technologies Page Updates",
          summary: `Submitted edits from XR Technologies (${tab})`,
        });
      } else {
        onNotify("XR Technologies page published live");
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to save XR page");
    } finally {
      setSaving(false);
    }
  };

  const applyImageUrl = (
    url: string,
    target: { type: "hero" | "capability"; id?: string },
  ) => {
    if (target.type === "hero") {
      setData((p) => ({ ...p, hero: { ...p.hero, imageUrl: url } }));
    } else if (target.type === "capability" && target.id) {
      setData((p) => ({
        ...p,
        capabilities: p.capabilities.map((c) =>
          c.id === target.id ? { ...c, imageUrl: url } : c,
        ),
      }));
    }
  };

  const handleUpload = async (file: File, target: XrImageTarget) => {
    const key = `${target.type}-${target.id ?? "main"}`;
    setUploadingKey(key);
    try {
      const { publicUrl } = await uploadFileToS3(file, "xr_tech", file.name);
      applyImageUrl(publicUrl, target);
      onNotify("Cropped image uploaded");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Image upload failed");
      throw err;
    } finally {
      setUploadingKey(null);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-10 text-center text-xs text-[#94a3b8]">
        Loading XR Technologies CMS...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">XR Technologies Page</h1>
          <p className="mt-1 text-xs text-[#94a3b8]">
            Customize Hero, all 6 XR Capability cards (images, copy, highlights), and Platform
            Ecosystem pillars on /xr-technology.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#ff35bf] to-[#562aff] px-5 py-2.5 text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
        >
          <Save className="h-3.5 w-3.5" />
          {saving
            ? roleView === "editor"
              ? "Submitting..."
              : "Publishing..."
            : roleView === "editor"
              ? "Submit Draft"
              : "Save & Publish"}
        </button>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "hero", label: "1. Hero Section" },
            { id: "capabilities", label: "2. 6 XR Capability Cards" },
            { id: "ecosystem", label: "3. Platform & Ecosystem" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-medium transition ${
              tab === t.id
                ? "border-[#22d3ee] bg-[#22d3ee]/15 text-[#22d3ee]"
                : "border-[#2b3656] bg-[#0b1129] text-[#94a3b8] hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: HERO */}
      {tab === "hero" && (
        <div className="space-y-4 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-6">
          <h2 className="text-sm font-semibold text-white">XR Hero Section</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs text-[#94a3b8]">Eyebrow</span>
              <input
                type="text"
                value={data.hero.eyebrow}
                onChange={(e) =>
                  setData((p) => ({ ...p, hero: { ...p.hero, eyebrow: e.target.value } }))
                }
                className="rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-sm text-white"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs text-[#94a3b8]">Headline</span>
              <input
                type="text"
                value={data.hero.headline}
                onChange={(e) =>
                  setData((p) => ({ ...p, hero: { ...p.hero, headline: e.target.value } }))
                }
                className="rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-sm text-white"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs text-[#94a3b8]">Description</span>
            <textarea
              rows={3}
              value={data.hero.description}
              onChange={(e) =>
                setData((p) => ({ ...p, hero: { ...p.hero, description: e.target.value } }))
              }
              className="rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2.5 text-sm text-white"
            />
          </label>
          <div className="space-y-2.5 pt-1">
            <p className="text-xs text-[#94a3b8]">Hero Background Image</p>
            <p className="text-[11px] text-[#22d3ee]">
              Recommended: 1920 × 800 px (16:7 landscape · WebP)
            </p>
            <div className="relative aspect-[16/7] w-full max-w-lg overflow-hidden rounded-xl border border-[#2b3656] bg-[#060a1b]">
              {data.hero.imageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={data.hero.imageUrl}
                  alt="XR Hero Preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs text-[#64748b]">
                  No image selected
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#2b3656] bg-[#0f162e] px-3.5 py-2 text-xs font-medium text-white hover:border-[#22d3ee]">
                <Upload className="h-3.5 w-3.5" />
                {uploadingKey === "hero-main" ? "Uploading..." : "Upload & Crop"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) openCropForFile(file, { type: "hero" });
                  }}
                />
              </label>
              <button
                type="button"
                onClick={() => setPickerTarget({ type: "hero" })}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#22d3ee]/40 bg-[#22d3ee]/10 px-3.5 py-2 text-xs font-medium text-[#22d3ee]"
              >
                <ImageIcon className="h-3.5 w-3.5" /> Media Library
              </button>
              {data.hero.imageUrl && (
                <button
                  type="button"
                  onClick={() =>
                    openCropForUrl(data.hero.imageUrl, "xr-hero.webp", { type: "hero" })
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#a855f7]/40 bg-[#a855f7]/10 px-3.5 py-2 text-xs font-medium text-[#d8b4fe] hover:border-[#a855f7]"
                >
                  <Crop className="h-3.5 w-3.5" /> Crop
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 6 CAPABILITY CARDS */}
      {tab === "capabilities" && (
        <div className="space-y-5">
          <div className="space-y-3 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-6">
            <h2 className="text-sm font-semibold text-white">Capabilities Section Header</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={data.capabilitiesHeader.eyebrow}
                onChange={(e) =>
                  setData((p) => ({
                    ...p,
                    capabilitiesHeader: { ...p.capabilitiesHeader, eyebrow: e.target.value },
                  }))
                }
                className="rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-sm text-white"
              />
              <input
                type="text"
                value={data.capabilitiesHeader.title}
                onChange={(e) =>
                  setData((p) => ({
                    ...p,
                    capabilitiesHeader: { ...p.capabilitiesHeader, title: e.target.value },
                  }))
                }
                className="rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-sm text-white"
              />
            </div>
            <textarea
              rows={2}
              value={data.capabilitiesHeader.subtitle}
              onChange={(e) =>
                setData((p) => ({
                  ...p,
                  capabilitiesHeader: { ...p.capabilitiesHeader, subtitle: e.target.value },
                }))
              }
              className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-xs text-white"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {data.capabilities.map((card, idx) => (
              <div
                key={card.id}
                className="space-y-3 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5"
              >
                <p className="text-xs font-semibold text-[#22d3ee]">Card {idx + 1}</p>
                <input
                  type="text"
                  value={card.title}
                  onChange={(e) =>
                    setData((p) => ({
                      ...p,
                      capabilities: p.capabilities.map((c) =>
                        c.id === card.id ? { ...c, title: e.target.value } : c,
                      ),
                    }))
                  }
                  placeholder="Card Title"
                  className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3 py-2 text-sm font-semibold text-white"
                />
                <textarea
                  rows={2}
                  value={card.description}
                  onChange={(e) =>
                    setData((p) => ({
                      ...p,
                      capabilities: p.capabilities.map((c) =>
                        c.id === card.id ? { ...c, description: e.target.value } : c,
                      ),
                    }))
                  }
                  placeholder="Card Description"
                  className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3 py-2 text-xs text-white"
                />

                {/* 3 Bottom Feature Labels */}
                <div className="grid grid-cols-3 gap-2">
                  {[0, 1, 2].map((fIdx) => (
                    <input
                      key={fIdx}
                      type="text"
                      value={card.features[fIdx] ?? ""}
                      onChange={(e) =>
                        setData((p) => ({
                          ...p,
                          capabilities: p.capabilities.map((c) => {
                            if (c.id !== card.id) return c;
                            const next: [string, string, string] = [...c.features];
                            next[fIdx] = e.target.value;
                            return { ...c, features: next };
                          }),
                        }))
                      }
                      placeholder={`Feature ${fIdx + 1}`}
                      className="rounded-lg border border-[#2b3656] bg-[#060a1b] px-2.5 py-1.5 text-[11px] text-[#cbd5e1]"
                    />
                  ))}
                </div>

                <div className="space-y-2.5 pt-1">
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#2b3656] bg-[#060a1b]">
                    {card.imageUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={card.imageUrl}
                        alt={card.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-[#64748b]">
                        No image selected
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#2b3656] bg-[#0f162e] px-3 py-1.5 text-[11px] text-white hover:border-[#22d3ee]">
                      <Upload className="h-3 w-3" />
                      {uploadingKey === `capability-${card.id}` ? "Uploading..." : "Upload & Crop"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = "";
                          if (file) openCropForFile(file, { type: "capability", id: card.id });
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setPickerTarget({ type: "capability", id: card.id })}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#22d3ee]/40 bg-[#22d3ee]/10 px-2.5 py-1.5 text-[11px] text-[#22d3ee]"
                    >
                      <ImageIcon className="h-3 w-3" /> Library
                    </button>
                    {card.imageUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          openCropForUrl(card.imageUrl, `${card.title || "xr-card"}.webp`, {
                            type: "capability",
                            id: card.id,
                          })
                        }
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#a855f7]/40 bg-[#a855f7]/10 px-2.5 py-1.5 text-[11px] text-[#d8b4fe] hover:border-[#a855f7]"
                      >
                        <Crop className="h-3 w-3" /> Crop
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: ECOSYSTEM */}
      {tab === "ecosystem" && (
        <div className="space-y-4 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-6">
          <h2 className="text-sm font-semibold text-white">Platform &amp; Ecosystem Strip</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={data.ecosystemHeader.eyebrow}
              onChange={(e) =>
                setData((p) => ({
                  ...p,
                  ecosystemHeader: { ...p.ecosystemHeader, eyebrow: e.target.value },
                }))
              }
              className="rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-sm text-white"
            />
            <input
              type="text"
              value={data.ecosystemHeader.title}
              onChange={(e) =>
                setData((p) => ({
                  ...p,
                  ecosystemHeader: { ...p.ecosystemHeader, title: e.target.value },
                }))
              }
              className="rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {data.pillars.map((pillar, idx) => (
              <div
                key={pillar.id}
                className="space-y-2 rounded-xl border border-[#2b3656] bg-[#060a1b] p-4"
              >
                <p className="text-[10px] font-semibold text-[#22d3ee]">Pillar {idx + 1}</p>
                <input
                  type="text"
                  value={pillar.label}
                  onChange={(e) =>
                    setData((p) => ({
                      ...p,
                      pillars: p.pillars.map((x) =>
                        x.id === pillar.id ? { ...x, label: e.target.value } : x,
                      ),
                    }))
                  }
                  className="w-full rounded-lg border border-[#2b3656] bg-[#0b1129] px-3 py-1.5 text-xs font-semibold text-white"
                />
                <input
                  type="text"
                  value={pillar.value}
                  onChange={(e) =>
                    setData((p) => ({
                      ...p,
                      pillars: p.pillars.map((x) =>
                        x.id === pillar.id ? { ...x, value: e.target.value } : x,
                      ),
                    }))
                  }
                  className="w-full rounded-lg border border-[#2b3656] bg-[#0b1129] px-3 py-1.5 text-xs text-[#cbd5e1]"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {pickerTarget && (
        <MediaPickerModal
          open={Boolean(pickerTarget)}
          onClose={() => setPickerTarget(null)}
          defaultFolder="xr_tech"
          cropPreset={XR_CROP_PRESETS[pickerTarget.type]}
          onSelect={(asset) => {
            applyImageUrl(asset.imageUrl, pickerTarget);
            setPickerTarget(null);
            onNotify("Image selected from Media Library");
          }}
        />
      )}

      {cropSession && (
        <ImageCropModal
          open={Boolean(cropSession)}
          imageSrc={cropSession.src}
          fileName={cropSession.fileName}
          preset={XR_CROP_PRESETS[cropSession.target.type]}
          onClose={closeCropSession}
          onConfirm={async (croppedFile) => {
            await handleUpload(croppedFile, cropSession.target);
            closeCropSession();
          }}
        />
      )}
    </div>
  );
}
