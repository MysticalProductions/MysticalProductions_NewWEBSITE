"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Crop, ImageIcon, Plus, Save, Trash2, Upload } from "lucide-react";
import {
  DEFAULT_ABOUT_PAGE_DATA,
  type AboutPageData,
} from "@backend/db/about-defaults";
import { uploadFileToS3 } from "@frontend/lib/admin-api";
import type { AdminRoleView, ChangeRequestItem } from "./AdminState";
import { AboutImageCropModal, type CropPreset } from "./AboutImageCropModal";
import { MediaPickerModal } from "./MediaPickerModal";

type AboutTab = "story" | "journey" | "founders" | "mentors" | "credentials" | "contact";
type AboutImageTarget = { type: "story" | "journey" | "founder" | "mentor"; id?: string };

const ABOUT_CROP_PRESETS: Record<AboutImageTarget["type"], CropPreset> = {
  story: {
    label: "Hero Background",
    aspect: 16 / 9,
    outputWidth: 1600,
    outputHeight: 900,
  },
  journey: {
    label: "Our Journey",
    aspect: 16 / 10,
    outputWidth: 1280,
    outputHeight: 800,
  },
  founder: {
    label: "Founder Card",
    aspect: 248 / 208,
    outputWidth: 744,
    outputHeight: 624,
    defaultAlignTop: true,
  },
  mentor: {
    label: "Mentor Card",
    aspect: 290 / 208,
    outputWidth: 870,
    outputHeight: 624,
    defaultAlignTop: true,
  },
};

export function AboutCmsView({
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
  const [data, setData] = useState<AboutPageData>(DEFAULT_ABOUT_PAGE_DATA);
  const initialDataRef = useRef<AboutPageData>(DEFAULT_ABOUT_PAGE_DATA);
  const [tab, setTab] = useState<AboutTab>("story");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [pickerTarget, setPickerTarget] = useState<AboutImageTarget | null>(null);
  const [cropSession, setCropSession] = useState<{
    src: string;
    isObjectUrl: boolean;
    fileName: string;
    target: AboutImageTarget;
    originalUrl?: string;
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

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/about", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        if (json?.data?.data) {
          setData(json.data.data);
          initialDataRef.current = json.data.data;
        }
      }
    } catch {
      onNotify("Failed to load About Page settings");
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
      const res = await fetch("/api/admin/about", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || "Failed to save");

      initialDataRef.current = data;
      if (json?.data?.mode === "queued") {
        onSubmitDraft({
          section: "About & Contact",
          action: "Edit",
          title: tab === "contact" ? "Contact & Office Updates" : "About & Contact Page Updates",
          summary: `Submitted edits from ${tabs.find((t) => t.id === tab)?.label ?? "About & Contact"}`,
        });
      } else {
        onNotify("About & Contact page updated live");
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to save About Page");
    } finally {
      setSaving(false);
    }
  };

  const openCropForFile = (file: File, target: AboutImageTarget) => {
    const objectUrl = URL.createObjectURL(file);
    setCropSession((prev) => {
      if (prev?.isObjectUrl) URL.revokeObjectURL(prev.src);
      return {
        src: objectUrl,
        isObjectUrl: true,
        fileName: file.name,
        target,
      };
    });
  };

  const openCropForUrl = (
    url: string,
    fileName: string,
    target: AboutImageTarget,
    allowOriginal = false,
  ) => {
    setCropSession((prev) => {
      if (prev?.isObjectUrl) URL.revokeObjectURL(prev.src);
      return {
        src: url,
        isObjectUrl: false,
        fileName,
        target,
        originalUrl: allowOriginal ? url : undefined,
      };
    });
  };

  const handleUpload = async (file: File, target: AboutImageTarget) => {
    const key = `${target.type}-${target.id ?? "main"}`;
    setUploadingKey(key);
    try {
      const { publicUrl } = await uploadFileToS3(file, "about", file.name);
      applyImageUrl(publicUrl, target);
      onNotify("Cropped image uploaded");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Image upload failed");
      throw err;
    } finally {
      setUploadingKey(null);
    }
  };

  const applyImageUrl = (
    url: string,
    target: { type: "story" | "journey" | "founder" | "mentor"; id?: string },
  ) => {
    if (target.type === "story") {
      setData((prev) => ({ ...prev, story: { ...prev.story, heroImageUrl: url } }));
    } else if (target.type === "journey") {
      setData((prev) => ({ ...prev, journey: { ...prev.journey, imageUrl: url } }));
    } else if (target.type === "founder" && target.id) {
      setData((prev) => ({
        ...prev,
        leadership: {
          ...prev.leadership,
          founders: prev.leadership.founders.map((f) =>
            f.id === target.id ? { ...f, imageUrl: url } : f,
          ),
        },
      }));
    } else if (target.type === "mentor" && target.id) {
      setData((prev) => ({
        ...prev,
        mentors: {
          ...prev.mentors,
          items: prev.mentors.items.map((m) =>
            m.id === target.id ? { ...m, imageUrl: url } : m,
          ),
        },
      }));
    }
  };

  const tabs: { id: AboutTab; label: string }[] = [
    { id: "story", label: "1. Hero & Stats" },
    { id: "journey", label: "2. Journey & Why Us" },
    { id: "founders", label: "3. Founders (3)" },
    { id: "mentors", label: "4. Mentors" },
    { id: "credentials", label: "5. Credentials" },
    { id: "contact", label: "6. Contact & Office" },
  ];

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-10 text-center text-xs text-[#94a3b8]">
        Loading About Page CMS...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">About &amp; Contact Page</h1>
          <p className="mt-1 text-xs text-[#94a3b8]">
            Customize every section of /about and /contact-us — Story, 3 Founders, Mentors,
            Credentials, Contact Form &amp; Office Location.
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
        {tabs.map((t) => (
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

      {/* TAB 1: STORY */}
      {tab === "story" && (
        <div className="space-y-4 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-6">
          <h2 className="text-sm font-semibold text-white">Company Story Hero</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs text-[#94a3b8]">Eyebrow</span>
              <input
                type="text"
                value={data.story.eyebrow}
                onChange={(e) =>
                  setData((p) => ({ ...p, story: { ...p.story, eyebrow: e.target.value } }))
                }
                className="rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs text-[#94a3b8]">Headline</span>
              <input
                type="text"
                value={data.story.headline}
                onChange={(e) =>
                  setData((p) => ({ ...p, story: { ...p.story, headline: e.target.value } }))
                }
                className="rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs text-[#94a3b8]">Story Description</span>
            <textarea
              rows={3}
              value={data.story.description}
              onChange={(e) =>
                setData((p) => ({ ...p, story: { ...p.story, description: e.target.value } }))
              }
              className="rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2.5 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
            />
          </label>
          <div className="space-y-2.5 pt-1">
            <p className="text-xs text-[#94a3b8]">Hero Background Image</p>
            <p className="text-[11px] text-[#22d3ee]">
              Recommended: 1600 × 900 px (16:9 landscape · WebP)
            </p>
            <div className="relative aspect-[16/9] w-full max-w-md overflow-hidden rounded-xl border border-[#2b3656] bg-[#060a1b]">
              {data.story.heroImageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={data.story.heroImageUrl}
                  alt="About Hero Preview"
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
                {uploadingKey === "story-main" ? "Uploading..." : "Upload & Crop"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) openCropForFile(file, { type: "story" });
                  }}
                />
              </label>
              <button
                type="button"
                onClick={() => setPickerTarget({ type: "story" })}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#22d3ee]/40 bg-[#22d3ee]/10 px-3.5 py-2 text-xs font-medium text-[#22d3ee] hover:bg-[#22d3ee]/20"
              >
                <ImageIcon className="h-3.5 w-3.5" /> Media Library
              </button>
              {data.story.heroImageUrl && (
                <button
                  type="button"
                  onClick={() =>
                    openCropForUrl(data.story.heroImageUrl, "about-hero.webp", { type: "story" })
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#a855f7]/40 bg-[#a855f7]/10 px-3.5 py-2 text-xs font-medium text-[#d8b4fe] hover:border-[#a855f7]"
                >
                  <Crop className="h-3.5 w-3.5" /> Adjust Area
                </button>
              )}
            </div>
          </div>

          {/* 4-Stat Glass Bar */}
          <div className="border-t border-[#1e2949] pt-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#22d3ee]">
              Hero Stat Bar (4 Items)
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {data.stats.slice(0, 4).map((st, idx) => (
                <div key={st.id} className="space-y-2 rounded-xl border border-[#2b3656] bg-[#060a1b] p-3">
                  <p className="text-[10px] font-semibold text-[#94a3b8]">Stat {idx + 1}</p>
                  <input
                    type="text"
                    value={st.value}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        stats: p.stats.map((s) =>
                          s.id === st.id ? { ...s, value: e.target.value } : s,
                        ),
                      }))
                    }
                    placeholder="Value (e.g. 6+ Years)"
                    className="w-full rounded-lg border border-[#2b3656] bg-[#0b1129] px-2.5 py-1.5 text-xs font-semibold text-white"
                  />
                  <input
                    type="text"
                    value={st.label}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        stats: p.stats.map((s) =>
                          s.id === st.id ? { ...s, label: e.target.value } : s,
                        ),
                      }))
                    }
                    placeholder="Label"
                    className="w-full rounded-lg border border-[#2b3656] bg-[#0b1129] px-2.5 py-1.5 text-[11px] text-[#cbd5e1]"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: JOURNEY & WHY US */}
      {tab === "journey" && (
        <div className="space-y-5">
          <div className="space-y-4 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-6">
            <h2 className="text-sm font-semibold text-white">Our Journey (Vision, Mission &amp; Values)</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={data.journey.eyebrow}
                onChange={(e) =>
                  setData((p) => ({ ...p, journey: { ...p.journey, eyebrow: e.target.value } }))
                }
                placeholder="Eyebrow"
                className="rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-sm text-white"
              />
              <input
                type="text"
                value={data.journey.headline}
                onChange={(e) =>
                  setData((p) => ({ ...p, journey: { ...p.journey, headline: e.target.value } }))
                }
                placeholder="Headline"
                className="rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-sm text-white"
              />
            </div>
            <textarea
              rows={2}
              value={data.journey.description}
              onChange={(e) =>
                setData((p) => ({ ...p, journey: { ...p.journey, description: e.target.value } }))
              }
              placeholder="Journey description"
              className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-xs text-white"
            />
            <div className="grid gap-3 sm:grid-cols-3">
              <textarea
                rows={2}
                value={data.journey.vision}
                onChange={(e) =>
                  setData((p) => ({ ...p, journey: { ...p.journey, vision: e.target.value } }))
                }
                placeholder="Our Vision"
                className="rounded-xl border border-[#2b3656] bg-[#060a1b] px-3 py-2 text-xs text-white"
              />
              <textarea
                rows={2}
                value={data.journey.mission}
                onChange={(e) =>
                  setData((p) => ({ ...p, journey: { ...p.journey, mission: e.target.value } }))
                }
                placeholder="Our Mission"
                className="rounded-xl border border-[#2b3656] bg-[#060a1b] px-3 py-2 text-xs text-white"
              />
              <textarea
                rows={2}
                value={data.journey.values}
                onChange={(e) =>
                  setData((p) => ({ ...p, journey: { ...p.journey, values: e.target.value } }))
                }
                placeholder="Our Values"
                className="rounded-xl border border-[#2b3656] bg-[#060a1b] px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="space-y-2.5 pt-1">
              <p className="text-xs text-[#94a3b8]">Journey Section Image (WebP)</p>
              <div className="relative aspect-[16/10] w-full max-w-md overflow-hidden rounded-xl border border-[#2b3656] bg-[#060a1b]">
                {data.journey.imageUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={data.journey.imageUrl}
                    alt="Journey Preview"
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
                  {uploadingKey === "journey-main" ? "Uploading..." : "Upload & Crop"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (file) openCropForFile(file, { type: "journey" });
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setPickerTarget({ type: "journey" })}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#22d3ee]/40 bg-[#22d3ee]/10 px-3.5 py-2 text-xs font-medium text-[#22d3ee]"
                >
                  <ImageIcon className="h-3.5 w-3.5" /> Media Library
                </button>
                {data.journey.imageUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      openCropForUrl(data.journey.imageUrl, "about-journey.webp", {
                        type: "journey",
                      })
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#a855f7]/40 bg-[#a855f7]/10 px-3.5 py-2 text-xs font-medium text-[#d8b4fe] hover:border-[#a855f7]"
                  >
                    <Crop className="h-3.5 w-3.5" /> Adjust Area
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-6">
            <h2 className="text-sm font-semibold text-white">Why Work With Us (4 Cards)</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={data.whyUs.eyebrow}
                onChange={(e) =>
                  setData((p) => ({ ...p, whyUs: { ...p.whyUs, eyebrow: e.target.value } }))
                }
                className="rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-sm text-white"
              />
              <input
                type="text"
                value={data.whyUs.headline}
                onChange={(e) =>
                  setData((p) => ({ ...p, whyUs: { ...p.whyUs, headline: e.target.value } }))
                }
                className="rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-sm text-white"
              />
            </div>
            <textarea
              rows={2}
              value={data.whyUs.description}
              onChange={(e) =>
                setData((p) => ({ ...p, whyUs: { ...p.whyUs, description: e.target.value } }))
              }
              className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-xs text-white"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              {data.whyUs.cards.map((c, idx) => (
                <div key={c.id} className="space-y-2 rounded-xl border border-[#2b3656] bg-[#060a1b] p-3.5">
                  <p className="text-[10px] font-semibold text-[#22d3ee]">Card {idx + 1}</p>
                  <input
                    type="text"
                    value={c.title}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        whyUs: {
                          ...p.whyUs,
                          cards: p.whyUs.cards.map((item) =>
                            item.id === c.id ? { ...item, title: e.target.value } : item,
                          ),
                        },
                      }))
                    }
                    className="w-full rounded-lg border border-[#2b3656] bg-[#0b1129] px-3 py-1.5 text-xs font-semibold text-white"
                  />
                  <textarea
                    rows={2}
                    value={c.description}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        whyUs: {
                          ...p.whyUs,
                          cards: p.whyUs.cards.map((item) =>
                            item.id === c.id ? { ...item, description: e.target.value } : item,
                          ),
                        },
                      }))
                    }
                    className="w-full rounded-lg border border-[#2b3656] bg-[#0b1129] px-3 py-1.5 text-xs text-[#cbd5e1]"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FOUNDERS (3) */}
      {tab === "founders" && (
        <div className="space-y-5">
          <div className="space-y-3 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-6">
            <h2 className="text-sm font-semibold text-white">Leadership Section Copy</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={data.leadership.eyebrow}
                onChange={(e) =>
                  setData((p) => ({
                    ...p,
                    leadership: { ...p.leadership, eyebrow: e.target.value },
                  }))
                }
                placeholder="Eyebrow"
                className="rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-sm text-white"
              />
              <input
                type="text"
                value={data.leadership.headline}
                onChange={(e) =>
                  setData((p) => ({
                    ...p,
                    leadership: { ...p.leadership, headline: e.target.value },
                  }))
                }
                placeholder="Headline"
                className="rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-sm text-white"
              />
            </div>
            <textarea
              rows={2}
              value={data.leadership.description}
              onChange={(e) =>
                setData((p) => ({
                  ...p,
                  leadership: { ...p.leadership, description: e.target.value },
                }))
              }
              className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-sm text-white"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {data.leadership.founders.slice(0, 3).map((f, idx) => (
              <div
                key={f.id}
                className="space-y-3 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5"
              >
                <p className="text-xs font-semibold text-[#22d3ee]">Founder {idx + 1}</p>
                <input
                  type="text"
                  value={f.name}
                  onChange={(e) =>
                    setData((p) => ({
                      ...p,
                      leadership: {
                        ...p.leadership,
                        founders: p.leadership.founders.map((item) =>
                          item.id === f.id ? { ...item, name: e.target.value } : item,
                        ),
                      },
                    }))
                  }
                  placeholder="Full Name"
                  className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3 py-2 text-sm text-white"
                />
                <input
                  type="text"
                  value={f.role}
                  onChange={(e) =>
                    setData((p) => ({
                      ...p,
                      leadership: {
                        ...p.leadership,
                        founders: p.leadership.founders.map((item) =>
                          item.id === f.id ? { ...item, role: e.target.value } : item,
                        ),
                      },
                    }))
                  }
                  placeholder="Role (e.g. Founder / CEO)"
                  className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3 py-2 text-xs text-white"
                />
                <textarea
                  rows={2}
                  value={f.description}
                  onChange={(e) =>
                    setData((p) => ({
                      ...p,
                      leadership: {
                        ...p.leadership,
                        founders: p.leadership.founders.map((item) =>
                          item.id === f.id ? { ...item, description: e.target.value } : item,
                        ),
                      },
                    }))
                  }
                  placeholder="Short description"
                  className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3 py-2 text-xs text-white"
                />
                <input
                  type="url"
                  value={f.linkedinUrl ?? ""}
                  onChange={(e) =>
                    setData((p) => ({
                      ...p,
                      leadership: {
                        ...p.leadership,
                        founders: p.leadership.founders.map((item) =>
                          item.id === f.id ? { ...item, linkedinUrl: e.target.value } : item,
                        ),
                      },
                    }))
                  }
                  placeholder="LinkedIn URL (https://linkedin.com/in/...)"
                  className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3 py-2 text-xs text-[#22d3ee]"
                />
                <div className="space-y-2 pt-1">
                  <div className="relative aspect-[248/208] w-full overflow-hidden rounded-xl border border-[#2b3656] bg-[#060a1b]">
                    {f.imageUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={f.imageUrl}
                        alt={f.name}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[11px] text-[#64748b]">
                        No photo uploaded
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#2b3656] bg-[#0f162e] px-3 py-1.5 text-[11px] text-white hover:border-[#22d3ee]">
                      <Upload className="h-3 w-3" />
                      {uploadingKey === `founder-${f.id}` ? "Uploading..." : "Upload & Crop"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = "";
                          if (file) openCropForFile(file, { type: "founder", id: f.id });
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setPickerTarget({ type: "founder", id: f.id })}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#22d3ee]/40 bg-[#22d3ee]/10 px-2.5 py-1.5 text-[11px] text-[#22d3ee]"
                    >
                      <ImageIcon className="h-3 w-3" /> Library
                    </button>
                    {f.imageUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          openCropForUrl(f.imageUrl, `${f.name || "founder"}.webp`, {
                            type: "founder",
                            id: f.id,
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

      {/* TAB 3: MENTORS */}
      {tab === "mentors" && (
        <div className="space-y-5">
          <div className="space-y-3 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Mentorship Section Copy</h2>
              <button
                type="button"
                onClick={() =>
                  setData((p) => ({
                    ...p,
                    mentors: {
                      ...p.mentors,
                      items: [
                        ...p.mentors.items,
                        {
                          id: `mentor-${Date.now()}`,
                          name: "New Mentor",
                          role: "Advisor / Role",
                          description: "Short mentorship bio",
                          imageUrl: "",
                        },
                      ],
                    },
                  }))
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#22d3ee]/40 bg-[#22d3ee]/10 px-3 py-1.5 text-xs font-medium text-[#22d3ee]"
              >
                <Plus className="h-3.5 w-3.5" /> Add Mentor
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={data.mentors.eyebrow}
                onChange={(e) =>
                  setData((p) => ({ ...p, mentors: { ...p.mentors, eyebrow: e.target.value } }))
                }
                className="rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-sm text-white"
              />
              <input
                type="text"
                value={data.mentors.headline}
                onChange={(e) =>
                  setData((p) => ({ ...p, mentors: { ...p.mentors, headline: e.target.value } }))
                }
                className="rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-sm text-white"
              />
            </div>
            <textarea
              rows={2}
              value={data.mentors.description}
              onChange={(e) =>
                setData((p) => ({ ...p, mentors: { ...p.mentors, description: e.target.value } }))
              }
              className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-sm text-white"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {data.mentors.items.map((m) => (
              <div
                key={m.id}
                className="space-y-3 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#e11d9a]">Mentor</span>
                  <button
                    type="button"
                    onClick={() =>
                      setData((p) => ({
                        ...p,
                        mentors: {
                          ...p.mentors,
                          items: p.mentors.items.filter((x) => x.id !== m.id),
                        },
                      }))
                    }
                    className="cursor-pointer text-rose-400 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <input
                  type="text"
                  value={m.name}
                  onChange={(e) =>
                    setData((p) => ({
                      ...p,
                      mentors: {
                        ...p.mentors,
                        items: p.mentors.items.map((x) =>
                          x.id === m.id ? { ...x, name: e.target.value } : x,
                        ),
                      },
                    }))
                  }
                  placeholder="Mentor Name"
                  className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3 py-2 text-sm text-white"
                />
                <input
                  type="text"
                  value={m.role}
                  onChange={(e) =>
                    setData((p) => ({
                      ...p,
                      mentors: {
                        ...p.mentors,
                        items: p.mentors.items.map((x) =>
                          x.id === m.id ? { ...x, role: e.target.value } : x,
                        ),
                      },
                    }))
                  }
                  placeholder="Role / Organization"
                  className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3 py-2 text-xs text-white"
                />
                <textarea
                  rows={2}
                  value={m.description}
                  onChange={(e) =>
                    setData((p) => ({
                      ...p,
                      mentors: {
                        ...p.mentors,
                        items: p.mentors.items.map((x) =>
                          x.id === m.id ? { ...x, description: e.target.value } : x,
                        ),
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3 py-2 text-xs text-white"
                />
                <input
                  type="url"
                  value={m.linkedinUrl ?? ""}
                  onChange={(e) =>
                    setData((p) => ({
                      ...p,
                      mentors: {
                        ...p.mentors,
                        items: p.mentors.items.map((x) =>
                          x.id === m.id ? { ...x, linkedinUrl: e.target.value } : x,
                        ),
                      },
                    }))
                  }
                  placeholder="LinkedIn URL (https://linkedin.com/in/...)"
                  className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3 py-2 text-xs text-[#22d3ee]"
                />
                <div className="space-y-2 pt-1">
                  <div className="relative aspect-[290/208] w-full overflow-hidden rounded-xl border border-[#2b3656] bg-[#060a1b]">
                    {m.imageUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={m.imageUrl}
                        alt={m.name}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[11px] text-[#64748b]">
                        No photo uploaded
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#2b3656] bg-[#0f162e] px-3 py-1.5 text-[11px] text-white hover:border-[#22d3ee]">
                      <Upload className="h-3 w-3" />
                      {uploadingKey === `mentor-${m.id}` ? "Uploading..." : "Upload & Crop"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = "";
                          if (file) openCropForFile(file, { type: "mentor", id: m.id });
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setPickerTarget({ type: "mentor", id: m.id })}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#22d3ee]/40 bg-[#22d3ee]/10 px-2.5 py-1.5 text-[11px] text-[#22d3ee]"
                    >
                      <ImageIcon className="h-3 w-3" /> Library
                    </button>
                    {m.imageUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          openCropForUrl(m.imageUrl, `${m.name || "mentor"}.webp`, {
                            type: "mentor",
                            id: m.id,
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

      {/* TAB 4: CREDENTIALS */}
      {tab === "credentials" && (
        <div className="space-y-5">
          <div className="space-y-3 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-6">
            <h2 className="text-sm font-semibold text-white">Credentials &amp; Work Copy</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={data.credentials.eyebrow}
                onChange={(e) =>
                  setData((p) => ({
                    ...p,
                    credentials: { ...p.credentials, eyebrow: e.target.value },
                  }))
                }
                className="rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-sm text-white"
              />
              <input
                type="text"
                value={data.credentials.headline}
                onChange={(e) =>
                  setData((p) => ({
                    ...p,
                    credentials: { ...p.credentials, headline: e.target.value },
                  }))
                }
                className="rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-sm text-white"
              />
            </div>
            <textarea
              rows={2}
              value={data.credentials.description}
              onChange={(e) =>
                setData((p) => ({
                  ...p,
                  credentials: { ...p.credentials, description: e.target.value },
                }))
              }
              className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-sm text-white"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {data.credentials.cards.map((card, idx) => (
              <div
                key={card.id}
                className="space-y-2.5 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5"
              >
                <p className="text-xs font-semibold text-[#22d3ee]">Card {idx + 1}</p>
                <input
                  type="text"
                  value={card.title}
                  onChange={(e) =>
                    setData((p) => ({
                      ...p,
                      credentials: {
                        ...p.credentials,
                        cards: p.credentials.cards.map((c) =>
                          c.id === card.id ? { ...c, title: e.target.value } : c,
                        ),
                      },
                    }))
                  }
                  placeholder="Card Title"
                  className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3 py-2 text-sm text-white"
                />
                <input
                  type="text"
                  value={card.description}
                  onChange={(e) =>
                    setData((p) => ({
                      ...p,
                      credentials: {
                        ...p.credentials,
                        cards: p.credentials.cards.map((c) =>
                          c.id === card.id ? { ...c, description: e.target.value } : c,
                        ),
                      },
                    }))
                  }
                  placeholder="Supporting text"
                  className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={card.href}
                  onChange={(e) =>
                    setData((p) => ({
                      ...p,
                      credentials: {
                        ...p.credentials,
                        cards: p.credentials.cards.map((c) =>
                          c.id === card.id ? { ...c, href: e.target.value } : c,
                        ),
                      },
                    }))
                  }
                  placeholder="Link (e.g. /case-studies or #mentors)"
                  className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3 py-2 text-xs text-[#22d3ee]"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: CONTACT & OFFICE */}
      {tab === "contact" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-3 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-6">
            <h2 className="text-sm font-semibold text-white">Contact Section Copy</h2>
            <input
              type="text"
              value={data.contact.eyebrow}
              onChange={(e) =>
                setData((p) => ({ ...p, contact: { ...p.contact, eyebrow: e.target.value } }))
              }
              placeholder="Eyebrow"
              className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-sm text-white"
            />
            <input
              type="text"
              value={data.contact.headline}
              onChange={(e) =>
                setData((p) => ({ ...p, contact: { ...p.contact, headline: e.target.value } }))
              }
              placeholder="Headline"
              className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-sm text-white"
            />
            <textarea
              rows={2}
              value={data.contact.description}
              onChange={(e) =>
                setData((p) => ({ ...p, contact: { ...p.contact, description: e.target.value } }))
              }
              placeholder="Subtitle"
              className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={data.contact.submitLabel}
              onChange={(e) =>
                setData((p) => ({ ...p, contact: { ...p.contact, submitLabel: e.target.value } }))
              }
              placeholder="Submit Button Label"
              className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-xs text-white"
            />
            <textarea
              rows={2}
              value={data.contact.privacyNotice}
              onChange={(e) =>
                setData((p) => ({
                  ...p,
                  contact: { ...p.contact, privacyNotice: e.target.value },
                }))
              }
              placeholder="Privacy Notice"
              className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-xs text-white"
            />
          </div>

          <div className="space-y-3 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-6">
            <h2 className="text-sm font-semibold text-white">Office &amp; Location Details</h2>
            <input
              type="text"
              value={data.office.heading}
              onChange={(e) =>
                setData((p) => ({ ...p, office: { ...p.office, heading: e.target.value } }))
              }
              placeholder="Heading (e.g. Find Us Here.)"
              className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-sm text-white"
            />
            <input
              type="text"
              value={data.office.location}
              onChange={(e) =>
                setData((p) => ({ ...p, office: { ...p.office, location: e.target.value } }))
              }
              placeholder="City / State"
              className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-xs text-white"
            />
            <textarea
              rows={2}
              value={data.office.address}
              onChange={(e) =>
                setData((p) => ({ ...p, office: { ...p.office, address: e.target.value } }))
              }
              placeholder="Verified Office Address"
              className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={data.office.phone}
              onChange={(e) =>
                setData((p) => ({ ...p, office: { ...p.office, phone: e.target.value } }))
              }
              placeholder="Contact Number"
              className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-xs text-white"
            />
            <input
              type="email"
              value={data.office.email}
              onChange={(e) =>
                setData((p) => ({ ...p, office: { ...p.office, email: e.target.value } }))
              }
              placeholder="Business Email"
              className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-xs text-white"
            />
            <input
              type="url"
              value={data.office.mapsUrl}
              onChange={(e) =>
                setData((p) => ({ ...p, office: { ...p.office, mapsUrl: e.target.value } }))
              }
              placeholder="Google Maps Link"
              className="w-full rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-xs text-[#22d3ee]"
            />
          </div>
        </div>
      )}

      {pickerTarget && (
        <MediaPickerModal
          open={Boolean(pickerTarget)}
          onClose={() => setPickerTarget(null)}
          defaultFolder="about"
          cropPreset={ABOUT_CROP_PRESETS[pickerTarget.type]}
          onSelect={(asset) => {
            applyImageUrl(asset.imageUrl, pickerTarget);
            setPickerTarget(null);
            onNotify("Image selected from Media Library");
          }}
        />
      )}

      {cropSession && (
        <AboutImageCropModal
          open={Boolean(cropSession)}
          imageSrc={cropSession.src}
          fileName={cropSession.fileName}
          preset={ABOUT_CROP_PRESETS[cropSession.target.type]}
          allowUseOriginal={Boolean(cropSession.originalUrl)}
          onClose={closeCropSession}
          onUseOriginal={() => {
            if (cropSession.originalUrl) {
              applyImageUrl(cropSession.originalUrl, cropSession.target);
              onNotify("Image selected from Media Library");
            }
            closeCropSession();
          }}
          onConfirm={async (croppedFile) => {
            await handleUpload(croppedFile, cropSession.target);
            closeCropSession();
          }}
        />
      )}
    </div>
  );
}
