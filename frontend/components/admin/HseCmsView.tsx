"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  Crop,
  Eye,
  FolderOpen,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { AdminRoleView, ChangeRequestItem } from "./AdminState";
import { ImageCropModal, presetFromSpec } from "./ImageCropModal";
import { MediaPickerModal } from "./MediaPickerModal";
import { PageHeroEditorCard, type EditablePageHero } from "./PageHeroEditorCard";
import { PagePreviewModal } from "./PagePreviewModal";
import { formatSpecHint, IMAGE_SPECS } from "@frontend/lib/image-specs";
import {
  cmsCreate,
  cmsDelete,
  cmsList,
  cmsUpdate,
  fetchMediaAssets,
  isMongoId,
  uploadFileToS3,
} from "@frontend/lib/admin-api";
import { cn } from "@frontend/lib/utils";

const CATEGORIES = [
  "LOTO & Electrical",
  "Work at Height",
  "Confined Space",
  "Fire & Chemical",
  "Lifting",
  "Arc Flash",
] as const;

const CATEGORY_IMAGES: Record<string, string> = {
  "Work at Height": "/images/hse/drill-height.png",
  "LOTO & Electrical": "/images/hse/drill-loto.png",
  "Confined Space": "/images/hse/drill-confined.png",
  "Fire & Chemical": "/images/hse/drill-fire.png",
  Lifting: "/images/industries/card-infra.png",
  "Arc Flash": "/images/industries/card-power.png",
};

interface EditableHseModule {
  id: string;
  title: string;
  category: (typeof CATEGORIES)[number];
  badgeTag: string;
  shortDesc: string;
  durationMins: number;
  trainingMode: string;
  imageId?: string | null;
  imageUrl: string;
  alreadyQueued?: boolean;
}

interface PageKpiItem {
  value: string;
  label: string;
  subtext: string;
}

const INITIAL_HSE_KPIS: PageKpiItem[] = [
  {
    value: "45+",
    label: "HSE VR Modules",
    subtext: "Work at Height, LOTO, Confined Space & Fire",
  },
  {
    value: "82%",
    label: "Faster Readiness",
    subtext: "Compared to classroom-only SOP briefings",
  },
  {
    value: "60%",
    label: "Lower Incident Risk",
    subtext: "Measured hazard response under simulated stress",
  },
  {
    value: "100%",
    label: "Audit Traceability",
    subtext: "Verified readiness scores & error logs per trainee",
  },
];

const INITIAL_HSE_HERO: EditablePageHero = {
  title: "Practice Critical Safety Decisions in VR",
  subtitle: "Reduce Incidents. Accelerate Compliance. Scale Readiness.",
  description:
    "High-fidelity virtual reality safety modules, AI-guided hazard coaching, and hardware-ready simulators engineered for high-risk Oil & Gas, Power, Manufacturing, and Infrastructure teams.",
  mediaType: "image",
  mediaUrl: "/images/hse/hero-viewport.png",
  mediaId: null,
};

function moduleFingerprint(m: EditableHseModule, sortOrder: number): string {
  return JSON.stringify({
    title: m.title,
    category: m.category,
    badgeTag: m.badgeTag,
    shortDesc: m.shortDesc,
    durationMins: m.durationMins,
    trainingMode: m.trainingMode,
    imageId: m.imageId ?? null,
    sortOrder,
  });
}

const INITIAL_MODULES: EditableHseModule[] = [
  {
    id: "m1",
    title: "Electrical & Valve LOTO",
    category: "LOTO & Electrical",
    badgeTag: "ENERGY ISOLATION",
    shortDesc: "Step-by-step switchgear isolation, lock tagging, and voltage verification.",
    durationMins: 25,
    trainingMode: "Learn / Test",
    imageUrl: "/images/hse/drill-loto.png",
  },
  {
    id: "m2",
    title: "Work at Height & Scaffold Safety",
    category: "Work at Height",
    badgeTag: "FALL ARREST",
    shortDesc: "Full-body harness inspection, 3-point contact, and wind-load hazard response.",
    durationMins: 20,
    trainingMode: "Learn / Test",
    imageUrl: "/images/hse/drill-height.png",
  },
  {
    id: "m3",
    title: "Confined Space Entry & Gas Testing",
    category: "Confined Space",
    badgeTag: "PERMIT-TO-WORK",
    shortDesc: "Atmospheric LEL/O2/H2S sweeps, ventilation purge, and attendant rescue.",
    durationMins: 30,
    trainingMode: "Multi-User",
    imageUrl: "/images/hse/drill-confined.png",
  },
  {
    id: "m4",
    title: "Industrial Fire & Chemical Spill",
    category: "Fire & Chemical",
    badgeTag: "EMERGENCY DRILL",
    shortDesc: "Extinguisher selection, PASS technique, and hazmat containment SOP.",
    durationMins: 18,
    trainingMode: "Hardware Sync",
    imageUrl: "/images/hse/drill-fire.png",
  },
  {
    id: "m5",
    title: "Crane Rigging & Heavy Lifting",
    category: "Lifting",
    badgeTag: "LOAD PATH",
    shortDesc: "Sling angle inspection, signaler communication, and exclusion zones.",
    durationMins: 22,
    trainingMode: "Learn / Test",
    imageUrl: "/images/industries/card-infra.png",
  },
  {
    id: "m6",
    title: "Substation Arc Flash Protection",
    category: "Arc Flash",
    badgeTag: "HIGH VOLTAGE",
    shortDesc: "PPE category selection, boundary distances, and energized rack-out safety.",
    durationMins: 28,
    trainingMode: "Learn / Test",
    imageUrl: "/images/industries/card-power.png",
  },
  {
    id: "m7",
    title: "Hot Work, Welding & Spark Control",
    category: "Fire & Chemical",
    badgeTag: "HOT WORK PERMIT",
    shortDesc: "Combustible clearance, fire-watch protocol, and flashback arrestor checks.",
    durationMins: 24,
    trainingMode: "Learn / Test",
    imageUrl: "/images/hse/drill-fire.png",
  },
  {
    id: "m8",
    title: "Robotic Cell & Machine Guarding",
    category: "LOTO & Electrical",
    badgeTag: "ZERO-ENERGY",
    shortDesc: "Interlock bypass prevention, pneumatic bleed-down, and safe cell entry.",
    durationMins: 26,
    trainingMode: "Multi-User",
    imageUrl: "/images/hse/drill-loto.png",
  },
  {
    id: "m9",
    title: "Tower Climbing & Suspended Rescue",
    category: "Work at Height",
    badgeTag: "RESCUE SOP",
    shortDesc: "Twin-lanyard progression, suspension trauma prevention, and lowering rescue.",
    durationMins: 32,
    trainingMode: "Hardware Sync",
    imageUrl: "/images/hse/drill-height.png",
  },
];

export function HseCmsView({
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
  const [modules, setModules] = useState<EditableHseModule[]>(INITIAL_MODULES);
  const [pageHero, setPageHero] = useState<EditablePageHero>(INITIAL_HSE_HERO);
  const [pageKpis, setPageKpis] = useState<PageKpiItem[]>(INITIAL_HSE_KPIS);
  const [kpiRecordId, setKpiRecordId] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [liveMode, setLiveMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pickerTargetId, setPickerTargetId] = useState<string | null>(null);
  const [cropSession, setCropSession] = useState<{
    src: string;
    isObjectUrl: boolean;
    fileName: string;
    target: { kind: "replace"; id: string } | { kind: "new" };
  } | null>(null);

  const closeCropSession = () => {
    setCropSession((prev) => {
      if (prev?.isObjectUrl) URL.revokeObjectURL(prev.src);
      return null;
    });
  };

  // Add Module modal state (matches exact live card format)
  const [newTitle, setNewTitle] = useState("");
  const [newBadge, setNewBadge] = useState("VR DRILL");
  const [newCategory, setNewCategory] = useState<(typeof CATEGORIES)[number]>("LOTO & Electrical");
  const [newDesc, setNewDesc] = useState("");
  const [newDuration, setNewDuration] = useState(25);
  const [newMode, setNewMode] = useState("Learn / Test");
  const [newFile, setNewFile] = useState<File | null>(null);
  const [newPreviewUrl, setNewPreviewUrl] = useState<string>(CATEGORY_IMAGES["LOTO & Electrical"]);

  const replaceImgRef = useRef<HTMLInputElement>(null);
  const replaceTargetIdRef = useRef<string | null>(null);
  const newImgRef = useRef<HTMLInputElement>(null);
  const objectUrlsRef = useRef<string[]>([]);
  const savedSnapshotsRef = useRef<Map<string, string>>(
    new Map(INITIAL_MODULES.map((m, i) => [m.id, moduleFingerprint(m, i)])),
  );
  const savedKpisFpRef = useRef<string>(
    JSON.stringify({ kpis: INITIAL_HSE_KPIS, hero: INITIAL_HSE_HERO }),
  );

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([cmsList("hse_modules"), cmsList("page_kpis"), fetchMediaAssets()]).then(
      ([dbModules, dbKpis, mediaRows]) => {
        if (!active || dbModules === null) return;
        setLiveMode(true);

        const mediaMap = new Map<string, string>();
        for (const m of mediaRows ?? []) {
          const url = m.imageUrl || m.videoUrl;
          if (url) mediaMap.set(m.id, url);
        }

        const hseKpiDoc = (dbKpis ?? []).find((r) => String(r.pageKey) === "hse");
        if (hseKpiDoc) {
          setKpiRecordId(String(hseKpiDoc.id));
          let loadedKpis = INITIAL_HSE_KPIS;
          if (Array.isArray(hseKpiDoc.kpisJson) && hseKpiDoc.kpisJson.length > 0) {
            loadedKpis = (hseKpiDoc.kpisJson as Record<string, unknown>[])
              .slice(0, 4)
              .map((k) => ({
                value: String(k.value ?? ""),
                label: String(k.label ?? ""),
                subtext: String(k.subtext ?? k.sub ?? ""),
              }));
            setPageKpis(loadedKpis);
          }
          let loadedHero = INITIAL_HSE_HERO;
          if (hseKpiDoc.heroJson && typeof hseKpiDoc.heroJson === "object") {
            const h = hseKpiDoc.heroJson as Record<string, unknown>;
            const mId = h.mediaId ? String(h.mediaId) : null;
            loadedHero = {
              title: String(h.title || INITIAL_HSE_HERO.title),
              subtitle: String(h.subtitle ?? INITIAL_HSE_HERO.subtitle),
              description: String(h.description ?? INITIAL_HSE_HERO.description),
              mediaType: h.mediaType === "video" ? "video" : "image",
              mediaUrl: (mId && mediaMap.get(mId)) || String(h.mediaUrl || INITIAL_HSE_HERO.mediaUrl),
              mediaId: mId,
            };
            setPageHero(loadedHero);
          }
          savedKpisFpRef.current = JSON.stringify({ kpis: loadedKpis, hero: loadedHero });
        }

        if (dbModules.length === 0) return;

      const sorted = [...dbModules].sort(
        (a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0),
      );
      const loaded: EditableHseModule[] = sorted.map((m) => {
        const cat = (CATEGORIES.includes(m.category as (typeof CATEGORIES)[number])
          ? m.category
          : "LOTO & Electrical") as (typeof CATEGORIES)[number];
        const imgId = m.imageId ? String(m.imageId) : null;
        return {
          id: String(m.id),
          title: String(m.title ?? ""),
          category: cat,
          badgeTag: String(m.badgeTag ?? "VR MODULE"),
          shortDesc: String(m.shortDesc ?? ""),
          durationMins: Number(m.durationMins ?? 25),
          trainingMode: String(m.trainingMode ?? "Learn / Test"),
          imageId: imgId,
          imageUrl: (imgId && mediaMap.get(imgId)) || CATEGORY_IMAGES[cat] || "/images/hse/drill-loto.png",
        };
      });
      savedSnapshotsRef.current = new Map(
        loaded.map((m, i) => [m.id, moduleFingerprint(m, i)]),
      );
      setModules(loaded);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const moveModule = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= modules.length) return;
    setModules((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const applyReplaceImgFile = async (file: File, targetId: string) => {
    if (liveMode) {
      try {
        onNotify(`Uploading ${file.name} to S3...`);
        const { asset, publicUrl } = await uploadFileToS3(file, "hse_training", file.name);
        setModules((prev) =>
          prev.map((m) =>
            m.id === targetId ? { ...m, imageUrl: publicUrl, imageId: asset.id } : m,
          ),
        );
        onNotify("Uploaded module image to S3");
      } catch (err) {
        onNotify(err instanceof Error ? err.message : "Image upload failed");
      }
      return;
    }

    const url = URL.createObjectURL(file);
    objectUrlsRef.current.push(url);
    setModules((prev) => prev.map((m) => (m.id === targetId ? { ...m, imageUrl: url } : m)));
    onNotify("Updated module image");
  };

  const handleReplaceImg = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = replaceTargetIdRef.current;
    e.target.value = "";
    if (!file || !targetId) return;
    const src = URL.createObjectURL(file);
    setCropSession((prev) => {
      if (prev?.isObjectUrl) URL.revokeObjectURL(prev.src);
      return { src, isObjectUrl: true, fileName: file.name, target: { kind: "replace", id: targetId } };
    });
  };

  const handleNewImgPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const src = URL.createObjectURL(file);
    setCropSession((prev) => {
      if (prev?.isObjectUrl) URL.revokeObjectURL(prev.src);
      return { src, isObjectUrl: true, fileName: file.name, target: { kind: "new" } };
    });
  };

  const handleAddModule = async (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    let imageId: string | null = null;
    let imageUrl = newPreviewUrl || CATEGORY_IMAGES[newCategory];

    if (liveMode && newFile) {
      try {
        onNotify("Uploading module image to S3...");
        const uploaded = await uploadFileToS3(newFile, "hse_training", newTitle.trim());
        imageId = uploaded.asset.id;
        imageUrl = uploaded.publicUrl;
      } catch (err) {
        onNotify(err instanceof Error ? err.message : "S3 upload failed");
        return;
      }
    }

    const newItem: EditableHseModule = {
      id: `m-${Date.now()}`,
      title: newTitle.trim(),
      category: newCategory,
      badgeTag: newBadge.trim().toUpperCase() || "VR DRILL",
      shortDesc: newDesc.trim() || "Interactive VR safety drill with objective SOP scoring.",
      durationMins: Math.max(5, Number(newDuration) || 25),
      trainingMode: newMode.trim() || "Learn / Test",
      imageId,
      imageUrl,
    };

    if (liveMode) {
      try {
        const res = await cmsCreate("hse_modules", {
          title: newItem.title,
          category: newItem.category,
          badgeTag: newItem.badgeTag,
          shortDesc: newItem.shortDesc,
          durationMins: newItem.durationMins,
          trainingMode: newItem.trainingMode,
          hardwareSync: newItem.trainingMode === "Hardware Sync",
          imageId,
          sortOrder: modules.length,
          isActive: true,
        });
        if (res.record?.id) newItem.id = String(res.record.id);
        if (res.mode === "queued") newItem.alreadyQueued = true;
        savedSnapshotsRef.current.set(newItem.id, moduleFingerprint(newItem, modules.length));
        setModules((prev) => [...prev, newItem]);
        if (res.mode === "queued") {
          onSubmitDraft({
            section: "VR Safety Training",
            action: "New",
            title: `Add HSE Module: ${newItem.title}`,
            summary: "Submitted new VR module for Admin review.",
          });
        } else {
          onNotify(`Added "${newItem.title}" to MongoDB`);
        }
      } catch (err) {
        onNotify(err instanceof Error ? err.message : "Failed to add module");
        return;
      }
    } else {
      setModules((prev) => [...prev, newItem]);
      onNotify(`Added "${newItem.title}"`);
    }

    setNewTitle("");
    setNewBadge("VR DRILL");
    setNewDesc("");
    setNewDuration(25);
    setNewMode("Learn / Test");
    setNewFile(null);
    setNewPreviewUrl(CATEGORY_IMAGES[newCategory]);
    setAddOpen(false);
  };

  const handleDeleteModule = async (m: EditableHseModule) => {
    try {
      if (liveMode && isMongoId(m.id)) {
        await cmsDelete("hse_modules", m.id);
      }
      setModules((prev) => prev.filter((item) => item.id !== m.id));
      onNotify(`Deleted "${m.title}"`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to delete module");
    }
  };

  const handleSaveOrderAndEdits = async () => {
    if (!liveMode) {
      if (roleView === "editor") {
        onSubmitDraft({
          section: "VR Safety Training",
          action: "Edit",
          title: "HSE Modules Order & Content",
          summary: `Updated order & details for ${modules.length} VR modules.`,
        });
      } else {
        onNotify("Saved HSE modules order & edits");
      }
      return;
    }

    setSaving(true);
    try {
      let queued = false;
      let changedCount = 0;

      // Save VR Safety Hero + KPIs only if modified
      const currentPageConfigFp = JSON.stringify({ kpis: pageKpis, hero: pageHero });
      if (currentPageConfigFp !== savedKpisFpRef.current) {
        changedCount += 1;
        const kpiPayload = {
          pageKey: "hse",
          kpisJson: pageKpis.map((k) => ({
            value: k.value.trim() || "—",
            label: k.label.trim() || "Metric",
            subtext: k.subtext.trim(),
          })),
          heroJson: {
            title: pageHero.title.trim() || INITIAL_HSE_HERO.title,
            subtitle: pageHero.subtitle.trim(),
            description: pageHero.description.trim(),
            mediaType: pageHero.mediaType,
            mediaUrl: pageHero.mediaUrl.trim(),
            mediaId: pageHero.mediaId && isMongoId(pageHero.mediaId) ? pageHero.mediaId : null,
          },
        };
        const kpiRes =
          kpiRecordId && isMongoId(kpiRecordId)
            ? await cmsUpdate("page_kpis", kpiRecordId, kpiPayload)
            : await cmsCreate("page_kpis", kpiPayload);
        if (kpiRes.record?.id && !kpiRecordId) {
          setKpiRecordId(String(kpiRes.record.id));
        }
        savedKpisFpRef.current = currentPageConfigFp;
        if (kpiRes.mode === "queued") queued = true;
      }

      const nextModules = [...modules];
      for (let i = 0; i < nextModules.length; i++) {
        const m = nextModules[i];
        const currentFp = moduleFingerprint(m, i);
        const prevFp = savedSnapshotsRef.current.get(m.id);

        // Skip modules that were not edited/reordered (or were already queued on Add)
        if (prevFp === currentFp) continue;
        if (m.alreadyQueued && prevFp === currentFp) continue;

        changedCount += 1;
        const payload = {
          title: m.title,
          category: m.category,
          badgeTag: m.badgeTag,
          shortDesc: m.shortDesc,
          durationMins: m.durationMins,
          trainingMode: m.trainingMode,
          hardwareSync: m.trainingMode === "Hardware Sync",
          imageId: m.imageId ?? null,
          sortOrder: i,
          isActive: true,
        };
        const res = isMongoId(m.id)
          ? await cmsUpdate("hse_modules", m.id, payload)
          : await cmsCreate("hse_modules", payload);
        if (res.record?.id && !isMongoId(m.id)) {
          nextModules[i] = { ...m, id: String(res.record.id), alreadyQueued: false };
        } else if (res.mode === "queued") {
          nextModules[i] = { ...m, alreadyQueued: true };
        }
        savedSnapshotsRef.current.set(nextModules[i].id, moduleFingerprint(nextModules[i], i));
        if (res.mode === "queued") queued = true;
      }

      if (changedCount === 0) {
        onNotify("No new changes to save");
        return;
      }

      setModules(nextModules);
      if (queued) {
        onSubmitDraft({
          section: "VR Safety Training",
          action: "Edit",
          title: "HSE Modules Update",
          summary: `Queued updates for ${changedCount} modified VR module${changedCount === 1 ? "" : "s"}.`,
        });
      } else {
        onNotify(
          `Published ${changedCount} updated module${changedCount === 1 ? "" : "s"} to MongoDB`,
        );
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to save HSE modules");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2.5 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-14 text-xs text-[#94a3b8]">
        <Loader2 className="h-4 w-4 animate-spin text-[#22d3ee]" />
        <span>Loading VR Safety Training modules...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <input
        ref={replaceImgRef}
        type="file"
        accept="image/*"
        onChange={handleReplaceImg}
        className="hidden"
      />
      <input
        ref={newImgRef}
        type="file"
        accept="image/*"
        onChange={handleNewImgPick}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">VR Safety Training Modules</h1>
          <p className="mt-1 text-sm text-[#94a3b8]">
            Manage VR safety modules and use ↑ / ↓ to choose which 6 modules appear first on{" "}
            <span className="text-[#22d3ee]">/hse-training</span>.{" "}
            <span className="text-xs text-[#22d3ee]">({formatSpecHint(IMAGE_SPECS.hseModule)})</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setNewPreviewUrl(CATEGORY_IMAGES[newCategory]);
              setAddOpen(true);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#314170] bg-[#0f162e] px-3.5 py-2 text-xs font-medium text-white transition hover:border-[#22d3ee]"
          >
            <Plus className="h-3.5 w-3.5 text-[#22d3ee]" />
            Add Module
          </button>
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#314170] bg-[#0f162e] px-3.5 py-2 text-xs font-medium text-white transition hover:border-[#22d3ee]"
          >
            <Eye className="h-3.5 w-3.5 text-[#22d3ee]" />
            Preview
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveOrderAndEdits}
            className="btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {saving ? "Saving..." : roleView === "editor" ? "Submit Draft" : "Save & Publish"}
          </button>
        </div>
      </div>

      {/* VR Safety Page Hero Section */}
      <PageHeroEditorCard
        heading="VR Safety Page Hero Section"
        routePath="/hse-training"
        folder="hse_training"
        hero={pageHero}
        liveMode={liveMode}
        onChange={setPageHero}
        onNotify={onNotify}
      />

      {/* Page KPIs (4 Metrics) */}
      <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-white">VR Safety Page KPIs (4 Metrics)</h2>
            <p className="mt-0.5 text-xs text-[#94a3b8]">
              Shown in the 4-column impact strip on{" "}
              <span className="text-[#22d3ee]">/hse-training</span>.
            </p>
          </div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {pageKpis.map((kpi, idx) => (
            <div
              key={idx}
              className="space-y-2 rounded-xl border border-[#1e2949] bg-[#060a1b] p-3"
            >
              <input
                type="text"
                value={kpi.value}
                onChange={(e) =>
                  setPageKpis((prev) =>
                    prev.map((k, i) => (i === idx ? { ...k, value: e.target.value } : k)),
                  )
                }
                placeholder="Value (e.g. 45+)"
                className="h-9 w-full rounded-lg border border-[#1e2949] bg-[#0b1129] px-2.5 text-base font-bold text-white focus:border-[#22d3ee] focus:outline-none"
              />
              <input
                type="text"
                value={kpi.label}
                onChange={(e) =>
                  setPageKpis((prev) =>
                    prev.map((k, i) => (i === idx ? { ...k, label: e.target.value } : k)),
                  )
                }
                placeholder="Label"
                className="h-8 w-full rounded-lg border border-[#1e2949] bg-[#0b1129] px-2.5 text-xs font-medium text-[#22d3ee] focus:border-[#22d3ee] focus:outline-none"
              />
              <input
                type="text"
                value={kpi.subtext}
                onChange={(e) =>
                  setPageKpis((prev) =>
                    prev.map((k, i) => (i === idx ? { ...k, subtext: e.target.value } : k)),
                  )
                }
                placeholder="Subtext"
                className="h-8 w-full rounded-lg border border-[#1e2949] bg-[#0b1129] px-2.5 text-[11px] text-[#94a3b8] focus:border-[#22d3ee] focus:outline-none"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Live-Format Module Cards Grid with Reorder Controls */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {modules.map((m, idx) => {
          const isTop6 = idx < 6;
          return (
            <div
              key={m.id}
              className={cn(
                "flex flex-col justify-between overflow-hidden rounded-2xl border bg-[#0b1129] transition",
                isTop6 ? "border-[#2b3656]" : "border-[#1e2949] opacity-90",
              )}
            >
              <div>
                {/* Image + Position / Top 6 Bar */}
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#060a1b]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={m.imageUrl}
                    alt={m.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1129]/70 via-transparent to-[#060a1b]/30" />

                  <div className="absolute left-3 top-3 flex items-center gap-1.5">
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5 text-[10px] font-bold backdrop-blur",
                        isTop6
                          ? "border-[#22d3ee]/60 bg-[#080d25]/90 text-[#22d3ee]"
                          : "border-[#314170] bg-[#080d25]/85 text-[#94a3b8]",
                      )}
                    >
                      #{idx + 1} {isTop6 ? "· First 6" : ""}
                    </span>
                  </div>
                </div>

                {/* Clean Image Action Bar */}
                <div className="grid grid-cols-3 gap-1.5 border-b border-[#1e2949] bg-[#080d25]/80 px-3 py-2">
                  <button
                    type="button"
                    title="Upload new module image"
                    onClick={() => {
                      replaceTargetIdRef.current = m.id;
                      replaceImgRef.current?.click();
                    }}
                    className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-[#1e2949] bg-[#060a1b] px-2 py-1.5 text-[11px] font-medium text-white transition hover:border-[#22d3ee]"
                  >
                    <Upload className="h-3 w-3 text-[#22d3ee]" />
                    Upload
                  </button>
                  <button
                    type="button"
                    title="Pick from Media Library"
                    onClick={() => setPickerTargetId(m.id)}
                    className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-[#1e2949] bg-[#060a1b] px-2 py-1.5 text-[11px] font-medium text-[#cbd5e1] transition hover:border-[#22d3ee] hover:text-white"
                  >
                    <FolderOpen className="h-3 w-3 text-[#22d3ee]" />
                    Library
                  </button>
                  <button
                    type="button"
                    disabled={!m.imageUrl}
                    title="Crop module image"
                    onClick={() => {
                      if (!m.imageUrl) return;
                      setCropSession({
                        src: m.imageUrl,
                        isObjectUrl: false,
                        fileName: `${m.title || "module"}.webp`,
                        target: { kind: "replace", id: m.id },
                      });
                    }}
                    className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-[#a855f7]/40 bg-[#a855f7]/10 px-2 py-1.5 text-[11px] font-medium text-[#d8b4fe] transition hover:border-[#a855f7] disabled:opacity-40"
                  >
                    <Crop className="h-3 w-3" />
                    Crop
                  </button>
                </div>

                {/* Editable Live-Format Fields */}
                <div className="space-y-2.5 p-4">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={m.badgeTag}
                      onChange={(e) =>
                        setModules((prev) =>
                          prev.map((item) =>
                            item.id === m.id ? { ...item, badgeTag: e.target.value } : item,
                          ),
                        )
                      }
                      placeholder="Badge"
                      className="h-8 rounded-lg border border-[#1e2949] bg-[#060a1b] px-2.5 text-[11px] font-semibold uppercase text-[#22d3ee] focus:border-[#22d3ee] focus:outline-none"
                    />
                    <select
                      value={m.category}
                      onChange={(e) =>
                        setModules((prev) =>
                          prev.map((item) =>
                            item.id === m.id
                              ? { ...item, category: e.target.value as (typeof CATEGORIES)[number] }
                              : item,
                          ),
                        )
                      }
                      className="h-8 rounded-lg border border-[#1e2949] bg-[#060a1b] px-2 text-[11px] text-[#cbd5e1] focus:border-[#22d3ee] focus:outline-none"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <input
                    type="text"
                    value={m.title}
                    onChange={(e) =>
                      setModules((prev) =>
                        prev.map((item) =>
                          item.id === m.id ? { ...item, title: e.target.value } : item,
                        ),
                      )
                    }
                    className="h-9 w-full rounded-lg border border-[#1e2949] bg-[#060a1b] px-3 text-sm font-semibold text-white focus:border-[#22d3ee] focus:outline-none"
                  />

                  <textarea
                    rows={2}
                    value={m.shortDesc}
                    onChange={(e) =>
                      setModules((prev) =>
                        prev.map((item) =>
                          item.id === m.id ? { ...item, shortDesc: e.target.value } : item,
                        ),
                      )
                    }
                    className="w-full rounded-lg border border-[#1e2949] bg-[#060a1b] p-2.5 text-xs leading-relaxed text-[#94a3b8] focus:border-[#22d3ee] focus:outline-none"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center gap-1 rounded-lg border border-[#1e2949] bg-[#060a1b] px-2.5">
                      <input
                        type="number"
                        min={5}
                        max={120}
                        value={m.durationMins}
                        onChange={(e) =>
                          setModules((prev) =>
                            prev.map((item) =>
                              item.id === m.id
                                ? { ...item, durationMins: Number(e.target.value) || 20 }
                                : item,
                            ),
                          )
                        }
                        className="h-8 w-full bg-transparent text-xs text-[#22d3ee] focus:outline-none"
                      />
                      <span className="text-[10px] text-[#64748b]">min</span>
                    </div>
                    <input
                      type="text"
                      value={m.trainingMode}
                      onChange={(e) =>
                        setModules((prev) =>
                          prev.map((item) =>
                            item.id === m.id ? { ...item, trainingMode: e.target.value } : item,
                          ),
                        )
                      }
                      placeholder="Mode"
                      className="h-8 rounded-lg border border-[#1e2949] bg-[#060a1b] px-2.5 text-xs text-[#cbd5e1] focus:border-[#22d3ee] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Card Footer: Sort Up/Down + Delete */}
              <div className="flex items-center justify-between border-t border-[#1e2949] bg-[#070b1e] px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    title="Move earlier"
                    onClick={() => moveModule(idx, -1)}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#0b1129] text-[#cbd5e1] transition hover:border-[#22d3ee] hover:text-[#22d3ee] disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === modules.length - 1}
                    title="Move later"
                    onClick={() => moveModule(idx, 1)}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#0b1129] text-[#cbd5e1] transition hover:border-[#22d3ee] hover:text-[#22d3ee] disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <span className="ml-1 text-[11px] text-[#64748b]">Order</span>
                </div>

                <button
                  type="button"
                  title="Delete module"
                  onClick={() => handleDeleteModule(m)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#1e2949] bg-[#0b1129] px-2.5 py-1 text-[11px] text-[#94a3b8] transition hover:border-[#f43f5e]/50 hover:text-[#fda4af]"
                >
                  <Trash2 className="h-3 w-3" />
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Module Modal (Exact Live Card Format) */}
      {addOpen && (
        <div
          onClick={() => setAddOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#314170] bg-[#0b1129] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#1e2949] px-5 py-3.5">
              <p className="text-sm font-semibold text-white">Add New HSE Module</p>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setAddOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#060a1b] text-[#cbd5e1] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddModule} className="space-y-4 p-5">
              {/* Live Card Preview Header */}
              <div className="overflow-hidden rounded-2xl border border-[#2b3656] bg-[#0f162e]">
                <button
                  type="button"
                  onClick={() => newImgRef.current?.click()}
                  className="group relative aspect-[16/9] w-full cursor-pointer overflow-hidden"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={newPreviewUrl}
                    alt="Module preview"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0f162e] via-transparent to-[#060a1b]/30" />
                  <span className="absolute left-3.5 top-3.5 rounded-full border border-[#314170] bg-[#080d25]/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#22d3ee]">
                    {newBadge || "VR DRILL"}
                  </span>
                  <span className="absolute inset-0 flex items-center justify-center gap-1.5 bg-black/50 text-xs font-medium text-white opacity-0 transition group-hover:opacity-100">
                    <Upload className="h-3.5 w-3.5 text-[#22d3ee]" />
                    Upload Card Image
                  </span>
                </button>
                <div className="px-4 pb-3 pt-2">
                  <p className="text-sm font-bold text-white">
                    {newTitle || "Module Title Preview"}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-[#94a3b8]">
                    {newDesc || "Short hazard description appears here."}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between border-t border-[#1e2949] pt-2 text-[11px]">
                    <span className="text-[#22d3ee]">
                      {newDuration} min · {newMode}
                    </span>
                    <span className="font-semibold text-[#e11d9a]">Book Demo →</span>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="text-xs text-[#94a3b8]">Module Title</span>
                  <input
                    required
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. H2S Gas Leak Emergency Drill"
                    className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white placeholder:text-[#64748b] focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs text-[#94a3b8]">Category</span>
                  <select
                    value={newCategory}
                    onChange={(e) => {
                      const cat = e.target.value as (typeof CATEGORIES)[number];
                      setNewCategory(cat);
                      if (!newFile) setNewPreviewUrl(CATEGORY_IMAGES[cat]);
                    }}
                    className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3 text-xs text-white focus:border-[#22d3ee] focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs text-[#94a3b8]">Badge Pill</span>
                  <input
                    type="text"
                    value={newBadge}
                    onChange={(e) => setNewBadge(e.target.value)}
                    placeholder="e.g. EMERGENCY DRILL"
                    className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3 text-xs text-white focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="text-xs text-[#94a3b8]">Short Description</span>
                  <textarea
                    required
                    rows={2}
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Brief description of what trainees practice in this module."
                    className="rounded-xl border border-[#1e2949] bg-[#060a1b] p-3 text-xs text-white placeholder:text-[#64748b] focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs text-[#94a3b8]">Duration (mins)</span>
                  <input
                    type="number"
                    min={5}
                    max={120}
                    value={newDuration}
                    onChange={(e) => setNewDuration(Number(e.target.value) || 25)}
                    className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3 text-xs text-white focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs text-[#94a3b8]">Training Mode</span>
                  <input
                    type="text"
                    value={newMode}
                    onChange={(e) => setNewMode(e.target.value)}
                    placeholder="Learn / Test · Multi-User"
                    className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3 text-xs text-white focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="cursor-pointer rounded-xl border border-[#1e2949] bg-[#060a1b] px-4 py-2 text-xs font-medium text-[#cbd5e1] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold text-white"
                >
                  Add Module
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <MediaPickerModal
        open={pickerTargetId !== null}
        onClose={() => setPickerTargetId(null)}
        defaultFolder="hse_training"
        recommendedSpec={IMAGE_SPECS.hseModule}
        onSelect={(asset) => {
          if (!pickerTargetId) return;
          setModules((prev) =>
            prev.map((m) =>
              m.id === pickerTargetId
                ? { ...m, imageUrl: asset.imageUrl, imageId: asset.id }
                : m,
            ),
          );
          onNotify(`Selected "${asset.title}" from Media Library`);
        }}
      />

      {cropSession && (
        <ImageCropModal
          open={Boolean(cropSession)}
          imageSrc={cropSession.src}
          fileName={cropSession.fileName}
          preset={presetFromSpec(IMAGE_SPECS.hseModule)}
          onClose={closeCropSession}
          onConfirm={async (croppedFile) => {
            const target = cropSession.target;
            if (target.kind === "replace") {
              await applyReplaceImgFile(croppedFile, target.id);
            } else {
              const url = URL.createObjectURL(croppedFile);
              objectUrlsRef.current.push(url);
              setNewFile(croppedFile);
              setNewPreviewUrl(url);
            }
            closeCropSession();
          }}
        />
      )}

      {/* Live Preview Modal */}
      <PagePreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="VR Safety Training — Modules Preview"
        livePath="/hse-training"
      >
        <div className="text-white">
          {/* Full-Bleed Hero Preview */}
          <div className="relative overflow-hidden border-b border-[#1e2949] bg-[#060a1f] p-6 sm:p-10">
            {pageHero.mediaType === "video" && pageHero.mediaUrl ? (
              <video
                src={pageHero.mediaUrl}
                autoPlay
                muted
                loop
                playsInline
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={pageHero.mediaUrl || "/images/hse/hero-viewport.png"}
                alt={pageHero.title}
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#060a1f]/95 via-[#060a1f]/80 to-[#060a1f]/30" />
            <div className="relative z-10 max-w-xl">
              <p className="text-xs text-[#cbd5e1]">
                Home / <span className="text-[#22d3ee]">VR Safety Training</span>
              </p>
              <h2 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">
                {pageHero.title}
              </h2>
              <p className="mt-2 text-sm font-medium text-[#22d3ee]">{pageHero.subtitle}</p>
              <p className="mt-2 text-xs leading-relaxed text-[#e2e8f0]">{pageHero.description}</p>
            </div>
          </div>

          {/* 4 KPIs Preview */}
          <div className="grid gap-4 border-b border-[#1e2949] bg-[#080d25]/50 p-6 sm:grid-cols-2 lg:grid-cols-4">
            {pageKpis.map((k, i) => (
              <div key={i} className="border-l-2 border-[#314170] pl-4">
                <p className="text-2xl font-bold text-white">{k.value}</p>
                <p className="mt-0.5 text-xs font-semibold text-[#22d3ee]">{k.label}</p>
                <p className="mt-0.5 text-[11px] text-[#94a3b8]">{k.subtext}</p>
              </div>
            ))}
          </div>

          <div className="p-6 sm:p-8">
            <p className="text-[10px] font-semibold uppercase tracking-[1.6px] text-[#e11d9a]">
              HIGH-CONSEQUENCE SAFETY TRAINING
            </p>
            <h2 className="mt-1.5 text-2xl font-bold">Industry-Validated Critical Hazard Modules</h2>
          <div className="mt-5 max-h-[560px] overflow-y-auto rounded-2xl border border-[#1e2949] bg-[#070c20]/60 p-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {modules.map((m) => (
                <div
                  key={m.id}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#2b3656] bg-[#0f162e]"
                >
                  <div>
                    <div className="relative h-36 w-full overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={m.imageUrl} alt={m.title} className="h-full w-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0f162e] via-transparent to-[#060a1b]/30" />
                      <span className="absolute left-3 top-3 rounded-full border border-[#314170] bg-[#080d25]/90 px-2.5 py-0.5 text-[9px] font-semibold uppercase text-[#22d3ee]">
                        {m.badgeTag}
                      </span>
                    </div>
                    <div className="p-4">
                      <h3 className="text-sm font-bold text-white">{m.title}</h3>
                      <p className="mt-1 text-xs text-[#94a3b8]">{m.shortDesc}</p>
                    </div>
                  </div>
                  <div className="mx-4 flex items-center justify-between border-t border-[#1e2949] py-3 text-[11px]">
                    <span className="text-[#22d3ee]">
                      {m.durationMins} min · {m.trainingMode}
                    </span>
                    <span className="font-semibold text-[#e11d9a]">Book Demo →</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          </div>
        </div>
      </PagePreviewModal>
    </div>
  );
}
