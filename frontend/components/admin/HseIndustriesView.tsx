"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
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
import { ImageCropModal, presetFromSpec, type CropPreset } from "./ImageCropModal";
import { MediaPickerModal } from "./MediaPickerModal";
import { PagePreviewModal } from "./PagePreviewModal";
import { formatSpecHint, IMAGE_SPECS } from "@frontend/lib/image-specs";
import {
  getDefaultIndustryIconKey,
  INDUSTRY_ICON_OPTIONS,
} from "@frontend/lib/industry-icons";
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

type IndustrySubTab = "hero" | "modules" | "case-studies" | "compliance";

interface IndustryKpi {
  value: string;
  label: string;
  subtext: string;
}

interface SectorModuleItem {
  id: string;
  badgeTag: string;
  title: string;
  shortDesc: string;
  durationTime: string;
  imageId?: string | null;
  imageUrl: string;
}

interface ComplianceStepItem {
  id: string;
  stepNumber: string;
  title: string;
  description: string;
}

interface CaseStudyOption {
  id: string;
  slug: string;
  heading: string;
  eyebrowBadge: string;
  summary: string;
  cardTags: string;
  coverImageUrl: string;
}

interface EditableIndustry {
  id: string;
  slug: string;
  name: string;
  cardSubtitle: string;
  navIcon?: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroBody: string;
  heroCtaLabel: string;
  heroImageId?: string | null;
  heroImageUrl: string;
  kpis: IndustryKpi[];
  modules: SectorModuleItem[];
  featuredCaseStudyIds: string[];
  featuredLinkRecordIds: Record<string, string>; // caseStudyId -> industry_featured_case_studies._id
  steps: ComplianceStepItem[];
  demoCardId?: string | null;
  demoBadge: string;
  demoTitle: string;
  demoHighlights: string;
  demoBullets: string[];
  demoCta: string;
}

const DEFAULT_KPIS: IndustryKpi[] = [
  { value: "94%", label: "SOP Accuracy", subtext: "Verified in VR drills" },
  { value: "65%", label: "Faster Onboarding", subtext: "Vs classroom induction" },
  { value: "0", label: "Live Site Risk", subtext: "100% safe rehearsal" },
  { value: "100%", label: "Offline Ready", subtext: "Standalone VR & kiosks" },
];

function makeDefaultModules(_name: string): SectorModuleItem[] {
  void _name;
  return [
    {
      id: "mod-1",
      badgeTag: "ZERO-ENERGY",
      title: "Electrical & Valve LOTO",
      shortDesc: "Step-by-step switchgear isolation, lock tagging, and voltage verification.",
      durationTime: "25 mins · Learn / Test",
      imageUrl: "/images/hse/drill-loto.png",
    },
    {
      id: "mod-2",
      badgeTag: "FALL ARREST",
      title: "Work at Height & Scaffold Safety",
      shortDesc: "Full-body harness inspection, 3-point contact, and wind-load hazard response.",
      durationTime: "20 mins · Learn / Test",
      imageUrl: "/images/hse/drill-height.png",
    },
    {
      id: "mod-3",
      badgeTag: "PERMIT-TO-WORK",
      title: "Confined Space Entry & Gas Testing",
      shortDesc: "Atmospheric LEL/O2/H2S sweeps, ventilation purge, and attendant rescue.",
      durationTime: "30 mins · Multi-User",
      imageUrl: "/images/hse/drill-confined.png",
    },
    {
      id: "mod-4",
      badgeTag: "EMERGENCY DRILL",
      title: "Industrial Fire & Chemical Spill",
      shortDesc: "Extinguisher selection, PASS technique, and hazmat containment SOP.",
      durationTime: "18 mins · Hardware Sync",
      imageUrl: "/images/hse/drill-fire.png",
    },
  ];
}

function makeDefaultSteps(name: string): ComplianceStepItem[] {
  return [
    {
      id: "st-1",
      stepNumber: "01",
      title: "Risk Context",
      description: `Map critical ${name} hazards, SOPs, and workforce skill gaps.`,
    },
    {
      id: "st-2",
      stepNumber: "02",
      title: "1:1 Twin Build",
      description: "Model facility environments, equipment interlocks, and failure states.",
    },
    {
      id: "st-3",
      stepNumber: "03",
      title: "Pilot & Calibrate",
      description: "Validate drills with HSE leads and tune AI coaching checkpoints.",
    },
    {
      id: "st-4",
      stepNumber: "04",
      title: "Multi-Site Rollout",
      description: "Deploy to standalone headsets/kiosks with SCORM & xAPI sync.",
    },
  ];
}

const DEFAULT_BULLETS = [
  "Objective error logs & safety scorecards per trainee",
  "Standalone VR headsets, plant kiosks & SCORM/xAPI sync",
  "Custom facility SOP calibration in 6 weeks",
];

const CATEGORY_MODULE_IMAGES: Record<string, string> = {
  "Work at Height": "/images/hse/drill-height.png",
  "LOTO & Electrical": "/images/hse/drill-loto.png",
  "Confined Space": "/images/hse/drill-confined.png",
  "Fire & Chemical": "/images/hse/drill-fire.png",
  Lifting: "/images/industries/card-infra.png",
  "Arc Flash": "/images/industries/card-power.png",
};

const FALLBACK_HSE_MODULE_OPTIONS: SectorModuleItem[] = [
  {
    id: "hse-m1",
    badgeTag: "ZERO-ENERGY",
    title: "Electrical & Valve LOTO",
    shortDesc: "Step-by-step switchgear isolation, lock tagging, and voltage verification.",
    durationTime: "25 mins · Learn / Test",
    imageUrl: "/images/hse/drill-loto.png",
  },
  {
    id: "hse-m2",
    badgeTag: "FALL ARREST",
    title: "Work at Height & Scaffold Safety",
    shortDesc: "Full-body harness inspection, 3-point contact, and wind-load hazard response.",
    durationTime: "20 mins · Learn / Test",
    imageUrl: "/images/hse/drill-height.png",
  },
  {
    id: "hse-m3",
    badgeTag: "PERMIT-TO-WORK",
    title: "Confined Space Entry & Gas Testing",
    shortDesc: "Atmospheric LEL/O2/H2S sweeps, ventilation purge, and attendant rescue.",
    durationTime: "30 mins · Multi-User",
    imageUrl: "/images/hse/drill-confined.png",
  },
  {
    id: "hse-m4",
    badgeTag: "EMERGENCY DRILL",
    title: "Industrial Fire & Chemical Spill",
    shortDesc: "Extinguisher selection, PASS technique, and hazmat containment SOP.",
    durationTime: "18 mins · Hardware Sync",
    imageUrl: "/images/hse/drill-fire.png",
  },
  {
    id: "hse-m5",
    badgeTag: "LOAD PATH",
    title: "Crane Rigging & Heavy Lifting",
    shortDesc: "Sling angle inspection, signaler communication, and exclusion zones.",
    durationTime: "22 mins · Learn / Test",
    imageUrl: "/images/industries/card-infra.png",
  },
  {
    id: "hse-m6",
    badgeTag: "HIGH VOLTAGE",
    title: "Substation Arc Flash Protection",
    shortDesc: "PPE category selection, boundary distances, and energized rack-out safety.",
    durationTime: "28 mins · Learn / Test",
    imageUrl: "/images/industries/card-power.png",
  },
  {
    id: "hse-m7",
    badgeTag: "HOT WORK PERMIT",
    title: "Hot Work, Welding & Spark Control",
    shortDesc: "Combustible clearance, fire-watch protocol, and flashback arrestor checks.",
    durationTime: "24 mins · Learn / Test",
    imageUrl: "/images/hse/drill-fire.png",
  },
  {
    id: "hse-m8",
    badgeTag: "ZERO-ENERGY",
    title: "Robotic Cell & Machine Guarding",
    shortDesc: "Interlock bypass prevention, pneumatic bleed-down, and safe cell entry.",
    durationTime: "26 mins · Multi-User",
    imageUrl: "/images/hse/drill-loto.png",
  },
  {
    id: "hse-m9",
    badgeTag: "RESCUE SOP",
    title: "Tower Climbing & Suspended Rescue",
    shortDesc: "Twin-lanyard progression, suspension trauma prevention, and lowering rescue.",
    durationTime: "32 mins · Hardware Sync",
    imageUrl: "/images/hse/drill-height.png",
  },
];

const FALLBACK_CASE_STUDY_OPTIONS: CaseStudyOption[] = [
  {
    id: "cs-1",
    slug: "tata-power-loto-vr",
    heading: "High-Risk Electrical & LOTO Substation VR",
    eyebrowBadge: "POWER & UTILITIES · TATA POWER",
    summary: "132kV substation LOTO & arc-flash VR training across 18 sites.",
    cardTags: "LOTO & Electrical · 18+ Sites",
    coverImageUrl: "/images/case-studies/cs-loto.png",
  },
  {
    id: "cs-2",
    slug: "oil-gas-confined-space-loto",
    heading: "Refinery Confined Space & Gas Safety VR",
    eyebrowBadge: "OIL & GAS · REFINERIES & PIPELINES",
    summary: "H2S leak response and confined space permit-to-work simulations.",
    cardTags: "Confined Space · H2S Drills",
    coverImageUrl: "/images/industries/card-oil-gas.png",
  },
  {
    id: "cs-3",
    slug: "manufacturing-machine-guarding",
    heading: "Machine Guarding, Robotic Cell & Hazmat Standardization",
    eyebrowBadge: "MANUFACTURING · MULTI-SHIFT PLANTS",
    summary: "Robotic cell LOTO and shop-floor induction across multi-shift plants.",
    cardTags: "Machine Guarding · Shop Floor",
    coverImageUrl: "/images/industries/card-manufacturing.png",
  },
  {
    id: "cs-4",
    slug: "defense-cbrn-readiness-pods",
    heading: "Air-Gapped CBRN, Fire & Disaster Readiness Pods",
    eyebrowBadge: "GOVERNMENT & DEFENSE · COMMAND & CBRN",
    summary: "100% on-premise multi-user tactical & disaster-response VR pods.",
    cardTags: "CBRN & Fire · Air-Gapped LAN",
    coverImageUrl: "/images/industries/card-defense.png",
  },
  {
    id: "cs-5",
    slug: "infrastructure-height-crane-vr",
    heading: "Elevated Viaduct Work-at-Height & Heavy Crane Rigging VR",
    eyebrowBadge: "INFRASTRUCTURE & EPC · METRO & VIADUCTS",
    summary: "Scaffold rigging, twin-lanyard fall arrest & tower-crane blind-lift signaling.",
    cardTags: "Work at Height · Crane Rigging · 12 Sites",
    coverImageUrl: "/images/industries/card-infra.png",
  },
  {
    id: "cs-6",
    slug: "pharma-cleanroom-gmp-vr",
    heading: "ISO-5 Cleanroom Gowning, Aseptic SOP & Solvent Spill VR",
    eyebrowBadge: "PHARMA & HEALTHCARE · CLEANROOM GMP",
    summary: "Sterile gowning qualification, aseptic SOPs & solvent-bay chemical spill VR.",
    cardTags: "Aseptic GMP · Chemical Spill · 4 Facilities",
    coverImageUrl: "/images/industries/card-pharma.png",
  },
];

const INITIAL_INDUSTRIES: EditableIndustry[] = [
  {
    id: "ind-1",
    slug: "power-and-utilities",
    name: "Power & Utilities",
    cardSubtitle: "Substation LOTO, arc-flash safety & high-voltage switching VR.",
    heroBadge: "POWER & UTILITIES · VR & DIGITAL TWINS",
    heroTitle: "Zero-Risk High-Voltage & Substation VR Training",
    heroSubtitle: "Standardize LOTO, breaker racking, and arc-flash drills across every grid.",
    heroBody:
      "Equip substation engineers and field technicians with 1:1 digital twin simulations that eliminate live switchyard exposure while producing audit-ready SCORM scorecards.",
    heroCtaLabel: "BOOK SECTOR DEMO",
    heroImageUrl: "/images/industries/card-power.png",
    kpis: DEFAULT_KPIS,
    modules: makeDefaultModules("Power & Utilities"),
    featuredCaseStudyIds: [],
    featuredLinkRecordIds: {},
    steps: makeDefaultSteps("Power & Utilities"),
    demoBadge: "PILOT DEPLOYMENT BLUEPRINT",
    demoTitle: "Substation & High-Voltage VR Training Pods",
    demoHighlights: "100% Offline Ready • 18+ Substations • SCORM Sync",
    demoBullets: DEFAULT_BULLETS,
    demoCta: "Schedule Sector Demo",
  },
  {
    id: "ind-2",
    slug: "oil-and-gas",
    name: "Oil & Gas",
    cardSubtitle: "Confined space, H2S gas detection & refinery shutdown drills.",
    heroBadge: "OIL & GAS · REFINERY SAFETY XR",
    heroTitle: "Refinery, Pipeline & Confined Space VR Drills",
    heroSubtitle: "Rehearse permit-to-work, H2S leaks, and emergency shutdowns safely.",
    heroBody:
      "Train upstream and downstream crews inside realistic refinery environments with zero operational downtime and instant hazard-response analytics.",
    heroCtaLabel: "BOOK SECTOR DEMO",
    heroImageUrl: "/images/industries/card-oil-gas.png",
    kpis: DEFAULT_KPIS,
    modules: makeDefaultModules("Oil & Gas"),
    featuredCaseStudyIds: [],
    featuredLinkRecordIds: {},
    steps: makeDefaultSteps("Oil & Gas"),
    demoBadge: "PILOT DEPLOYMENT BLUEPRINT",
    demoTitle: "Refinery & Offshore HSE VR Kiosks",
    demoHighlights: "Gas & Fire Drills • Multi-User Ready • LMS Sync",
    demoBullets: DEFAULT_BULLETS,
    demoCta: "Schedule Sector Demo",
  },
  {
    id: "ind-3",
    slug: "manufacturing",
    name: "Manufacturing",
    cardSubtitle: "Machine guarding, robotic cell LOTO & shop-floor induction.",
    heroBadge: "MANUFACTURING · SHOP-FLOOR XR",
    heroTitle: "Smart Factory Safety & Machine Guarding VR",
    heroSubtitle: "Cut line-induction time and eliminate lockout-tagout errors on the floor.",
    heroBody:
      "Standardize operator onboarding, conveyor safety, and robotic cell maintenance across multiple plants using portable standalone VR headsets.",
    heroCtaLabel: "BOOK SECTOR DEMO",
    heroImageUrl: "/images/industries/card-manufacturing.png",
    kpis: DEFAULT_KPIS,
    modules: makeDefaultModules("Manufacturing"),
    featuredCaseStudyIds: [],
    featuredLinkRecordIds: {},
    steps: makeDefaultSteps("Manufacturing"),
    demoBadge: "PILOT DEPLOYMENT BLUEPRINT",
    demoTitle: "Multi-Plant Shop-Floor VR Training Suite",
    demoHighlights: "Robotic Cell LOTO • Multilingual • SCORM Export",
    demoBullets: DEFAULT_BULLETS,
    demoCta: "Schedule Sector Demo",
  },
  {
    id: "ind-4",
    slug: "infrastructure-and-construction",
    name: "Infrastructure & Construction",
    cardSubtitle: "Work-at-height, scaffolding & heavy crane rigging simulations.",
    heroBadge: "INFRASTRUCTURE · HEIGHT & RIGGING VR",
    heroTitle: "Work-at-Height, Crane & Site Safety VR",
    heroSubtitle: "Build muscle memory for harness checks, scaffolding, and crane lifting.",
    heroBody:
      "Prepare site contractors and riggers for high-consequence construction hazards before they ever step onto an active job site.",
    heroCtaLabel: "BOOK SECTOR DEMO",
    heroImageUrl: "/images/industries/card-infra.png",
    kpis: DEFAULT_KPIS,
    modules: makeDefaultModules("Infrastructure"),
    featuredCaseStudyIds: [],
    featuredLinkRecordIds: {},
    steps: makeDefaultSteps("Infrastructure"),
    demoBadge: "PILOT DEPLOYMENT BLUEPRINT",
    demoTitle: "Site Contractor VR Induction Pods",
    demoHighlights: "Work at Height • Crane Signals • Rapid Onboarding",
    demoBullets: DEFAULT_BULLETS,
    demoCta: "Schedule Sector Demo",
  },
  {
    id: "ind-5",
    slug: "government-and-defense",
    name: "Government & Defense",
    cardSubtitle: "Air-gapped CBRN, fire command & multi-user tactical VR pods.",
    heroBadge: "DEFENSE & PUBLIC SECTOR · AIR-GAPPED XR",
    heroTitle: "Air-Gapped CBRN, Fire & Command VR Pods",
    heroSubtitle: "100% on-premise multi-user tactical & disaster-response simulations.",
    heroBody:
      "Deploy ruggedized LAN-synced VR command pods with zero cloud dependency, instructor fault injection, and synchronized 3D after-action replay.",
    heroCtaLabel: "BOOK SECTOR DEMO",
    heroImageUrl: "/images/industries/card-defense.png",
    kpis: DEFAULT_KPIS,
    modules: makeDefaultModules("Defense"),
    featuredCaseStudyIds: [],
    featuredLinkRecordIds: {},
    steps: makeDefaultSteps("Defense"),
    demoBadge: "PILOT DEPLOYMENT BLUEPRINT",
    demoTitle: "Air-Gapped Public Sector & Defense XR Pods",
    demoHighlights: "100% On-Premise • Multi-User Command • Audit Ready",
    demoBullets: DEFAULT_BULLETS,
    demoCta: "Schedule Sector Demo",
  },
  {
    id: "ind-6",
    slug: "pharma-and-chemicals",
    name: "Pharma & Chemicals",
    cardSubtitle: "Cleanroom SOPs, chemical spill containment & hazmat drills.",
    heroBadge: "PHARMA & CHEMICALS · CLEANROOM XR",
    heroTitle: "Cleanroom Compliance & Hazmat Safety VR",
    heroSubtitle: "Train sterile gowning, chemical handling, and spill containment in VR.",
    heroBody:
      "Eliminate batch contamination and hazmat exposure by certifying lab and plant teams inside repeatable, audit-logged VR simulations.",
    heroCtaLabel: "BOOK SECTOR DEMO",
    heroImageUrl: "/images/industries/card-pharma.png",
    kpis: DEFAULT_KPIS,
    modules: makeDefaultModules("Pharma & Chemicals"),
    featuredCaseStudyIds: ["cs-2", "cs-3"],
    featuredLinkRecordIds: {},
    steps: makeDefaultSteps("Pharma & Chemicals"),
    demoBadge: "PILOT DEPLOYMENT BLUEPRINT",
    demoTitle: "Cleanroom & Chemical Safety VR Modules",
    demoHighlights: "GMP Compliant • Zero Batch Risk • SCORM Sync",
    demoBullets: DEFAULT_BULLETS,
    demoCta: "Schedule Sector Demo",
  },
];

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function HseIndustriesView({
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
  const [industries, setIndustries] = useState<EditableIndustry[]>(INITIAL_INDUSTRIES);
  const [caseStudyOptions, setCaseStudyOptions] = useState<CaseStudyOption[]>(
    FALLBACK_CASE_STUDY_OPTIONS,
  );
  const [hseModuleOptions, setHseModuleOptions] = useState<SectorModuleItem[]>(
    FALLBACK_HSE_MODULE_OPTIONS,
  );
  const [activeSlug, setActiveSlug] = useState(INITIAL_INDUSTRIES[0].slug);
  const [subTab, setSubTab] = useState<IndustrySubTab>("hero");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [liveMode, setLiveMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [heroPickerOpen, setHeroPickerOpen] = useState(false);
  const [cropSession, setCropSession] = useState<{
    src: string;
    isObjectUrl: boolean;
    fileName: string;
    preset: CropPreset;
    target: { kind: "hero" } | { kind: "module"; id: string };
  } | null>(null);

  const closeCropSession = () => {
    setCropSession((prev) => {
      if (prev?.isObjectUrl) URL.revokeObjectURL(prev.src);
      return null;
    });
  };

  const [newName, setNewName] = useState("");
  const [newSubtitle, setNewSubtitle] = useState("");
  const [newNavIcon, setNewNavIcon] = useState("building");

  const heroImgRef = useRef<HTMLInputElement>(null);
  const moduleImgRef = useRef<HTMLInputElement>(null);
  const moduleImgTargetRef = useRef<string | null>(null);
  const objectUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      cmsList("industries"),
      cmsList("industry_training_portfolio"),
      cmsList("industry_featured_case_studies"),
      cmsList("industry_compliance_steps"),
      cmsList("industry_compliance_demo_card"),
      cmsList("case_studies"),
      cmsList("hse_modules"),
      fetchMediaAssets(),
    ]).then(([dbInds, dbMods, dbLinks, dbSteps, dbDemos, dbStudies, dbHseMods, mediaRows]) => {
      if (!active || dbInds === null) return;
      setLiveMode(true);

      const mediaMap = new Map<string, string>();
      for (const m of mediaRows ?? []) {
        if (m.imageUrl) mediaMap.set(m.id, m.imageUrl);
      }

      if (dbHseMods && dbHseMods.length > 0) {
        const mergedHse = new Map(
          FALLBACK_HSE_MODULE_OPTIONS.map((m) => [m.title.trim().toLowerCase(), m]),
        );
        const sortedHse = [...dbHseMods].sort(
          (a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0),
        );
        for (const m of sortedHse) {
          const title = String(m.title ?? "").trim();
          if (!title) continue;
          const imgId = m.imageId ? String(m.imageId) : null;
          const cat = String(m.category ?? "");
          const mins = Number(m.durationMins ?? 25);
          const mode = String(m.trainingMode ?? "Learn / Test");
          mergedHse.set(title.toLowerCase(), {
            id: String(m.id),
            badgeTag: String(m.badgeTag ?? "VR MODULE"),
            title,
            shortDesc: String(m.shortDesc ?? ""),
            durationTime: `${mins} mins · ${mode}`,
            imageId: imgId,
            imageUrl:
              (imgId && mediaMap.get(imgId)) ||
              CATEGORY_MODULE_IMAGES[cat] ||
              "/images/hse/drill-loto.png",
          });
        }
        setHseModuleOptions(Array.from(mergedHse.values()));
      }

      if (dbStudies && dbStudies.length > 0) {
        const mergedStudies = new Map(FALLBACK_CASE_STUDY_OPTIONS.map((c) => [c.slug, c]));
        for (const s of dbStudies) {
          const slug = String(s.slug ?? "");
          if (!slug) continue;
          if (s.isActive === false) {
            mergedStudies.delete(slug);
            continue;
          }
          const prev = mergedStudies.get(slug);
          const coverId = s.coverImageId ? String(s.coverImageId) : null;
          mergedStudies.set(slug, {
            id: String(s.id),
            slug,
            heading: String(s.heading ?? prev?.heading ?? slug),
            eyebrowBadge: String(s.eyebrowBadge ?? prev?.eyebrowBadge ?? ""),
            summary: String(s.summary ?? prev?.summary ?? ""),
            cardTags: String(s.cardTags ?? prev?.cardTags ?? ""),
            coverImageUrl:
              (coverId && mediaMap.get(coverId)) ||
              prev?.coverImageUrl ||
              "/images/case-studies/cs-loto.png",
          });
        }
        setCaseStudyOptions(Array.from(mergedStudies.values()));
      }

      if (dbInds.length === 0) return;

      setIndustries((prev) => {
        const bySlug = new Map(prev.map((item) => [item.slug, item]));
        for (const r of dbInds) {
          const slug = String(r.slug ?? "");
          if (!slug) continue;
          const indId = String(r.id);
          const existing = bySlug.get(slug);
          const heroImageId = (r.heroImageId as string | null) ?? null;

          const hseImgById = new Map<string, string>();
          const hseImgByTitle = new Map<string, string>();
          for (const hm of dbHseMods ?? []) {
            const hmImgId = hm.imageId ? String(hm.imageId) : null;
            const hmUrl = hmImgId ? mediaMap.get(hmImgId) : undefined;
            if (!hmUrl) continue;
            hseImgById.set(String(hm.id), hmUrl);
            const t = String(hm.title ?? "").trim().toLowerCase();
            if (t) hseImgByTitle.set(t, hmUrl);
          }

          const sectorMods = (dbMods ?? [])
            .filter((m) => String(m.industryId) === indId)
            .sort((a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0))
            .map((m) => {
              const imgId = m.imageId ? String(m.imageId) : null;
              const linkedId = m.linkedHseModuleId ? String(m.linkedHseModuleId) : null;
              const titleKey = String(m.title ?? "").trim().toLowerCase();
              const liveHseUrl =
                (linkedId && hseImgById.get(linkedId)) ||
                (titleKey && hseImgByTitle.get(titleKey)) ||
                undefined;
              return {
                id: String(m.id),
                badgeTag: String(m.badgeTag ?? "VR MODULE"),
                title: String(m.title ?? ""),
                shortDesc: String(m.shortDesc ?? ""),
                durationTime: String(m.durationTime ?? "25 mins"),
                imageId: imgId,
                imageUrl:
                  liveHseUrl ||
                  (imgId && mediaMap.get(imgId)) ||
                  "/images/hse/drill-loto.png",
              };
            });

          const sectorSteps = (dbSteps ?? [])
            .filter((st) => String(st.industryId) === indId)
            .sort((a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0))
            .map((st) => ({
              id: String(st.id),
              stepNumber: String(st.stepNumber ?? "01"),
              title: String(st.title ?? ""),
              description: String(st.description ?? ""),
            }));

          const sectorLinks = (dbLinks ?? []).filter((l) => String(l.industryId) === indId);
          const linkMap: Record<string, string> = {};
          const featuredIds: string[] = [];
          for (const l of sectorLinks) {
            const csId = String(l.caseStudyId ?? "");
            if (csId) {
              featuredIds.push(csId);
              linkMap[csId] = String(l.id);
            }
          }

          const demoDoc = (dbDemos ?? []).find((d) => String(d.industryId) === indId);
          const name = String(r.name ?? existing?.name ?? slug);

          bySlug.set(slug, {
            id: indId,
            slug,
            name,
            cardSubtitle: String(r.cardSubtitle ?? existing?.cardSubtitle ?? ""),
            navIcon: String(r.navIcon || existing?.navIcon || getDefaultIndustryIconKey(slug)),
            heroBadge: String(r.heroBadge || existing?.heroBadge || `${name.toUpperCase()} · VR`),
            heroTitle: String(r.heroTitle || existing?.heroTitle || `Immersive XR Training for ${name}`),
            heroSubtitle: String(r.heroSubtitle || existing?.heroSubtitle || ""),
            heroBody: String(r.heroBody || existing?.heroBody || ""),
            heroCtaLabel: String(r.heroCtaLabel || existing?.heroCtaLabel || "BOOK SECTOR DEMO"),
            heroImageId,
            heroImageUrl:
              (heroImageId && mediaMap.get(heroImageId)) ||
              existing?.heroImageUrl ||
              "/images/industries/card-power.png",
            kpis:
              Array.isArray(r.kpisJson) && r.kpisJson.length > 0
                ? (r.kpisJson as IndustryKpi[])
                : existing?.kpis ?? DEFAULT_KPIS,
            modules:
              sectorMods.length > 0 ? sectorMods : existing?.modules ?? makeDefaultModules(name),
            featuredCaseStudyIds:
              featuredIds.length > 0 ? featuredIds : existing?.featuredCaseStudyIds ?? [],
            featuredLinkRecordIds: linkMap,
            steps:
              sectorSteps.length > 0 ? sectorSteps : existing?.steps ?? makeDefaultSteps(name),
            demoCardId: demoDoc ? String(demoDoc.id) : existing?.demoCardId ?? null,
            demoBadge: String(
              demoDoc?.badgeText ?? existing?.demoBadge ?? "PILOT DEPLOYMENT BLUEPRINT",
            ),
            demoTitle: String(
              demoDoc?.cardTitle ?? existing?.demoTitle ?? `${name} XR Training Pods`,
            ),
            demoHighlights: String(
              demoDoc?.highlightTags ??
                existing?.demoHighlights ??
                "100% Offline Ready • Multi-User • SCORM Sync",
            ),
            demoBullets:
              Array.isArray(demoDoc?.bulletPoints) && demoDoc.bulletPoints.length > 0
                ? (demoDoc.bulletPoints as string[])
                : existing?.demoBullets ?? DEFAULT_BULLETS,
            demoCta: String(demoDoc?.ctaLabel ?? existing?.demoCta ?? "Schedule Sector Demo"),
          });
        }
        return Array.from(bySlug.values());
      });
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const current = industries.find((s) => s.slug === activeSlug) ?? industries[0];

  const updateCurrent = (patch: Partial<EditableIndustry>) => {
    setIndustries((prev) =>
      prev.map((item) => (item.slug === current.slug ? { ...item, ...patch } : item)),
    );
  };

  const uploadHeroFile = async (file: File) => {
    if (liveMode) {
      try {
        onNotify(`Uploading ${file.name} to S3...`);
        const { asset, publicUrl } = await uploadFileToS3(
          file,
          "industries",
          `${current.name} Hero`,
        );
        updateCurrent({ heroImageUrl: publicUrl, heroImageId: asset.id });
        onNotify("Uploaded industry hero media to S3");
      } catch (err) {
        onNotify(err instanceof Error ? err.message : "Image upload failed");
      }
      return;
    }

    const url = URL.createObjectURL(file);
    objectUrlsRef.current.push(url);
    updateCurrent({ heroImageUrl: url });
    onNotify(`Updated hero media (${file.name})`);
  };

  const handleHeroImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.type.startsWith("video/")) {
      await uploadHeroFile(file);
      return;
    }

    const src = URL.createObjectURL(file);
    setCropSession((prev) => {
      if (prev?.isObjectUrl) URL.revokeObjectURL(prev.src);
      return {
        src,
        isObjectUrl: true,
        fileName: file.name,
        preset: presetFromSpec(IMAGE_SPECS.industryHero),
        target: { kind: "hero" },
      };
    });
  };

  const uploadModuleFile = async (file: File, modId: string) => {
    if (liveMode) {
      try {
        onNotify(`Uploading ${file.name} to S3...`);
        const { asset, publicUrl } = await uploadFileToS3(file, "industries", file.name);
        updateCurrent({
          modules: current.modules.map((m) =>
            m.id === modId ? { ...m, imageUrl: publicUrl, imageId: asset.id } : m,
          ),
        });
        onNotify("Uploaded module image to S3");
      } catch (err) {
        onNotify(err instanceof Error ? err.message : "Upload failed");
      }
      return;
    }

    const url = URL.createObjectURL(file);
    objectUrlsRef.current.push(url);
    updateCurrent({
      modules: current.modules.map((m) => (m.id === modId ? { ...m, imageUrl: url } : m)),
    });
    onNotify("Updated module image");
  };

  const handleModuleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const modId = moduleImgTargetRef.current;
    e.target.value = "";
    if (!file || !modId) return;

    const src = URL.createObjectURL(file);
    setCropSession((prev) => {
      if (prev?.isObjectUrl) URL.revokeObjectURL(prev.src);
      return {
        src,
        isObjectUrl: true,
        fileName: file.name,
        preset: presetFromSpec(IMAGE_SPECS.hseModule),
        target: { kind: "module", id: modId },
      };
    });
  };

  const handleCreateIndustry = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = newName.trim();
    const cleanSlug = slugify(cleanName);
    if (!cleanName || !cleanSlug) return;
    if (industries.some((i) => i.slug === cleanSlug)) {
      onNotify("An industry with this name already exists");
      return;
    }

    const created: EditableIndustry = {
      id: `ind-${Date.now()}`,
      slug: cleanSlug,
      name: cleanName,
      cardSubtitle:
        newSubtitle.trim() || `Immersive VR safety & operations training for ${cleanName}.`,
      navIcon: newNavIcon,
      heroBadge: `${cleanName.toUpperCase()} · VR & XR`,
      heroTitle: `Immersive Safety & Operations for ${cleanName}`,
      heroSubtitle: `Standardize high-risk SOPs and emergency response across ${cleanName}.`,
      heroBody: `Equip ${cleanName} teams with repeatable, 1:1 VR simulations that eliminate live operational risk while generating audit-ready scorecards.`,
      heroCtaLabel: "BOOK SECTOR DEMO",
      heroImageUrl: "/images/industries/card-power.png",
      kpis: DEFAULT_KPIS.map((k) => ({ ...k })),
      modules: makeDefaultModules(cleanName),
      featuredCaseStudyIds: [],
      featuredLinkRecordIds: {},
      steps: makeDefaultSteps(cleanName),
      demoBadge: "PILOT DEPLOYMENT BLUEPRINT",
      demoTitle: `${cleanName} XR Training Pods`,
      demoHighlights: "100% Offline Ready • Multi-User Ready • SCORM Sync",
      demoBullets: [...DEFAULT_BULLETS],
      demoCta: "Schedule Sector Demo",
    };

    setIndustries((prev) => [...prev, created]);
    setActiveSlug(created.slug);
    setSubTab("hero");
    setNewName("");
    setNewSubtitle("");
    setNewNavIcon("building");
    setAddOpen(false);
    onNotify(`Created ${cleanName} — edit all sections & click Save & Publish`);
  };

  /** Ensure the parent `industries` document exists in MongoDB and return its ObjectId. */
  const ensureIndustrySaved = async (): Promise<{ id: string; queued: boolean }> => {
    const payload = {
      slug: current.slug,
      name: current.name,
      cardSubtitle: current.cardSubtitle || current.heroSubtitle || current.name,
      navIcon: current.navIcon || getDefaultIndustryIconKey(current.slug),
      cardImageId: current.heroImageId ?? null,
      heroBadge: current.heroBadge,
      heroTitle: current.heroTitle,
      heroSubtitle: current.heroSubtitle,
      heroBody: current.heroBody,
      heroCtaLabel: current.heroCtaLabel,
      heroImageId: current.heroImageId ?? null,
      kpisJson: current.kpis,
      status: "published",
      isActive: true,
    };
    const res = isMongoId(current.id)
      ? await cmsUpdate("industries", current.id, payload)
      : await cmsCreate("industries", payload);
    const savedId = res.record?.id ? String(res.record.id) : current.id;
    if (savedId !== current.id) {
      updateCurrent({ id: savedId });
    }
    return { id: savedId, queued: res.mode === "queued" };
  };

  const handleSave = async () => {
    if (!liveMode) {
      if (roleView === "editor") {
        onSubmitDraft({
          section: "Industries",
          action: "Edit",
          title: `${current.name} — Full Page Update`,
          summary: `Updated ${subTab} for ${current.name}.`,
        });
      } else {
        onNotify(`Published ${current.name} updates`);
      }
      return;
    }

    setSaving(true);
    try {
      const { id: industryId, queued: indQueued } = await ensureIndustrySaved();
      let queued = indQueued;

      if (!isMongoId(industryId)) {
        // Editor queued a brand-new industry draft — child records wait for approval
        onSubmitDraft({
          section: "Industries",
          action: "New",
          title: `New Industry: ${current.name}`,
          summary: `Submitted /industries/${current.slug} for Admin review.`,
        });
        return;
      }

      if (subTab === "modules") {
        const nextMods = [...current.modules];
        for (let i = 0; i < nextMods.length; i++) {
          const m = nextMods[i];
          const payload = {
            industryId,
            badgeTag: m.badgeTag,
            title: m.title,
            shortDesc: m.shortDesc,
            durationTime: m.durationTime,
            imageId: m.imageId ?? null,
            sortOrder: i,
            isActive: true,
          };
          const res = isMongoId(m.id)
            ? await cmsUpdate("industry_training_portfolio", m.id, payload)
            : await cmsCreate("industry_training_portfolio", payload);
          if (res.record?.id && !isMongoId(m.id)) {
            nextMods[i] = { ...m, id: String(res.record.id) };
          }
          if (res.mode === "queued") queued = true;
        }
        updateCurrent({ modules: nextMods });
      } else if (subTab === "case-studies") {
        const nextLinks = { ...current.featuredLinkRecordIds };
        // Delete unlinked records
        for (const [csId, linkId] of Object.entries(nextLinks)) {
          if (!current.featuredCaseStudyIds.includes(csId) && isMongoId(linkId)) {
            const res = await cmsDelete("industry_featured_case_studies", linkId);
            if (res.mode === "queued") queued = true;
            delete nextLinks[csId];
          }
        }
        // Create newly selected links (works for both default slugs and MongoDB-backed studies)
        for (let i = 0; i < current.featuredCaseStudyIds.length; i++) {
          const csKey = current.featuredCaseStudyIds[i];
          const option = caseStudyOptions.find((c) => c.id === csKey || c.slug === csKey);
          const storedKey = option ? (isMongoId(option.id) ? option.id : option.slug) : csKey;
          if (!nextLinks[csKey] && !nextLinks[storedKey]) {
            const res = await cmsCreate("industry_featured_case_studies", {
              industryId,
              caseStudyId: storedKey,
              sortOrder: i,
            });
            if (res.record?.id) nextLinks[csKey] = String(res.record.id);
            if (res.mode === "queued") queued = true;
          }
        }
        updateCurrent({ featuredLinkRecordIds: nextLinks });
      } else if (subTab === "compliance") {
        const nextSteps = [...current.steps];
        for (let i = 0; i < nextSteps.length; i++) {
          const st = nextSteps[i];
          const payload = {
            industryId,
            titleMain: `How We Deploy for ${current.name}`,
            stepNumber: st.stepNumber,
            title: st.title,
            description: st.description,
            sortOrder: i,
            isActive: true,
          };
          const res = isMongoId(st.id)
            ? await cmsUpdate("industry_compliance_steps", st.id, payload)
            : await cmsCreate("industry_compliance_steps", payload);
          if (res.record?.id && !isMongoId(st.id)) {
            nextSteps[i] = { ...st, id: String(res.record.id) };
          }
          if (res.mode === "queued") queued = true;
        }

        const demoPayload = {
          industryId,
          badgeText: current.demoBadge,
          cardTitle: current.demoTitle,
          highlightTags: current.demoHighlights,
          bulletPoints: current.demoBullets.filter((b) => b.trim().length > 0),
          ctaLabel: current.demoCta,
          isActive: true,
        };
        const demoRes =
          current.demoCardId && isMongoId(current.demoCardId)
            ? await cmsUpdate("industry_compliance_demo_card", current.demoCardId, demoPayload)
            : await cmsCreate("industry_compliance_demo_card", demoPayload);
        if (demoRes.mode === "queued") queued = true;

        updateCurrent({
          steps: nextSteps,
          demoCardId: demoRes.record?.id ? String(demoRes.record.id) : current.demoCardId,
        });
      }

      if (queued) {
        onSubmitDraft({
          section: "Industries",
          action: "Edit",
          title: `${current.name} — Updated ${subTab}`,
          summary: `Queued updates for /industries/${current.slug}.`,
        });
      } else {
        onNotify(`Published ${current.name} (${subTab}) to MongoDB`);
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to save industry");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCurrent = async () => {
    if (industries.length <= 1) {
      onNotify("At least one industry is required");
      setConfirmDelete(false);
      return;
    }
    try {
      if (liveMode && isMongoId(current.id)) {
        await cmsDelete("industries", current.id);
      }
      const next = industries.filter((i) => i.slug !== current.slug);
      setIndustries(next);
      setActiveSlug(next[0].slug);
      setConfirmDelete(false);
      onNotify(`Deleted ${current.name}`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to delete industry");
    }
  };

  const validFeaturedIds = current.featuredCaseStudyIds.filter((fid) =>
    caseStudyOptions.some((cs) => cs.id === fid || cs.slug === fid),
  );
  const selectedCaseStudies = caseStudyOptions.filter(
    (cs) => validFeaturedIds.includes(cs.id) || validFeaturedIds.includes(cs.slug),
  );

  const subTabs: { id: IndustrySubTab; label: string }[] = [
    { id: "hero", label: "Hero & KPIs" },
    { id: "modules", label: `VR Modules (${current.modules.length}/4)` },
    { id: "case-studies", label: `Case Studies (${selectedCaseStudies.length}/2)` },
    { id: "compliance", label: "Compliance & Demo Card" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2.5 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-14 text-xs text-[#94a3b8]">
        <Loader2 className="h-4 w-4 animate-spin text-[#22d3ee]" />
        <span>Loading Industries content...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <input
        ref={heroImgRef}
        type="file"
        accept="image/*,video/*"
        onChange={handleHeroImagePick}
        className="hidden"
      />
      <input
        ref={moduleImgRef}
        type="file"
        accept="image/*"
        onChange={handleModuleImagePick}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Industries</h1>
          <p className="mt-1 text-sm text-[#94a3b8]">
            Edit every section of an industry page or add a new sector — updates reflect live in the
            Navbar and on `/industries/[slug]`.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#314170] bg-[#0f162e] px-3.5 py-2 text-xs font-medium text-white transition hover:border-[#22d3ee]"
          >
            <Plus className="h-3.5 w-3.5 text-[#22d3ee]" />
            Add Industry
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
            onClick={handleSave}
            className="btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {saving ? "Saving..." : roleView === "editor" ? "Submit Draft" : "Save & Publish"}
          </button>
        </div>
      </div>

      {/* Industry Selector */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#1e2949] pb-4">
        {industries.map((s) => (
          <button
            key={s.slug}
            type="button"
            onClick={() => {
              setActiveSlug(s.slug);
              setConfirmDelete(false);
            }}
            className={cn(
              "cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
              s.slug === current.slug
                ? "border-[#22d3ee] bg-[#22d3ee]/15 text-[#22d3ee]"
                : "border-[#1e2949] bg-[#0b1129] text-[#94a3b8] hover:text-white",
            )}
          >
            {s.name}
          </button>
        ))}
      </div>

      {/* Section Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {subTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={cn(
                "cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-medium transition",
                subTab === t.id
                  ? "bg-[#131d41] text-white"
                  : "text-[#94a3b8] hover:bg-[#0f162e] hover:text-white",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {confirmDelete ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleDeleteCurrent}
              className="cursor-pointer rounded-lg bg-[#f43f5e] px-3 py-1.5 text-xs font-semibold text-white"
            >
              Confirm Delete
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="cursor-pointer rounded-lg border border-[#1e2949] bg-[#060a1b] px-3 py-1.5 text-xs text-[#94a3b8]"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#1e2949] bg-[#060a1b] px-3 py-1.5 text-xs text-[#94a3b8] transition hover:border-[#f43f5e]/50 hover:text-[#fda4af]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete Industry
          </button>
        )}
      </div>

      {/* SUB-TAB 1: HERO & KPIS */}
      {subTab === "hero" && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-6">
            <p className="text-xs text-[#94a3b8]">
              Live route: <span className="text-[#22d3ee]">/industries/{current.slug}</span>
            </p>

            {/* Navbar Dropdown Icon Picker */}
            <div className="mt-4">
              <p className="text-xs text-[#94a3b8]">Navbar Dropdown Icon</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {INDUSTRY_ICON_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const activeKey = current.navIcon || getDefaultIndustryIconKey(current.slug);
                  const selected = activeKey === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => updateCurrent({ navIcon: opt.key })}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-medium transition",
                        selected
                          ? "border-[#22d3ee] bg-[#22d3ee]/15 text-[#22d3ee]"
                          : "border-[#1e2949] bg-[#060a1b] text-[#94a3b8] hover:border-[#314170] hover:text-white",
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="mt-4 grid gap-5 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="text-xs text-[#94a3b8]">Hero Photo / Video</p>
                <p className="mt-0.5 text-[11px] text-[#22d3ee]">
                  {formatSpecHint(IMAGE_SPECS.industryHero)} · MP4/WebM supported
                </p>
                <button
                  type="button"
                  onClick={() => heroImgRef.current?.click()}
                  className="group relative mt-1.5 aspect-[16/9] w-full cursor-pointer overflow-hidden rounded-xl border border-[#1e2949] bg-[#060a1b]"
                >
                  {/\.(mp4|webm|mov)(\?|$)/i.test(current.heroImageUrl) ? (
                    <video
                      src={current.heroImageUrl}
                      muted
                      loop
                      playsInline
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={current.heroImageUrl}
                      alt={current.name}
                      className="h-full w-full object-cover transition group-hover:scale-105"
                    />
                  )}
                  <span className="absolute inset-0 flex items-center justify-center gap-1.5 bg-black/55 text-xs font-medium text-white opacity-0 transition group-hover:opacity-100">
                    <Upload className="h-3.5 w-3.5 text-[#22d3ee]" />
                    Upload Photo / Video
                  </span>
                </button>
                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setHeroPickerOpen(true)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#1e2949] bg-[#060a1b] px-3 py-1.5 text-xs font-medium text-[#cbd5e1] transition hover:border-[#22d3ee] hover:text-white"
                  >
                    <FolderOpen className="h-3.5 w-3.5 text-[#22d3ee]" />
                    Pick from Media Library
                  </button>
                  {current.heroImageUrl && !/\.(mp4|webm|mov)(\?|$)/i.test(current.heroImageUrl) && (
                    <button
                      type="button"
                      title="Crop current hero image"
                      onClick={() =>
                        setCropSession({
                          src: current.heroImageUrl,
                          isObjectUrl: false,
                          fileName: `${current.slug || "industry"}-hero.webp`,
                          preset: presetFromSpec(IMAGE_SPECS.industryHero),
                          target: { kind: "hero" },
                        })
                      }
                      className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-[#a855f7]/40 bg-[#a855f7]/10 px-2.5 py-1.5 text-xs font-medium text-[#d8b4fe] transition hover:border-[#a855f7]"
                    >
                      <Crop className="h-3.5 w-3.5" />
                      Crop
                    </button>
                  )}
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-8">
                <label className="flex flex-col gap-1">
                  <span className="text-xs text-[#94a3b8]">Industry Name</span>
                  <input
                    type="text"
                    value={current.name}
                    onChange={(e) => updateCurrent({ name: e.target.value })}
                    className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs text-[#94a3b8]">Hero Badge</span>
                  <input
                    type="text"
                    value={current.heroBadge}
                    onChange={(e) => updateCurrent({ heroBadge: e.target.value })}
                    className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="text-xs text-[#94a3b8]">Hero Headline</span>
                  <input
                    type="text"
                    value={current.heroTitle}
                    onChange={(e) => updateCurrent({ heroTitle: e.target.value })}
                    className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="text-xs text-[#94a3b8]">Hero Subtitle</span>
                  <input
                    type="text"
                    value={current.heroSubtitle}
                    onChange={(e) => updateCurrent({ heroSubtitle: e.target.value })}
                    className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="text-xs text-[#94a3b8]">Hero Description</span>
                  <textarea
                    rows={2}
                    value={current.heroBody}
                    onChange={(e) => updateCurrent({ heroBody: e.target.value })}
                    className="rounded-xl border border-[#1e2949] bg-[#060a1b] p-3 text-xs leading-relaxed text-[#cbd5e1] focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="text-xs text-[#94a3b8]">Primary Button Text</span>
                  <input
                    type="text"
                    value={current.heroCtaLabel}
                    onChange={(e) => updateCurrent({ heroCtaLabel: e.target.value })}
                    className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-6">
            <h2 className="text-sm font-semibold text-white">Key Metrics (4 KPIs)</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {current.kpis.map((kpi, idx) => (
                <div
                  key={idx}
                  className="space-y-2 rounded-xl border border-[#1e2949] bg-[#060a1b] p-3"
                >
                  <input
                    type="text"
                    value={kpi.value}
                    onChange={(e) =>
                      updateCurrent({
                        kpis: current.kpis.map((k, i) =>
                          i === idx ? { ...k, value: e.target.value } : k,
                        ),
                      })
                    }
                    placeholder="Value"
                    className="h-8 w-full rounded-lg border border-[#1e2949] bg-[#0b1129] px-2.5 text-sm font-bold text-[#22d3ee] focus:border-[#22d3ee] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={kpi.label}
                    onChange={(e) =>
                      updateCurrent({
                        kpis: current.kpis.map((k, i) =>
                          i === idx ? { ...k, label: e.target.value } : k,
                        ),
                      })
                    }
                    placeholder="Label"
                    className="h-8 w-full rounded-lg border border-[#1e2949] bg-[#0b1129] px-2.5 text-xs text-white focus:border-[#22d3ee] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={kpi.subtext}
                    onChange={(e) =>
                      updateCurrent({
                        kpis: current.kpis.map((k, i) =>
                          i === idx ? { ...k, subtext: e.target.value } : k,
                        ),
                      })
                    }
                    placeholder="Subtext"
                    className="h-8 w-full rounded-lg border border-[#1e2949] bg-[#0b1129] px-2.5 text-[11px] text-[#94a3b8] focus:border-[#22d3ee] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: SECTOR VR MODULES (Pick from HSE Training Modules only) */}
      {subTab === "modules" && (
        <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-white">
                VR Modules Shown on {current.name} Page
              </h2>
              <p className="mt-0.5 text-xs text-[#94a3b8]">
                Select up to 4 modules from your existing VR Safety Training library (
                {current.modules.length}/4 selected). Manage or create new modules in the VR Safety
                Training tab.
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {hseModuleOptions.map((opt) => {
              const existingMod = current.modules.find(
                (m) => m.title.trim().toLowerCase() === opt.title.trim().toLowerCase(),
              );
              const selected = Boolean(existingMod);
              const atLimit = !selected && current.modules.length >= 4;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={async () => {
                    if (existingMod) {
                      if (liveMode && isMongoId(existingMod.id)) {
                        await cmsDelete("industry_training_portfolio", existingMod.id).catch(
                          () => {},
                        );
                      }
                      updateCurrent({
                        modules: current.modules.filter(
                          (m) => m.title.trim().toLowerCase() !== opt.title.trim().toLowerCase(),
                        ),
                      });
                    } else {
                      if (current.modules.length >= 4) {
                        onNotify("Maximum 4 VR modules can be selected per industry");
                        return;
                      }
                      updateCurrent({
                        modules: [
                          ...current.modules,
                          {
                            id: `mod-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                            badgeTag: opt.badgeTag,
                            title: opt.title,
                            shortDesc: opt.shortDesc,
                            durationTime: opt.durationTime,
                            imageId: opt.imageId ?? null,
                            imageUrl: opt.imageUrl,
                          },
                        ],
                      });
                    }
                  }}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-left transition",
                    selected
                      ? "border-[#22d3ee] bg-[#22d3ee]/10"
                      : atLimit
                        ? "border-[#1e2949] bg-[#060a1b] opacity-50"
                        : "border-[#1e2949] bg-[#060a1b] hover:border-[#314170]",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={opt.imageUrl}
                    alt={opt.title}
                    className="h-14 w-20 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#22d3ee]">
                      {opt.badgeTag}
                    </p>
                    <p className="mt-0.5 truncate text-xs font-semibold text-white">{opt.title}</p>
                    <p className="mt-0.5 truncate text-[11px] text-[#94a3b8]">{opt.durationTime}</p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold",
                      selected
                        ? "bg-[#22d3ee]/20 text-[#22d3ee]"
                        : "border border-[#1e2949] bg-[#0f162e] text-[#94a3b8]",
                    )}
                  >
                    {selected ? "Selected" : "Select"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: RELATED CASE STUDIES */}
      {subTab === "case-studies" && (
        <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5">
          <h2 className="text-sm font-semibold text-white">
            Case Studies Shown on {current.name} Page
          </h2>
          <p className="mt-0.5 text-xs text-[#94a3b8]">
            Select up to 2 case studies shown under “Proven {current.name} Deployments” (
            {selectedCaseStudies.length}/2 selected).
          </p>
          <div className="mt-4 space-y-2.5">
            {caseStudyOptions.map((cs) => {
              const selected =
                validFeaturedIds.includes(cs.id) || validFeaturedIds.includes(cs.slug);
              const atLimit = !selected && selectedCaseStudies.length >= 2;
              return (
                <div
                  key={cs.id}
                  className={cn(
                    "flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 transition",
                    selected
                      ? "border-[#22d3ee]/40 bg-[#0d1734]"
                      : atLimit
                        ? "border-[#1e2949] bg-[#060a1b] opacity-55"
                        : "border-[#1e2949] bg-[#060a1b]",
                  )}
                >
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cs.coverImageUrl}
                      alt={cs.heading}
                      className="h-12 w-16 rounded-lg object-cover"
                    />
                    <div>
                      <p className="text-sm font-medium text-white">{cs.heading}</p>
                      <p className="text-xs text-[#94a3b8]">{cs.eyebrowBadge}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const cleanCurrent = validFeaturedIds;
                      if (!selected && selectedCaseStudies.length >= 2) {
                        onNotify("Maximum 2 case studies can be selected per industry");
                        return;
                      }
                      updateCurrent({
                        featuredCaseStudyIds: selected
                          ? cleanCurrent.filter((id) => id !== cs.id && id !== cs.slug)
                          : [...cleanCurrent, cs.id],
                      });
                    }}
                    className={cn(
                      "cursor-pointer rounded-full border px-3.5 py-1 text-xs font-medium transition",
                      selected
                        ? "border-[#22d3ee]/50 bg-[#22d3ee]/15 text-[#22d3ee]"
                        : "border-[#1e2949] bg-[#0f162e] text-[#64748b] hover:text-white",
                    )}
                  >
                    {selected ? "Selected ✓" : "Add to Sector"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: COMPLIANCE STEPS & DEMO CARD */}
      {subTab === "compliance" && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">
                How We Deploy for {current.name} (Steps)
              </h2>
              <button
                type="button"
                onClick={() =>
                  updateCurrent({
                    steps: [
                      ...current.steps,
                      {
                        id: `st-${Date.now()}`,
                        stepNumber: String(current.steps.length + 1).padStart(2, "0"),
                        title: "New Step",
                        description: "Describe this deployment step.",
                      },
                    ],
                  })
                }
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#314170] bg-[#0f162e] px-3 py-1.5 text-xs text-white hover:border-[#22d3ee]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Step
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {current.steps.map((st) => (
                <div
                  key={st.id}
                  className="grid gap-2.5 rounded-xl border border-[#1e2949] bg-[#060a1b] p-3.5 sm:grid-cols-12"
                >
                  <input
                    type="text"
                    value={st.stepNumber}
                    onChange={(e) =>
                      updateCurrent({
                        steps: current.steps.map((s) =>
                          s.id === st.id ? { ...s, stepNumber: e.target.value } : s,
                        ),
                      })
                    }
                    className="h-9 rounded-lg border border-[#1e2949] bg-[#0b1129] px-2.5 text-center text-xs font-bold text-[#22d3ee] sm:col-span-2"
                  />
                  <input
                    type="text"
                    value={st.title}
                    onChange={(e) =>
                      updateCurrent({
                        steps: current.steps.map((s) =>
                          s.id === st.id ? { ...s, title: e.target.value } : s,
                        ),
                      })
                    }
                    className="h-9 rounded-lg border border-[#1e2949] bg-[#0b1129] px-3 text-xs font-semibold text-white sm:col-span-4"
                  />
                  <input
                    type="text"
                    value={st.description}
                    onChange={(e) =>
                      updateCurrent({
                        steps: current.steps.map((s) =>
                          s.id === st.id ? { ...s, description: e.target.value } : s,
                        ),
                      })
                    }
                    className="h-9 rounded-lg border border-[#1e2949] bg-[#0b1129] px-3 text-xs text-[#cbd5e1] sm:col-span-5"
                  />
                  <div className="flex justify-end sm:col-span-1">
                    <button
                      type="button"
                      onClick={async () => {
                        if (liveMode && isMongoId(st.id)) {
                          await cmsDelete("industry_compliance_steps", st.id).catch(() => {});
                        }
                        updateCurrent({
                          steps: current.steps.filter((s) => s.id !== st.id),
                        });
                      }}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#0b1129] text-[#94a3b8] hover:text-[#fda4af]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-6">
            <h2 className="text-sm font-semibold text-white">Sector Demo Card</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-[#94a3b8]">Badge Label</span>
                <input
                  type="text"
                  value={current.demoBadge}
                  onChange={(e) => updateCurrent({ demoBadge: e.target.value })}
                  className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-[#94a3b8]">Button Text</span>
                <input
                  type="text"
                  value={current.demoCta}
                  onChange={(e) => updateCurrent({ demoCta: e.target.value })}
                  className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="text-xs text-[#94a3b8]">Card Heading</span>
                <input
                  type="text"
                  value={current.demoTitle}
                  onChange={(e) => updateCurrent({ demoTitle: e.target.value })}
                  className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="text-xs text-[#94a3b8]">Key Highlights</span>
                <input
                  type="text"
                  value={current.demoHighlights}
                  onChange={(e) => updateCurrent({ demoHighlights: e.target.value })}
                  className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
                />
              </label>

              <div className="space-y-2 sm:col-span-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#94a3b8]">Checklist Bullet Points</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateCurrent({ demoBullets: [...current.demoBullets, "New highlight point"] })
                    }
                    className="text-xs font-medium text-[#22d3ee] hover:underline"
                  >
                    + Add Bullet
                  </button>
                </div>
                {current.demoBullets.map((b, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={b}
                      onChange={(e) =>
                        updateCurrent({
                          demoBullets: current.demoBullets.map((item, i) =>
                            i === idx ? e.target.value : item,
                          ),
                        })
                      }
                      className="h-9 flex-1 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3 text-xs text-white focus:border-[#22d3ee] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateCurrent({
                          demoBullets: current.demoBullets.filter((_, i) => i !== idx),
                        })
                      }
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#1e2949] bg-[#060a1b] text-[#94a3b8] hover:text-[#fda4af]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add New Industry Modal */}
      {addOpen && (
        <div
          onClick={() => setAddOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#314170] bg-[#0b1129] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#1e2949] px-5 py-3.5">
              <p className="text-sm font-semibold text-white">Add New Industry</p>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setAddOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#060a1b] text-[#cbd5e1] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateIndustry} className="space-y-4 p-5">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-[#94a3b8]">Industry Name</span>
                <input
                  required
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Aviation & Aerospace"
                  className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white placeholder:text-[#64748b] focus:border-[#22d3ee] focus:outline-none"
                />
                {newName.trim() && (
                  <span className="text-[11px] text-[#94a3b8]">
                    URL: <span className="text-[#22d3ee]">/industries/{slugify(newName)}</span>
                  </span>
                )}
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-[#94a3b8]">Short Tagline (optional)</span>
                <input
                  type="text"
                  value={newSubtitle}
                  onChange={(e) => setNewSubtitle(e.target.value)}
                  placeholder="e.g. Hangar safety, ramp operations & aircraft MRO VR."
                  className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white placeholder:text-[#64748b] focus:border-[#22d3ee] focus:outline-none"
                />
              </label>

              <div className="flex flex-col gap-1.5">
                <span className="text-xs text-[#94a3b8]">Navbar Dropdown Icon</span>
                <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-5">
                  {INDUSTRY_ICON_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const selected = newNavIcon === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setNewNavIcon(opt.key)}
                        title={opt.label}
                        className={cn(
                          "flex cursor-pointer flex-col items-center gap-1 rounded-xl border px-2 py-2 text-[10px] transition",
                          selected
                            ? "border-[#22d3ee] bg-[#22d3ee]/15 text-[#22d3ee]"
                            : "border-[#1e2949] bg-[#060a1b] text-[#94a3b8] hover:border-[#314170] hover:text-white",
                        )}
                      >
                        <Icon className="h-4 w-4" />
                        <span className="truncate">{opt.label.split(" ")[0]}</span>
                      </button>
                    );
                  })}
                </div>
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
                  Create Industry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <MediaPickerModal
        open={heroPickerOpen}
        onClose={() => setHeroPickerOpen(false)}
        defaultFolder="industries"
        recommendedSpec={IMAGE_SPECS.industryHero}
        onSelect={(asset) => {
          updateCurrent({ heroImageUrl: asset.imageUrl, heroImageId: asset.id });
          onNotify(`Selected "${asset.title}" from Media Library`);
        }}
      />

      {cropSession && (
        <ImageCropModal
          open={Boolean(cropSession)}
          imageSrc={cropSession.src}
          fileName={cropSession.fileName}
          preset={cropSession.preset}
          onClose={closeCropSession}
          onConfirm={async (croppedFile) => {
            const target = cropSession.target;
            if (target.kind === "hero") await uploadHeroFile(croppedFile);
            else await uploadModuleFile(croppedFile, target.id);
            closeCropSession();
          }}
        />
      )}

      {/* Full Live Preview Modal */}
      <PagePreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={`${current.name} — Full Page Preview`}
        livePath={`/industries/${current.slug}`}
      >
        <div className="text-white">
          {/* Full-Bleed Hero Preview */}
          <div className="relative overflow-hidden border-b border-[#1e2949] bg-[#060a1f] p-6 sm:p-10">
            {/\.(mp4|webm|mov)(\?|$)/i.test(current.heroImageUrl) ? (
              <video
                src={current.heroImageUrl}
                autoPlay
                muted
                loop
                playsInline
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={current.heroImageUrl}
                alt={current.name}
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#060a1f]/95 via-[#060a1f]/80 to-[#060a1f]/30" />
            <div className="relative z-10 max-w-xl">
              <p className="text-xs text-[#cbd5e1]">
                Home / Industries / <span className="text-[#22d3ee]">{current.name}</span>
              </p>
              <span className="mt-3 inline-block rounded-full border border-[#314170] bg-[#080d25]/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#22d3ee]">
                {current.heroBadge}
              </span>
              <h2 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">
                {current.heroTitle}
              </h2>
              <p className="mt-2 text-sm font-medium text-[#22d3ee]">{current.heroSubtitle}</p>
              <p className="mt-2 text-xs leading-relaxed text-[#e2e8f0]">{current.heroBody}</p>
              <span className="btn-primary mt-5 inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold uppercase text-white">
                {current.heroCtaLabel} <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>

          <div className="space-y-10 p-6 sm:p-8">

          {/* 4 KPIs */}
          <div className="grid gap-4 border-y border-[#1e2949] py-6 sm:grid-cols-2 lg:grid-cols-4">
            {current.kpis.map((k, i) => (
              <div key={i} className="border-l-2 border-[#314170] pl-4">
                <p className="text-2xl font-bold text-white">{k.value}</p>
                <p className="mt-0.5 text-xs font-semibold text-[#22d3ee]">{k.label}</p>
                <p className="mt-0.5 text-[11px] text-[#94a3b8]">{k.subtext}</p>
              </div>
            ))}
          </div>

          {/* VR Modules */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[1.6px] text-[#e11d9a]">
              SECTOR TRAINING PORTFOLIO
            </p>
            <h3 className="mt-1.5 text-xl font-bold">Critical {current.name} VR Modules</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {current.modules.map((m) => (
                <div
                  key={m.id}
                  className="overflow-hidden rounded-2xl border border-[#2b3656] bg-[#0f162e]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.imageUrl} alt={m.title} className="h-28 w-full object-cover" />
                  <div className="p-3.5">
                    <span className="text-[9px] font-semibold uppercase text-[#22d3ee]">
                      {m.badgeTag}
                    </span>
                    <h4 className="mt-1 text-xs font-bold text-white">{m.title}</h4>
                    <p className="mt-1 text-[11px] text-[#94a3b8]">{m.shortDesc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Case Studies */}
          {selectedCaseStudies.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[1.6px] text-[#22d3ee]">
                {current.name.toUpperCase()} CASE STUDIES
              </p>
              <h3 className="mt-1.5 text-xl font-bold">Proven {current.name} Deployments</h3>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {selectedCaseStudies.map((cs) => (
                  <div
                    key={cs.id}
                    className="overflow-hidden rounded-2xl border border-[#2b3656] bg-[#0f162e]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={cs.coverImageUrl} alt={cs.heading} className="h-36 w-full object-cover" />
                    <div className="p-4">
                      <p className="text-sm font-bold text-white">{cs.heading}</p>
                      <p className="mt-1 text-xs text-[#94a3b8]">{cs.summary}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Compliance + Demo Card */}
          <div className="grid gap-6 rounded-2xl border border-[#2b3656] bg-[#0b1129] p-6 md:grid-cols-12">
            <div className="space-y-3 md:col-span-7">
              <p className="text-[10px] font-semibold uppercase tracking-[1.6px] text-[#22d3ee]">
                IMPLEMENTATION &amp; COMPLIANCE
              </p>
              <h3 className="text-xl font-bold">How We Deploy for {current.name}</h3>
              {current.steps.map((s) => (
                <div key={s.id}>
                  <p className="text-xs font-bold text-[#22d3ee]">
                    {s.stepNumber} {s.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#cbd5e1]">{s.description}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-col justify-between rounded-2xl border border-[#314170] bg-[#0f162e] p-5 md:col-span-5">
              <div>
                <span className="inline-block rounded-full border border-[#314170] bg-[#080d25] px-2.5 py-0.5 text-[10px] font-semibold text-[#e11d9a]">
                  {current.demoBadge}
                </span>
                <h4 className="mt-3 text-lg font-bold text-white">{current.demoTitle}</h4>
                <p className="mt-1.5 text-xs text-[#22d3ee]">{current.demoHighlights}</p>
                <ul className="mt-4 space-y-2 text-xs text-[#cbd5e1]">
                  {current.demoBullets.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#22d3ee]" />
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
              <span className="btn-primary mt-5 inline-flex w-fit items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold uppercase text-white">
                {current.demoCta} <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
          </div>
        </div>
      </PagePreviewModal>
    </div>
  );
}
