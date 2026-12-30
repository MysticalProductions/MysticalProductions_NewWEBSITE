"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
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

type CaseSubTab = "hero" | "challenge-solution" | "highlights" | "tech-cta";

interface HighlightItem {
  id: string;
  title: string;
  imageId?: string | null;
  imageUrl: string;
}

interface PageKpiItem {
  value: string;
  label: string;
  subtext: string;
}

const INITIAL_CS_PAGE_KPIS: PageKpiItem[] = [
  {
    value: "30+",
    label: "Enterprise Deployments",
    subtext: "Across refineries, substations & industrial plants",
  },
  {
    value: "1,200+",
    label: "Workers Certified",
    subtext: "Standardized VR safety & SOP readiness",
  },
  {
    value: "82%",
    label: "Faster Onboarding",
    subtext: "Compared to traditional classroom briefings",
  },
  {
    value: "0",
    label: "Live Site Exposure",
    subtext: "High-consequence hazard drills safely in VR",
  },
];

const INITIAL_CS_PAGE_HERO: EditablePageHero = {
  title: "Real Scenarios. Safer Decisions. Measurable Impact.",
  subtitle: "How High-Risk Enterprises Cut Incidents and Accelerate Readiness.",
  description:
    "Explore field-proven VR safety, LOTO, and digital twin deployments across Power & Utilities, Oil & Gas, Manufacturing, and Government & Defense.",
  mediaType: "image",
  mediaUrl: "",
  mediaId: null,
};

interface TechItem {
  name: string;
  imageUrl?: string | null;
}

function toTechItems(list: unknown): TechItem[] {
  if (!Array.isArray(list)) return [];
  return list
    .map((item): TechItem | null => {
      if (typeof item === "string" && item.trim()) return { name: item.trim(), imageUrl: null };
      if (item && typeof item === "object" && "name" in item) {
        const obj = item as { name?: unknown; imageUrl?: unknown };
        const name = String(obj.name ?? "").trim();
        return name ? { name, imageUrl: obj.imageUrl ? String(obj.imageUrl) : null } : null;
      }
      return null;
    })
    .filter((x): x is TechItem => x !== null);
}

interface EditableCaseStudy {
  id: string;
  slug: string;
  clientName: string;
  industryName: string;
  moduleTag: string;
  eyebrowBadge: string;
  heading: string;
  summary: string;
  cardTags: string;
  coverImageId?: string | null;
  coverImageUrl: string;
  heroVideoId?: string | null;
  heroVideoUrl?: string | null;
  metaPlatform: string;
  metaTimeline: string;
  metaRegion: string;
  isHeroFeatured: boolean;
  overviewBody: string;
  targetWorkforce: string;
  projectType: string;
  projectYear: number;
  challenges: string[];
  solutions: string[];
  highlights: HighlightItem[];
  techStack: TechItem[];
  ctaTitle: string;
  ctaSubtitle: string;
  ctaButtonLabel: string;
}

const DEFAULT_HIGHLIGHTS: HighlightItem[] = [
  {
    id: "hl-1",
    title: "Tactile LOTO Isolation",
    imageUrl: "/images/case-studies/cs-loto.png",
  },
  {
    id: "hl-2",
    title: "1:1 Facility Digital Twin",
    imageUrl: "/images/industries/card-power.png",
  },
  {
    id: "hl-3",
    title: "Arc-Flash PPE Grading",
    imageUrl: "/images/hse/video-preview.png",
  },
  {
    id: "hl-4",
    title: "SCORM & Shift Dashboard",
    imageUrl: "/images/hse/hero-viewport.png",
  },
];

const INITIAL_STUDIES: EditableCaseStudy[] = [
  {
    id: "cs-1",
    slug: "tata-power-loto-vr",
    clientName: "Tata Power",
    industryName: "Power & Utilities",
    moduleTag: "LOTO & Electrical",
    eyebrowBadge: "POWER & UTILITIES · TATA POWER",
    heading: "High-Risk Electrical & LOTO Substation VR",
    summary:
      "Standardizing 132kV substation LOTO, breaker racking, and arc-flash safety across 18 live distribution sites.",
    cardTags: "LOTO & Electrical · 18+ Sites",
    coverImageUrl: "/images/case-studies/cs-loto.png",
    metaPlatform: "Standalone VR, Plant Kiosks, LMS",
    metaTimeline: "12 Weeks",
    metaRegion: "India (18 Sites)",
    isHeroFeatured: true,
    overviewBody:
      "Tata Power required standardized, zero-risk high-voltage LOTO and arc-flash training across 18 substations without shutting down energized bays. Mystical Productions built a 1:1 digital twin VR training suite deployed on standalone headsets with automated SCORM scorecards.",
    targetWorkforce: "Substation Engineers & Technicians",
    projectType: "VR Safety + Digital Twin",
    projectYear: 2025,
    challenges: [
      "Live 132kV substation bays cannot be shut down for routine training.",
      "Manual paper LOTO sign-offs lacked objective step-by-step audit trails.",
      "High onboarding times for newly hired electrical maintenance crews.",
      "Inconsistent arc-flash PPE verification across regional plants.",
    ],
    solutions: [
      "Built a 1:1 132kV substation digital twin with realistic switchgear physics.",
      "Implemented step-by-step tactile LOTO lock, tag & zero-energy voltage verification.",
      "Added automated PPE grading & mistake telemetry exported via SCORM 1.2.",
      "Deployed 18+ offline-ready VR training kiosks across distribution hubs.",
    ],
    highlights: DEFAULT_HIGHLIGHTS,
    techStack: toTechItems([
      "Unity XR",
      "OpenXR",
      "Standalone VR",
      "SCORM 1.2 / xAPI",
      "3D CAD Twin",
      "C# Physics",
      "Kiosk Mode",
      "Analytics Hub",
    ]),
    ctaTitle: "Need Substation or High-Voltage VR Training?",
    ctaSubtitle: "Deploy 1:1 electrical safety & LOTO simulations across your sites in weeks.",
    ctaButtonLabel: "REQUEST SIMILAR DEPLOYMENT",
  },
  {
    id: "cs-2",
    slug: "oil-gas-confined-space-loto",
    clientName: "Oil & Gas",
    industryName: "Oil & Gas",
    moduleTag: "Confined Space",
    eyebrowBadge: "OIL & GAS · REFINERIES & PIPELINES",
    heading: "Refinery Confined Space & Gas Safety VR",
    summary:
      "Multi-user H2S gas detection, confined space permit-to-work, and emergency shutdown drills for refinery crews.",
    cardTags: "Confined Space · H2S Drills",
    coverImageUrl: "/images/industries/card-oil-gas.png",
    metaPlatform: "Standalone VR, Multi-User LAN",
    metaTimeline: "10 Weeks",
    metaRegion: "India & Middle East",
    isHeroFeatured: false,
    overviewBody:
      "Refinery turnaround crews face high-consequence H2S and confined-space entry risks. Mystical delivered multi-user VR drills covering LEL/O2 gas testing, purge verification, and standby rescue.",
    targetWorkforce: "Refinery & Pipeline Crews",
    projectType: "Multi-User HSE VR",
    projectYear: 2025,
    challenges: [
      "High risk of H2S and oxygen-deficiency incidents in vessel entries.",
      "Turnaround contractors needed rapid pre-entry safety certification.",
      "Physical gas-leak mockups were expensive and hard to repeat.",
    ],
    solutions: [
      "Simulated realistic LEL/O2/H2S gas detector readings and alarm thresholds.",
      "Built multi-role drills for entrants, standby attendants, and rescue leads.",
      "Automated contractor pass/fail certification before site badge issuance.",
    ],
    highlights: DEFAULT_HIGHLIGHTS,
    techStack: toTechItems([
      "Unity XR",
      "OpenXR",
      "Multi-User Sync",
      "SCORM / LMS",
      "Gas Physics",
      "Spatial Audio",
      "Offline Mode",
      "Supervisor Tablet",
    ]),
    ctaTitle: "Deploy Refinery & Confined Space VR Drills",
    ctaSubtitle: "Certify turnaround crews faster with zero operational downtime.",
    ctaButtonLabel: "REQUEST SIMILAR DEPLOYMENT",
  },
  {
    id: "cs-3",
    slug: "manufacturing-machine-guarding",
    clientName: "Manufacturing",
    industryName: "Manufacturing",
    moduleTag: "Machine Guarding",
    eyebrowBadge: "MANUFACTURING · AUTOMOTIVE PLANT",
    heading: "Assembly Line Machine Guarding & LOTO VR",
    summary:
      "Shop-floor robotic cell isolation, conveyor safety, and multilingual operator induction across multi-shift plants.",
    cardTags: "Machine Guarding · Shop Floor",
    coverImageUrl: "/images/industries/card-manufacturing.png",
    metaPlatform: "Standalone VR, Multilingual",
    metaTimeline: "8 Weeks",
    metaRegion: "India (6 Plants)",
    isHeroFeatured: false,
    overviewBody:
      "Multi-shift automotive plants needed faster, language-agnostic safety induction for robotic welding cells and press lines. Mystical deployed portable VR induction stations across 6 plants.",
    targetWorkforce: "Line Operators & Maintenance Teams",
    projectType: "Plant Safety Induction VR",
    projectYear: 2025,
    challenges: [
      "High operator turnover required continuous shop-floor safety induction.",
      "Language barriers reduced retention of classroom SOP briefings.",
      "Robotic cell interlock bypasses caused near-miss incidents.",
    ],
    solutions: [
      "Built visual-first, multilingual VR induction modules with voice guidance.",
      "Simulated pneumatic bleed-down, interlock checks, and press-line LOTO.",
      "Reduced new-hire safety induction time by 60% across all shifts.",
    ],
    highlights: DEFAULT_HIGHLIGHTS,
    techStack: toTechItems([
      "Unity XR",
      "OpenXR",
      "Multilingual VO",
      "Standalone VR",
      "CAD Import",
      "SCORM 1.2",
      "Shift Reports",
      "Kiosk UI",
    ]),
    ctaTitle: "Standardize Multi-Plant Safety Induction in VR",
    ctaSubtitle: "Cut onboarding time and eliminate shop-floor lockout errors.",
    ctaButtonLabel: "REQUEST SIMILAR DEPLOYMENT",
  },
  {
    id: "cs-4",
    slug: "defense-cbrn-readiness-pods",
    clientName: "Defense & Govt",
    industryName: "Government & Defense",
    moduleTag: "CBRN & Fire",
    eyebrowBadge: "GOVERNMENT & DEFENSE · AIR-GAPPED",
    heading: "Air-Gapped CBRN, Fire & Command VR Pods",
    summary:
      "A ruggedized, 100% on-premise multi-user VR platform built for rapid disaster command, hazardous CBRN decontamination, and urban emergency coordination in zero-internet environments.",
    cardTags: "CBRN & Fire · Air-Gapped LAN",
    coverImageUrl: "/images/industries/card-defense.png",
    metaPlatform: "Air-Gapped Multi-User LAN Pods",
    metaTimeline: "16 Weeks",
    metaRegion: "Protected Installations",
    isHeroFeatured: false,
    overviewBody:
      "Defense units and municipal emergency teams required high-realism CBRN and disaster coordination training without external cloud dependencies. Mystical Productions delivered LAN-synced multi-user VR tactical pods capable of running complex scenario branching completely offline.",
    targetWorkforce: "CBRN & Command Squads",
    projectType: "Multi-User Tactical Sim",
    projectYear: 2025,
    challenges: [
      "Strict security mandates forbid external cloud or internet sync.",
      "Live CBRN & urban disaster drills are costly and hard to repeat.",
      "Commanders needed multi-role coordination across responders.",
      "After-action reviews lacked synchronized 3D playback.",
    ],
    solutions: [
      "Engineered 100% air-gapped LAN multi-user server architecture.",
      "Modeled CBRN suit checks, hazmat zones & decon choreography.",
      "Created instructor console to inject live weather & threat triggers.",
      "Added full After-Action Review replay & timestamped scoring.",
    ],
    highlights: DEFAULT_HIGHLIGHTS,
    techStack: toTechItems([
      "Unity Netcode",
      "Local LAN Sync",
      "Air-Gapped Linux",
      "OpenXR",
      "Scenario Director UI",
      "3D City GIS",
      "Replay Engine",
      "Rugged Cases",
    ]),
    ctaTitle: "Looking for Air-Gapped Defense or Emergency VR Pods?",
    ctaSubtitle:
      "Deploy secure, multi-user tactical and disaster-response simulators tailored to your operational doctrine.",
    ctaButtonLabel: "REQUEST SIMILAR DEPLOYMENT",
  },
  {
    id: "cs-5",
    slug: "infrastructure-height-crane-vr",
    clientName: "Metro & Highway EPC Consortium",
    industryName: "Infrastructure & EPC",
    moduleTag: "Work at Height",
    eyebrowBadge: "INFRASTRUCTURE & EPC · METRO & VIADUCTS",
    heading: "Elevated Viaduct Work-at-Height & Heavy Crane Rigging VR",
    summary:
      "Standardized scaffold rigging, twin-lanyard fall arrest, and tower-crane blind-lift signaling across active metro viaduct sites.",
    cardTags: "Work at Height · Crane Rigging · 12 Sites",
    coverImageUrl: "/images/industries/card-infra.png",
    metaPlatform: "Standalone VR, Site Training Vans",
    metaTimeline: "10 Weeks",
    metaRegion: "India (12 Metro Corridors)",
    isHeroFeatured: false,
    overviewBody:
      "Built portable VR training stations deployed directly inside site induction vans so elevated-work crews and riggers master anchor inspection, wind-load protocols, and crane hand signals before climbing.",
    targetWorkforce: "Riggers, Scaffolders & Site Supervisors",
    projectType: "Portable Field VR Safety",
    projectYear: 2025,
    challenges: [
      "High migrant contractor turnover required rapid daily safety qualification.",
      "Improper lanyard tie-off and scaffold gaps caused recurring audit findings.",
      "Tower-crane blind lifts lacked safe ways to drill rigger-operator signaling.",
      "Active viaduct sites could not spare crane time for hands-on training.",
    ],
    solutions: [
      "Recreated elevated metro piers with realistic wind sway and drop zones.",
      "Enforced 100% tie-off, harness buckle, and anchor-point inspection steps.",
      "Built multi-role crane lift drills with standard hand & radio signals.",
      "Shipped rugged offline VR kits running inside mobile site induction vans.",
    ],
    highlights: DEFAULT_HIGHLIGHTS,
    techStack: toTechItems([
      "Unity XR",
      "OpenXR",
      "Standalone VR",
      "C# Physics",
      "Multilingual VO",
      "SCORM 1.2",
      "Offline Kiosk",
      "Analytics Hub",
    ]),
    ctaTitle: "Deploy Portable VR Safety Across Your EPC Sites",
    ctaSubtitle: "Certify height-work and rigging teams faster with zero live risk.",
    ctaButtonLabel: "REQUEST SIMILAR DEPLOYMENT",
  },
  {
    id: "cs-6",
    slug: "pharma-cleanroom-gmp-vr",
    clientName: "Sterile Biopharma Manufacturing",
    industryName: "Pharma & Healthcare",
    moduleTag: "Fire & Chemical",
    eyebrowBadge: "PHARMA & HEALTHCARE · CLEANROOM GMP",
    heading: "ISO-5 Cleanroom Gowning, Aseptic SOP & Solvent Spill VR",
    summary:
      "Accelerated sterile gowning qualification, bioreactor batch-changeover SOPs, and chemical spill response without consuming cleanroom consumables.",
    cardTags: "Aseptic GMP · Chemical Spill · 4 Facilities",
    coverImageUrl: "/images/industries/card-pharma.png",
    metaPlatform: "Standalone VR, Enterprise LMS",
    metaTimeline: "9 Weeks",
    metaRegion: "India & EU Export Plants",
    isHeroFeatured: false,
    overviewBody:
      "Delivered sterile-suite VR twins enabling pharma operators to practice ISO-5 gowning sequences, laminar-flow handling, and solvent-bay spill containment before entering live cleanrooms.",
    targetWorkforce: "Cleanroom Operators & QA Technicians",
    projectType: "GMP & Lab Safety VR",
    projectYear: 2025,
    challenges: [
      "Live cleanroom walkthroughs risked batch contamination and gown waste.",
      "Strict FDA/EU GMP audits demanded step-level operator qualification logs.",
      "Solvent-bay chemical spills were impossible to rehearse safely on site.",
      "New hires took weeks to qualify for aseptic transfer operations.",
    ],
    solutions: [
      "Built a 1:1 ISO-5 cleanroom airlock and sterile transfer VR environment.",
      "Tracked glove touchpoints, gown sequence errors, and laminar-flow discipline.",
      "Added interactive solvent spill containment, SDS lookup, and eyewash drills.",
      "Integrated xAPI qualification records directly into the QA training LMS.",
    ],
    highlights: DEFAULT_HIGHLIGHTS,
    techStack: toTechItems([
      "Unity XR",
      "OpenXR",
      "Standalone VR",
      "xAPI Telemetry",
      "SCORM 1.2",
      "3D CAD Twin",
      "Spatial Audio",
      "QA Dashboard",
    ]),
    ctaTitle: "Accelerate GMP & Cleanroom Readiness in VR",
    ctaSubtitle: "Qualify sterile-suite operators faster with zero batch risk.",
    ctaButtonLabel: "REQUEST SIMILAR DEPLOYMENT",
  },
];

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function CaseStudiesCmsView({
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
  const [studies, setStudies] = useState<EditableCaseStudy[]>(INITIAL_STUDIES);
  const [selectedSlug, setSelectedSlug] = useState(INITIAL_STUDIES[0].slug);
  const [subTab, setSubTab] = useState<CaseSubTab>("hero");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [liveMode, setLiveMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [pageHero, setPageHero] = useState<EditablePageHero>(INITIAL_CS_PAGE_HERO);
  const [pageKpis, setPageKpis] = useState<PageKpiItem[]>(INITIAL_CS_PAGE_KPIS);
  const [kpiRecordId, setKpiRecordId] = useState<string | null>(null);
  const [savingKpis, setSavingKpis] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<
    { kind: "cover" } | { kind: "highlight"; id: string } | { kind: "tech"; index: number } | null
  >(null);
  const [cropSession, setCropSession] = useState<{
    src: string;
    isObjectUrl: boolean;
    fileName: string;
    preset: CropPreset;
    rawFile?: File;
    target:
      | { kind: "cover" }
      | { kind: "highlight"; id: string }
      | { kind: "tech"; index: number };
  } | null>(null);

  const closeCropSession = () => {
    setCropSession((prev) => {
      if (prev?.isObjectUrl) URL.revokeObjectURL(prev.src);
      return null;
    });
  };

  // Add modal state
  const [newHeading, setNewHeading] = useState("");
  const [newClient, setNewClient] = useState("");
  const [newIndustry, setNewIndustry] = useState("Power & Utilities");
  const [newModuleTag, setNewModuleTag] = useState("LOTO & Electrical");

  const coverImgRef = useRef<HTMLInputElement>(null);
  const highlightImgRef = useRef<HTMLInputElement>(null);
  const highlightTargetRef = useRef<string | null>(null);
  const techImgRef = useRef<HTMLInputElement>(null);
  const techTargetIdxRef = useRef<number | null>(null);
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
      cmsList("case_studies"),
      cmsList("case_study_highlights"),
      cmsList("page_kpis"),
      fetchMediaAssets(),
    ]).then(([dbStudies, dbHighlights, dbKpis, mediaRows]) => {
      if (!active || dbStudies === null) return;
      setLiveMode(true);

      const mediaMap = new Map<string, string>();
      for (const m of mediaRows ?? []) {
        const url = m.imageUrl || m.videoUrl;
        if (url) mediaMap.set(m.id, url);
      }

      const csKpiDoc = (dbKpis ?? []).find((r) => String(r.pageKey) === "case_studies");
      if (csKpiDoc) {
        setKpiRecordId(String(csKpiDoc.id));
        if (Array.isArray(csKpiDoc.kpisJson) && csKpiDoc.kpisJson.length > 0) {
          setPageKpis(
            (csKpiDoc.kpisJson as Record<string, unknown>[]).slice(0, 4).map((k) => ({
              value: String(k.value ?? ""),
              label: String(k.label ?? ""),
              subtext: String(k.subtext ?? k.sub ?? ""),
            })),
          );
        }
        if (csKpiDoc.heroJson && typeof csKpiDoc.heroJson === "object") {
          const h = csKpiDoc.heroJson as Record<string, unknown>;
          const mId = h.mediaId ? String(h.mediaId) : null;
          setPageHero({
            title: String(h.title || INITIAL_CS_PAGE_HERO.title),
            subtitle: String(h.subtitle ?? INITIAL_CS_PAGE_HERO.subtitle),
            description: String(h.description ?? INITIAL_CS_PAGE_HERO.description),
            mediaType: h.mediaType === "video" ? "video" : "image",
            mediaUrl: (mId && mediaMap.get(mId)) || String(h.mediaUrl ?? ""),
            mediaId: mId,
          });
        }
      }

      if (dbStudies.length === 0) return;

      setStudies((prev) => {
        const bySlug = new Map(prev.map((s) => [s.slug, s]));
        for (const r of dbStudies) {
          const slug = String(r.slug ?? "");
          if (!slug) continue;
          if (r.isActive === false) {
            bySlug.delete(slug);
            continue;
          }
          const id = String(r.id);
          const existing = bySlug.get(slug);
          const coverId = r.coverImageId ? String(r.coverImageId) : null;
          const videoId = r.heroVideoId ? String(r.heroVideoId) : null;
          const eyebrow = String(r.eyebrowBadge || existing?.eyebrowBadge || "ENTERPRISE · STUDY");

          const studyHighlights = (dbHighlights ?? [])
            .filter((h) => String(h.caseStudyId) === id)
            .sort((a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0))
            .map((h) => {
              const imgId = h.imageId ? String(h.imageId) : null;
              return {
                id: String(h.id),
                title: String(h.title ?? ""),
                imageId: imgId,
                imageUrl: (imgId && mediaMap.get(imgId)) || "/images/case-studies/cs-loto.png",
              };
            });

          bySlug.set(slug, {
            id,
            slug,
            clientName: String(r.clientName ?? existing?.clientName ?? "Client"),
            industryName: eyebrow.split("·")[0]?.trim() || existing?.industryName || "Enterprise",
            moduleTag: String(r.moduleTag ?? existing?.moduleTag ?? "VR Safety"),
            eyebrowBadge: eyebrow,
            heading: String(r.heading ?? existing?.heading ?? slug),
            summary: String(r.summary ?? existing?.summary ?? ""),
            cardTags: String(r.cardTags ?? existing?.cardTags ?? ""),
            coverImageId: coverId,
            coverImageUrl:
              (coverId && mediaMap.get(coverId)) ||
              existing?.coverImageUrl ||
              "/images/case-studies/cs-loto.png",
            heroVideoId: videoId,
            heroVideoUrl: (videoId && mediaMap.get(videoId)) || null,
            metaPlatform: String(r.metaPlatform ?? existing?.metaPlatform ?? ""),
            metaTimeline: String(r.metaTimeline ?? existing?.metaTimeline ?? ""),
            metaRegion: String(r.metaRegion ?? existing?.metaRegion ?? ""),
            isHeroFeatured: Boolean(r.isHeroFeatured),
            overviewBody: String(r.overviewBody || existing?.overviewBody || ""),
            targetWorkforce: String(r.targetWorkforce || existing?.targetWorkforce || ""),
            projectType: String(r.projectType || existing?.projectType || ""),
            projectYear: Number(r.projectYear ?? existing?.projectYear ?? 2025),
            challenges:
              Array.isArray(r.challengesJson) && r.challengesJson.length > 0
                ? (r.challengesJson as string[])
                : existing?.challenges ?? [],
            solutions:
              Array.isArray(r.solutionsJson) && r.solutionsJson.length > 0
                ? (r.solutionsJson as string[])
                : existing?.solutions ?? [],
            highlights:
              studyHighlights.length > 0
                ? studyHighlights
                : existing?.highlights ?? DEFAULT_HIGHLIGHTS,
            techStack:
              Array.isArray(r.techStackJson) && r.techStackJson.length > 0
                ? toTechItems(r.techStackJson)
                : existing?.techStack ?? [],
            ctaTitle: String(r.ctaTitle || existing?.ctaTitle || ""),
            ctaSubtitle: String(r.ctaSubtitle || existing?.ctaSubtitle || ""),
            ctaButtonLabel: String(
              r.ctaButtonLabel || existing?.ctaButtonLabel || "REQUEST SIMILAR DEPLOYMENT",
            ),
          });
        }
        const nextList = Array.from(bySlug.values());
        if (nextList.length > 0) {
          setSelectedSlug((cur) =>
            nextList.some((item) => item.slug === cur) ? cur : nextList[0].slug,
          );
        }
        return nextList;
      });
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const current = studies.find((s) => s.slug === selectedSlug) ?? studies[0];

  const updateCurrent = (patch: Partial<EditableCaseStudy>) => {
    setStudies((prev) =>
      prev.map((item) => (item.slug === current.slug ? { ...item, ...patch } : item)),
    );
  };

  const uploadCoverFile = async (file: File) => {
    const isVideo = file.type.startsWith("video/");

    if (liveMode) {
      try {
        onNotify(`Uploading ${file.name} to S3...`);
        const { asset, publicUrl } = await uploadFileToS3(
          file,
          "case_study",
          `${current.clientName} ${isVideo ? "Hero Video" : "Cover"}`,
        );
        if (isVideo) {
          updateCurrent({ heroVideoUrl: publicUrl, heroVideoId: asset.id });
          onNotify("Uploaded case study hero video to S3");
        } else {
          updateCurrent({
            coverImageUrl: publicUrl,
            coverImageId: asset.id,
            heroVideoId: null,
            heroVideoUrl: null,
          });
          onNotify("Uploaded case study cover to S3");
        }
      } catch (err) {
        onNotify(err instanceof Error ? err.message : "Upload failed");
      }
      return;
    }

    const url = URL.createObjectURL(file);
    objectUrlsRef.current.push(url);
    if (isVideo) {
      updateCurrent({ heroVideoUrl: url });
      onNotify("Updated hero video");
    } else {
      updateCurrent({ coverImageUrl: url, heroVideoUrl: null, heroVideoId: null });
      onNotify("Updated cover image");
    }
  };

  const handleCoverPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.type.startsWith("video/")) {
      await uploadCoverFile(file);
      return;
    }
    const src = URL.createObjectURL(file);
    setCropSession((prev) => {
      if (prev?.isObjectUrl) URL.revokeObjectURL(prev.src);
      return {
        src,
        isObjectUrl: true,
        fileName: file.name,
        preset: presetFromSpec(IMAGE_SPECS.caseStudyCover),
        rawFile: file,
        target: { kind: "cover" },
      };
    });
  };

  const uploadHighlightFile = async (file: File, hlId: string) => {
    if (liveMode) {
      try {
        onNotify(`Uploading ${file.name} to S3...`);
        const { asset, publicUrl } = await uploadFileToS3(file, "case_study", file.name);
        updateCurrent({
          highlights: current.highlights.map((h) =>
            h.id === hlId ? { ...h, imageUrl: publicUrl, imageId: asset.id } : h,
          ),
        });
        onNotify("Uploaded highlight image to S3");
      } catch (err) {
        onNotify(err instanceof Error ? err.message : "Upload failed");
      }
      return;
    }

    const url = URL.createObjectURL(file);
    objectUrlsRef.current.push(url);
    updateCurrent({
      highlights: current.highlights.map((h) => (h.id === hlId ? { ...h, imageUrl: url } : h)),
    });
    onNotify("Updated highlight image");
  };

  const handleHighlightImgPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const hlId = highlightTargetRef.current;
    e.target.value = "";
    if (!file || !hlId) return;
    const src = URL.createObjectURL(file);
    setCropSession((prev) => {
      if (prev?.isObjectUrl) URL.revokeObjectURL(prev.src);
      return {
        src,
        isObjectUrl: true,
        fileName: file.name,
        preset: presetFromSpec(IMAGE_SPECS.caseStudyHighlight),
        rawFile: file,
        target: { kind: "highlight", id: hlId },
      };
    });
  };

  const uploadTechFile = async (file: File, idx: number) => {
    if (liveMode) {
      try {
        onNotify(`Uploading ${file.name} to S3...`);
        const { publicUrl } = await uploadFileToS3(file, "case_study", file.name);
        updateCurrent({
          techStack: current.techStack.map((t, i) =>
            i === idx ? { ...t, imageUrl: publicUrl } : t,
          ),
        });
        onNotify("Uploaded tech logo to S3");
      } catch (err) {
        onNotify(err instanceof Error ? err.message : "Upload failed");
      }
      return;
    }

    const url = URL.createObjectURL(file);
    objectUrlsRef.current.push(url);
    updateCurrent({
      techStack: current.techStack.map((t, i) => (i === idx ? { ...t, imageUrl: url } : t)),
    });
    onNotify("Updated tech logo");
  };

  const handleTechImgPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const idx = techTargetIdxRef.current;
    e.target.value = "";
    if (!file || idx === null) return;
    const src = URL.createObjectURL(file);
    setCropSession((prev) => {
      if (prev?.isObjectUrl) URL.revokeObjectURL(prev.src);
      return {
        src,
        isObjectUrl: true,
        fileName: file.name,
        preset: presetFromSpec(IMAGE_SPECS.techLogo),
        rawFile: file,
        target: { kind: "tech", index: idx },
      };
    });
  };

  const handleCreateStudy = (e: FormEvent) => {
    e.preventDefault();
    const cleanHeading = newHeading.trim();
    const cleanClient = newClient.trim() || "Enterprise Client";
    const cleanSlug = slugify(cleanHeading);
    if (!cleanHeading || !cleanSlug) return;
    if (studies.some((s) => s.slug === cleanSlug)) {
      onNotify("A case study with this title already exists");
      return;
    }

    const created: EditableCaseStudy = {
      id: `cs-${Date.now()}`,
      slug: cleanSlug,
      clientName: cleanClient,
      industryName: newIndustry.trim() || "Enterprise",
      moduleTag: newModuleTag.trim() || "VR Safety",
      eyebrowBadge: `${(newIndustry.trim() || "ENTERPRISE").toUpperCase()} · ${cleanClient.toUpperCase()}`,
      heading: cleanHeading,
      summary: `Immersive VR deployment for ${cleanClient} addressing high-risk operational safety.`,
      cardTags: `${newModuleTag.trim() || "VR Safety"} · ${cleanClient}`,
      coverImageUrl: "/images/case-studies/cs-loto.png",
      metaPlatform: "Standalone VR, LMS",
      metaTimeline: "10 Weeks",
      metaRegion: "India",
      isHeroFeatured: false,
      overviewBody: `${cleanClient} partnered with Mystical Productions to deliver repeatable, zero-risk VR training with objective audit scoring.`,
      targetWorkforce: "Field & Plant Teams",
      projectType: "VR Safety Simulation",
      projectYear: 2025,
      challenges: ["High-risk live environment blocked hands-on rehearsal."],
      solutions: ["Delivered 1:1 standalone VR simulations with automated SCORM scoring."],
      highlights: DEFAULT_HIGHLIGHTS.map((h, i) => ({ ...h, id: `hl-${Date.now()}-${i}` })),
      techStack: toTechItems(["Unity XR", "OpenXR", "Standalone VR", "SCORM 1.2"]),
      ctaTitle: `Need ${newIndustry.trim() || "Enterprise"} VR Training?`,
      ctaSubtitle: "Book a live walkthrough tailored to your facility SOPs.",
      ctaButtonLabel: "REQUEST SIMILAR DEPLOYMENT",
    };

    setStudies((prev) => [...prev, created]);
    setSelectedSlug(created.slug);
    setSubTab("hero");
    setNewHeading("");
    setNewClient("");
    setAddOpen(false);
    onNotify(`Created "${cleanHeading}" — edit details & click Save & Publish`);
  };

  const handleSavePageKpis = async () => {
    if (!liveMode) {
      if (roleView === "editor") {
        onSubmitDraft({
          section: "Case Studies",
          action: "Edit",
          title: "Case Studies Main Page KPIs",
          summary: "Updated 4 KPIs on /case-studies.",
        });
      } else {
        onNotify("Updated Case Studies main page KPIs");
      }
      return;
    }

    setSavingKpis(true);
    try {
      const payload = {
        pageKey: "case_studies",
        kpisJson: pageKpis.map((k) => ({
          value: k.value.trim() || "—",
          label: k.label.trim() || "Metric",
          subtext: k.subtext.trim(),
        })),
        heroJson: {
          title: pageHero.title.trim() || INITIAL_CS_PAGE_HERO.title,
          subtitle: pageHero.subtitle.trim(),
          description: pageHero.description.trim(),
          mediaType: pageHero.mediaType,
          mediaUrl: pageHero.mediaUrl.trim(),
          mediaId: pageHero.mediaId && isMongoId(pageHero.mediaId) ? pageHero.mediaId : null,
        },
      };
      const res =
        kpiRecordId && isMongoId(kpiRecordId)
          ? await cmsUpdate("page_kpis", kpiRecordId, payload)
          : await cmsCreate("page_kpis", payload);
      if (res.record?.id && !kpiRecordId) {
        setKpiRecordId(String(res.record.id));
      }
      if (res.mode === "queued") {
        onSubmitDraft({
          section: "Case Studies",
          action: "Edit",
          title: "Case Studies Main Page KPIs",
          summary: "Queued 4 KPI updates for /case-studies.",
        });
      } else {
        onNotify("Published Case Studies Hero & KPIs to /case-studies");
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to save KPIs");
    } finally {
      setSavingKpis(false);
    }
  };

  const handleSave = async () => {
    if (!liveMode) {
      if (roleView === "editor") {
        onSubmitDraft({
          section: "Case Studies",
          action: "Edit",
          title: `${current.clientName} — Case Study Update`,
          summary: `Updated ${subTab} for ${current.heading}.`,
        });
      } else {
        onNotify(`Published ${current.clientName} case study`);
      }
      return;
    }

    setSaving(true);
    setSaveError(null);
    try {
      const cleanClient = current.clientName.trim() || "Enterprise Client";
      const cleanHeading = current.heading.trim() || cleanClient;
      const cleanSlug = slugify(current.slug || cleanHeading) || `case-study-${Date.now()}`;
      const cleanIndustry = current.industryName.trim() || "Enterprise";
      const cleanEyebrow =
        current.eyebrowBadge.trim() ||
        `${cleanIndustry.toUpperCase()} · ${cleanClient.toUpperCase()}`;
      const cleanYear = Math.min(2100, Math.max(2000, Math.round(Number(current.projectYear) || 2025)));

      const payload = {
        slug: cleanSlug,
        moduleTag: current.moduleTag.trim() || "VR Safety",
        clientName: cleanClient,
        eyebrowBadge: cleanEyebrow,
        heading: cleanHeading,
        summary: current.summary.trim() || `Immersive VR deployment for ${cleanClient}.`,
        coverImageId: current.coverImageId && isMongoId(current.coverImageId) ? current.coverImageId : null,
        heroVideoId: current.heroVideoId && isMongoId(current.heroVideoId) ? current.heroVideoId : null,
        cardTags: current.cardTags.trim(),
        metaPlatform: current.metaPlatform.trim(),
        metaTimeline: current.metaTimeline.trim(),
        metaRegion: current.metaRegion.trim(),
        isHeroFeatured: current.isHeroFeatured,
        overviewBody: current.overviewBody,
        targetWorkforce: current.targetWorkforce.trim(),
        projectType: current.projectType.trim(),
        projectYear: cleanYear,
        challengesJson: current.challenges.filter((c) => c.trim().length > 0),
        solutionsJson: current.solutions.filter((s) => s.trim().length > 0),
        techStackJson: current.techStack
          .filter((t) => t.name.trim().length > 0)
          .map((t) => ({ name: t.name.trim(), imageUrl: t.imageUrl ?? null })),
        ctaTitle: current.ctaTitle,
        ctaSubtitle: current.ctaSubtitle,
        ctaButtonLabel: current.ctaButtonLabel.trim() || "REQUEST SIMILAR DEPLOYMENT",
        status: "published",
        isActive: true,
      };

      const res = isMongoId(current.id)
        ? await cmsUpdate("case_studies", current.id, payload)
        : await cmsCreate("case_studies", payload);

      const savedId = res.record?.id ? String(res.record.id) : current.id;
      let queued = res.mode === "queued";

      if (savedId !== current.id) {
        updateCurrent({ id: savedId });
      }

      if (subTab === "highlights" && isMongoId(savedId)) {
        const nextHighlights = [...current.highlights];
        for (let i = 0; i < nextHighlights.length; i++) {
          const h = nextHighlights[i];
          const hlPayload = {
            caseStudyId: savedId,
            title: h.title,
            imageId: h.imageId ?? null,
            sortOrder: i,
          };
          const hlRes = isMongoId(h.id)
            ? await cmsUpdate("case_study_highlights", h.id, hlPayload)
            : await cmsCreate("case_study_highlights", hlPayload);
          if (hlRes.record?.id && !isMongoId(h.id)) {
            nextHighlights[i] = { ...h, id: String(hlRes.record.id) };
          }
          if (hlRes.mode === "queued") queued = true;
        }
        updateCurrent({ highlights: nextHighlights });
      }

      if (queued) {
        onSubmitDraft({
          section: "Case Studies",
          action: "Edit",
          title: `${current.clientName} — Case Study Update`,
          summary: `Queued updates for /case-studies/${current.slug}.`,
        });
      } else {
        onNotify(`Published ${current.clientName} live at /case-studies/${current.slug}`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save case study";
      setSaveError(msg);
      onNotify(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCurrent = async () => {
    if (studies.length <= 1) {
      onNotify("At least one case study is required");
      setConfirmDelete(false);
      return;
    }
    try {
      if (liveMode) {
        if (isMongoId(current.id)) {
          // Soft-delete so built-in fallback slugs never resurrect after refresh
          await cmsUpdate("case_studies", current.id, { isActive: false });
        } else {
          // Check if a DB record for this slug already exists (stale client state)
          const latest = await cmsList("case_studies");
          const existing = (latest ?? []).find((r) => String(r.slug ?? "") === current.slug);
          if (existing?.id && isMongoId(String(existing.id))) {
            await cmsUpdate("case_studies", String(existing.id), { isActive: false });
          } else {
            // Persist an inactive tombstone record for built-in default studies
            await cmsCreate("case_studies", {
              slug: current.slug,
              moduleTag: current.moduleTag || "VR Safety",
              clientName: current.clientName || "Client",
              eyebrowBadge: current.eyebrowBadge || "ENTERPRISE · STUDY",
              heading: current.heading || current.slug,
              summary: current.summary || "Archived case study",
              isActive: false,
            });
          }
        }
      }
      const next = studies.filter((s) => s.slug !== current.slug);
      setStudies(next);
      setSelectedSlug(next[0].slug);
      setConfirmDelete(false);
      onNotify(`Deleted ${current.clientName} case study`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to delete case study");
    }
  };

  const subTabs: { id: CaseSubTab; label: string }[] = [
    { id: "hero", label: "Hero & Overview" },
    { id: "challenge-solution", label: "Challenge & Solution" },
    { id: "highlights", label: `Highlights (${current.highlights.length})` },
    { id: "tech-cta", label: "Tech Stack & CTA" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2.5 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-14 text-xs text-[#94a3b8]">
        <Loader2 className="h-4 w-4 animate-spin text-[#22d3ee]" />
        <span>Loading Case Studies...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <input
        ref={coverImgRef}
        type="file"
        accept="image/*,video/*"
        onChange={handleCoverPick}
        className="hidden"
      />
      <input
        ref={highlightImgRef}
        type="file"
        accept="image/*"
        onChange={handleHighlightImgPick}
        className="hidden"
      />
      <input
        ref={techImgRef}
        type="file"
        accept="image/*"
        onChange={handleTechImgPick}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Case Studies</h1>
          <p className="mt-1 text-sm text-[#94a3b8]">
            Edit every section of a case study or add a new deployment report.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#314170] bg-[#0f162e] px-3.5 py-2 text-xs font-medium text-white transition hover:border-[#22d3ee]"
          >
            <Plus className="h-3.5 w-3.5 text-[#22d3ee]" />
            Add Case Study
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

      {saveError && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#f43f5e]/40 bg-[#f43f5e]/10 px-4 py-3 text-xs text-[#fda4af]">
          <span>{saveError}</span>
          <button
            type="button"
            onClick={() => setSaveError(null)}
            className="cursor-pointer text-[#fda4af] hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Main Case Studies Page Hero Section */}
      <PageHeroEditorCard
        heading="Main Case Studies Page Hero"
        routePath="/case-studies"
        folder="case_study"
        hero={pageHero}
        liveMode={liveMode}
        onChange={setPageHero}
        onNotify={onNotify}
        headerAction={
          <button
            type="button"
            disabled={savingKpis}
            onClick={handleSavePageKpis}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#314170] bg-[#0f162e] px-3.5 py-1.5 text-xs font-semibold text-[#22d3ee] transition hover:border-[#22d3ee] disabled:opacity-60"
          >
            {savingKpis && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {savingKpis
              ? "Saving..."
              : roleView === "editor"
                ? "Submit Hero & KPIs Draft"
                : "Save Hero & KPIs"}
          </button>
        }
      />

      {/* Main Case Studies Page KPIs (4 Metrics) */}
      <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Main Case Studies Page KPIs (4 Metrics)
            </h2>
            <p className="mt-0.5 text-xs text-[#94a3b8]">
              Shown in the 4-column impact strip on <span className="text-[#22d3ee]">/case-studies</span>.
            </p>
          </div>
          <button
            type="button"
            disabled={savingKpis}
            onClick={handleSavePageKpis}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#314170] bg-[#0f162e] px-3.5 py-1.5 text-xs font-semibold text-[#22d3ee] transition hover:border-[#22d3ee] disabled:opacity-60"
          >
            {savingKpis && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {savingKpis ? "Saving..." : roleView === "editor" ? "Submit KPIs Draft" : "Save KPIs"}
          </button>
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
                placeholder="Value (e.g. 30+)"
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

      {/* Study Picker */}
      <div className="flex flex-wrap gap-2 border-b border-[#1e2949] pb-4">
        {studies.map((s) => (
          <button
            key={s.slug}
            type="button"
            onClick={() => {
              setSelectedSlug(s.slug);
              setConfirmDelete(false);
            }}
            className={cn(
              "cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
              s.slug === current.slug
                ? "border-[#22d3ee] bg-[#22d3ee]/15 text-[#22d3ee]"
                : "border-[#1e2949] bg-[#0b1129] text-[#94a3b8] hover:text-white",
            )}
          >
            {s.clientName}
          </button>
        ))}
      </div>

      {/* Sub-Tabs + Delete */}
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
            Delete Study
          </button>
        )}
      </div>

      {/* SUB-TAB 1: HERO & OVERVIEW */}
      {subTab === "hero" && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-[#94a3b8]">
                Live route: <span className="text-[#22d3ee]">/case-studies/{current.slug}</span>
              </p>
              <button
                type="button"
                onClick={() => updateCurrent({ isHeroFeatured: !current.isHeroFeatured })}
                className={cn(
                  "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition",
                  current.isHeroFeatured
                    ? "border-[#22d3ee]/50 bg-[#22d3ee]/15 text-[#22d3ee]"
                    : "border-[#1e2949] bg-[#060a1b] text-[#94a3b8]",
                )}
              >
                Hero Featured: {current.isHeroFeatured ? "Yes" : "No"}
              </button>
            </div>

            <div className="mt-4 grid gap-5 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="text-xs text-[#94a3b8]">Hero Photo / Video</p>
                <p className="mt-0.5 text-[11px] text-[#22d3ee]">
                  {formatSpecHint(IMAGE_SPECS.caseStudyCover)} · MP4/WebM supported
                </p>
                <button
                  type="button"
                  onClick={() => coverImgRef.current?.click()}
                  className="group relative mt-1.5 aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-xl border border-[#1e2949] bg-[#060a1b]"
                >
                  {current.heroVideoUrl ? (
                    <video
                      src={current.heroVideoUrl}
                      muted
                      loop
                      playsInline
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={current.coverImageUrl}
                      alt={current.heading}
                      className="h-full w-full object-cover transition group-hover:scale-105"
                    />
                  )}
                  <span className="absolute inset-0 flex items-center justify-center gap-1.5 bg-black/55 text-xs font-medium text-white opacity-0 transition group-hover:opacity-100">
                    <Upload className="h-3.5 w-3.5 text-[#22d3ee]" />
                    Upload Photo / Video
                  </span>
                </button>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPickerTarget({ kind: "cover" })}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#1e2949] bg-[#060a1b] px-3 py-1.5 text-xs font-medium text-[#cbd5e1] transition hover:border-[#22d3ee] hover:text-white"
                  >
                    <FolderOpen className="h-3.5 w-3.5 text-[#22d3ee]" />
                    Media Library
                  </button>
                  {!current.heroVideoUrl && current.coverImageUrl && (
                    <button
                      type="button"
                      title="Crop current cover image"
                      onClick={() =>
                        setCropSession({
                          src: current.coverImageUrl,
                          isObjectUrl: false,
                          fileName: `${current.slug || "case-study"}-cover.webp`,
                          preset: presetFromSpec(IMAGE_SPECS.caseStudyCover),
                          target: { kind: "cover" },
                        })
                      }
                      className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-[#a855f7]/40 bg-[#a855f7]/10 px-2.5 py-1.5 text-xs font-medium text-[#d8b4fe] transition hover:border-[#a855f7]"
                    >
                      <Crop className="h-3.5 w-3.5" />
                      Crop
                    </button>
                  )}
                  {current.heroVideoUrl && (
                    <button
                      type="button"
                      onClick={() => updateCurrent({ heroVideoUrl: null, heroVideoId: null })}
                      className="cursor-pointer rounded-lg border border-[#f43f5e]/40 bg-[#f43f5e]/10 px-2.5 py-1.5 text-[11px] font-medium text-[#fda4af] hover:bg-[#f43f5e]/20"
                    >
                      Use Photo
                    </button>
                  )}
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-8">
                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="text-xs text-[#94a3b8]">Headline</span>
                  <input
                    type="text"
                    value={current.heading}
                    onChange={(e) => updateCurrent({ heading: e.target.value })}
                    className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs text-[#94a3b8]">Industry</span>
                  <input
                    type="text"
                    value={current.industryName}
                    onChange={(e) => {
                      const nextInd = e.target.value;
                      updateCurrent({
                        industryName: nextInd,
                        eyebrowBadge: `${nextInd.toUpperCase()} · ${current.clientName.toUpperCase()}`,
                      });
                    }}
                    placeholder="e.g. Power & Utilities"
                    className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs text-[#94a3b8]">Client Name</span>
                  <input
                    type="text"
                    value={current.clientName}
                    onChange={(e) => updateCurrent({ clientName: e.target.value })}
                    className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs text-[#94a3b8]">Region</span>
                  <input
                    type="text"
                    value={current.metaRegion}
                    onChange={(e) => updateCurrent({ metaRegion: e.target.value })}
                    placeholder="e.g. India (18 Sites)"
                    className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs text-[#94a3b8]">Module Filter Tag</span>
                  <input
                    type="text"
                    value={current.moduleTag}
                    onChange={(e) => updateCurrent({ moduleTag: e.target.value })}
                    className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs text-[#94a3b8]">Top Eyebrow Badge</span>
                  <input
                    type="text"
                    value={current.eyebrowBadge}
                    onChange={(e) => updateCurrent({ eyebrowBadge: e.target.value })}
                    className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-xs text-white focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs text-[#94a3b8]">Card Tags</span>
                  <input
                    type="text"
                    value={current.cardTags}
                    onChange={(e) => updateCurrent({ cardTags: e.target.value })}
                    className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-xs text-white focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="text-xs text-[#94a3b8]">Short Summary</span>
                  <textarea
                    rows={2}
                    value={current.summary}
                    onChange={(e) => updateCurrent({ summary: e.target.value })}
                    className="rounded-xl border border-[#1e2949] bg-[#060a1b] p-3 text-xs text-[#cbd5e1] focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-6">
            <h2 className="text-sm font-semibold text-white">Metadata &amp; Project Overview</h2>
            <div className="mt-4 grid gap-3.5 sm:grid-cols-3">
              <label className="flex flex-col gap-1">
                <span className="text-xs text-[#94a3b8]">Platform</span>
                <input
                  type="text"
                  value={current.metaPlatform}
                  onChange={(e) => updateCurrent({ metaPlatform: e.target.value })}
                  className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3 text-xs text-white focus:border-[#22d3ee] focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs text-[#94a3b8]">Timeline</span>
                <input
                  type="text"
                  value={current.metaTimeline}
                  onChange={(e) => updateCurrent({ metaTimeline: e.target.value })}
                  className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3 text-xs text-white focus:border-[#22d3ee] focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs text-[#94a3b8]">Region</span>
                <input
                  type="text"
                  value={current.metaRegion}
                  onChange={(e) => updateCurrent({ metaRegion: e.target.value })}
                  className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3 text-xs text-white focus:border-[#22d3ee] focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs text-[#94a3b8]">Target Workforce</span>
                <input
                  type="text"
                  value={current.targetWorkforce}
                  onChange={(e) => updateCurrent({ targetWorkforce: e.target.value })}
                  className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3 text-xs text-white focus:border-[#22d3ee] focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs text-[#94a3b8]">Project Type</span>
                <input
                  type="text"
                  value={current.projectType}
                  onChange={(e) => updateCurrent({ projectType: e.target.value })}
                  className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3 text-xs text-white focus:border-[#22d3ee] focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs text-[#94a3b8]">Year</span>
                <input
                  type="number"
                  value={current.projectYear}
                  onChange={(e) => updateCurrent({ projectYear: Number(e.target.value) || 2025 })}
                  className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3 text-xs text-white focus:border-[#22d3ee] focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1 sm:col-span-3">
                <span className="text-xs text-[#94a3b8]">Project Overview Narrative</span>
                <textarea
                  rows={3}
                  value={current.overviewBody}
                  onChange={(e) => updateCurrent({ overviewBody: e.target.value })}
                  className="rounded-xl border border-[#1e2949] bg-[#060a1b] p-3 text-xs leading-relaxed text-[#cbd5e1] focus:border-[#22d3ee] focus:outline-none"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: CHALLENGE & SOLUTION */}
      {subTab === "challenge-solution" && (
        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#ec4899]">
                The Challenge
              </h2>
              <button
                type="button"
                onClick={() =>
                  updateCurrent({ challenges: [...current.challenges, "New challenge item"] })
                }
                className="text-xs font-medium text-[#22d3ee] hover:underline"
              >
                + Add
              </button>
            </div>
            <div className="mt-4 space-y-2.5">
              {current.challenges.map((c, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#f43f5e]/50 bg-[#f43f5e]/20 text-[10px] font-bold text-[#f43f5e]">
                    !
                  </span>
                  <input
                    type="text"
                    value={c}
                    onChange={(e) =>
                      updateCurrent({
                        challenges: current.challenges.map((item, i) =>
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
                        challenges: current.challenges.filter((_, i) => i !== idx),
                      })
                    }
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#060a1b] text-[#94a3b8] hover:text-[#fda4af]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#22d3ee]">
                Our Solution
              </h2>
              <button
                type="button"
                onClick={() =>
                  updateCurrent({ solutions: [...current.solutions, "New solution item"] })
                }
                className="text-xs font-medium text-[#22d3ee] hover:underline"
              >
                + Add
              </button>
            </div>
            <div className="mt-4 space-y-2.5">
              {current.solutions.map((s, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#22c55e]/50 bg-[#22c55e]/20 text-[10px] font-bold text-[#22c55e]">
                    ✓
                  </span>
                  <input
                    type="text"
                    value={s}
                    onChange={(e) =>
                      updateCurrent({
                        solutions: current.solutions.map((item, i) =>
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
                        solutions: current.solutions.filter((_, i) => i !== idx),
                      })
                    }
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#060a1b] text-[#94a3b8] hover:text-[#fda4af]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: PROJECT HIGHLIGHTS */}
      {subTab === "highlights" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-[#94a3b8]">
                Visual feature highlight cards shown on the Case Study page.
              </p>
              <p className="mt-0.5 text-[11px] text-[#22d3ee]">
                {formatSpecHint(IMAGE_SPECS.caseStudyHighlight)}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                updateCurrent({
                  highlights: [
                    ...current.highlights,
                    {
                      id: `hl-${Date.now()}`,
                      title: "New Highlight",
                      imageUrl: "/images/case-studies/cs-loto.png",
                    },
                  ],
                })
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#314170] bg-[#0f162e] px-3.5 py-2 text-xs font-medium text-white hover:border-[#22d3ee]"
            >
              <Plus className="h-3.5 w-3.5 text-[#22d3ee]" />
              Add Highlight
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {current.highlights.map((h) => (
              <div
                key={h.id}
                className="overflow-hidden rounded-2xl border border-[#1e2949] bg-[#0b1129]"
              >
                <button
                  type="button"
                  onClick={() => {
                    highlightTargetRef.current = h.id;
                    highlightImgRef.current?.click();
                  }}
                  className="group relative aspect-[16/9] w-full cursor-pointer overflow-hidden bg-[#060a1b]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={h.imageUrl}
                    alt={h.title}
                    className="h-full w-full object-cover transition group-hover:scale-105"
                  />
                  <span className="absolute inset-0 flex items-center justify-center gap-1.5 bg-black/55 text-xs font-medium text-white opacity-0 transition group-hover:opacity-100">
                    <Upload className="h-3.5 w-3.5 text-[#22d3ee]" />
                    Change Image
                  </span>
                </button>
                <div className="space-y-2.5 p-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPickerTarget({ kind: "highlight", id: h.id })}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#1e2949] bg-[#060a1b] px-2.5 py-1.5 text-[11px] font-medium text-[#cbd5e1] transition hover:border-[#22d3ee] hover:text-white"
                    >
                      <FolderOpen className="h-3 w-3 text-[#22d3ee]" />
                      Pick from Media Library
                    </button>
                    {h.imageUrl && (
                      <button
                        type="button"
                        title="Crop highlight image"
                        onClick={() =>
                          setCropSession({
                            src: h.imageUrl,
                            isObjectUrl: false,
                            fileName: `${h.title || "highlight"}.webp`,
                            preset: presetFromSpec(IMAGE_SPECS.caseStudyHighlight),
                            target: { kind: "highlight", id: h.id },
                          })
                        }
                        className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-[#a855f7]/40 bg-[#a855f7]/10 px-2.5 py-1.5 text-[11px] font-medium text-[#d8b4fe] transition hover:border-[#a855f7]"
                      >
                        <Crop className="h-3 w-3" />
                        Crop
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={h.title}
                      onChange={(e) =>
                        updateCurrent({
                          highlights: current.highlights.map((item) =>
                            item.id === h.id ? { ...item, title: e.target.value } : item,
                          ),
                        })
                      }
                      className="h-9 flex-1 rounded-lg border border-[#1e2949] bg-[#060a1b] px-3 text-sm font-semibold text-white focus:border-[#22d3ee] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        if (liveMode && isMongoId(h.id)) {
                          await cmsDelete("case_study_highlights", h.id).catch(() => {});
                        }
                        updateCurrent({
                          highlights: current.highlights.filter((item) => item.id !== h.id),
                        });
                      }}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#060a1b] text-[#94a3b8] hover:text-[#fda4af]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: TECH STACK & CTA */}
      {subTab === "tech-cta" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[#22d3ee]">Technologies Used</h2>
                <p className="mt-0.5 text-[11px] text-[#94a3b8]">
                  Click the square icon to upload or pick each logo.{" "}
                  <span className="text-[#22d3ee]">{formatSpecHint(IMAGE_SPECS.techLogo)}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateCurrent({
                    techStack: [...current.techStack, { name: "New Tech", imageUrl: null }],
                  })
                }
                className="text-xs font-medium text-[#22d3ee] hover:underline"
              >
                + Add Tech
              </button>
            </div>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {current.techStack.map((t, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 rounded-xl border border-[#1e2949] bg-[#060a1b] p-2"
                >
                  <button
                    type="button"
                    title="Upload tech logo image"
                    onClick={() => {
                      techTargetIdxRef.current = idx;
                      techImgRef.current?.click();
                    }}
                    className="group relative flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-[#314170] bg-[#0b1129]"
                  >
                    {t.imageUrl ? (
                      <div className="flex h-full w-full items-center justify-center bg-white p-1">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={t.imageUrl}
                          alt={t.name}
                          className="h-full w-full object-contain"
                        />
                      </div>
                    ) : (
                      <Upload className="h-3.5 w-3.5 text-[#22d3ee]" />
                    )}
                    <span className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 transition group-hover:opacity-100">
                      <Upload className="h-3.5 w-3.5 text-[#22d3ee]" />
                    </span>
                  </button>
                  <button
                    type="button"
                    title="Pick tech logo from Media Library"
                    onClick={() => setPickerTarget({ kind: "tech", index: idx })}
                    className="flex h-9 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#0b1129] text-[#94a3b8] transition hover:border-[#22d3ee] hover:text-[#22d3ee]"
                  >
                    <FolderOpen className="h-3.5 w-3.5" />
                  </button>
                  <input
                    type="text"
                    value={t.name}
                    onChange={(e) =>
                      updateCurrent({
                        techStack: current.techStack.map((item, i) =>
                          i === idx ? { ...item, name: e.target.value } : item,
                        ),
                      })
                    }
                    className="h-8 min-w-0 flex-1 bg-transparent px-1 text-xs text-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateCurrent({
                        techStack: current.techStack.filter((_, i) => i !== idx),
                      })
                    }
                    className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#94a3b8] hover:text-[#fda4af]"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5 space-y-3.5">
            <h2 className="text-sm font-semibold text-white">Ready to Deploy CTA</h2>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-[#94a3b8]">CTA Heading</span>
              <input
                type="text"
                value={current.ctaTitle}
                onChange={(e) => updateCurrent({ ctaTitle: e.target.value })}
                className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-[#94a3b8]">CTA Subtitle</span>
              <textarea
                rows={2}
                value={current.ctaSubtitle}
                onChange={(e) => updateCurrent({ ctaSubtitle: e.target.value })}
                className="rounded-xl border border-[#1e2949] bg-[#060a1b] p-3 text-xs text-[#cbd5e1] focus:border-[#22d3ee] focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-[#94a3b8]">Hero CTA Button Label</span>
              <input
                type="text"
                value={current.ctaButtonLabel}
                onChange={(e) => updateCurrent({ ctaButtonLabel: e.target.value })}
                className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3 text-xs text-white focus:border-[#22d3ee] focus:outline-none"
              />
            </label>
          </div>
        </div>
      )}

      {/* Add Case Study Modal */}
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
              <p className="text-sm font-semibold text-white">Add New Case Study</p>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setAddOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#060a1b] text-[#cbd5e1] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateStudy} className="space-y-4 p-5">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-[#94a3b8]">Case Study Title</span>
                <input
                  required
                  type="text"
                  value={newHeading}
                  onChange={(e) => setNewHeading(e.target.value)}
                  placeholder="e.g. Offshore Rig Emergency Evacuation VR"
                  className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white placeholder:text-[#64748b] focus:border-[#22d3ee] focus:outline-none"
                />
                {newHeading.trim() && (
                  <span className="text-[11px] text-[#94a3b8]">
                    URL: <span className="text-[#22d3ee]">/case-studies/{slugify(newHeading)}</span>
                  </span>
                )}
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1">
                  <span className="text-xs text-[#94a3b8]">Client Name</span>
                  <input
                    required
                    type="text"
                    value={newClient}
                    onChange={(e) => setNewClient(e.target.value)}
                    placeholder="e.g. ONGC"
                    className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs text-[#94a3b8]">Industry</span>
                  <input
                    type="text"
                    value={newIndustry}
                    onChange={(e) => setNewIndustry(e.target.value)}
                    placeholder="e.g. Oil & Gas"
                    className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-xs text-[#94a3b8]">Module Filter Tag</span>
                <input
                  type="text"
                  value={newModuleTag}
                  onChange={(e) => setNewModuleTag(e.target.value)}
                  placeholder="e.g. Confined Space"
                  className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
                />
              </label>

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
                  Create Study
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <MediaPickerModal
        open={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        defaultFolder="case_study"
        recommendedSpec={
          pickerTarget?.kind === "cover"
            ? IMAGE_SPECS.caseStudyCover
            : pickerTarget?.kind === "highlight"
              ? IMAGE_SPECS.caseStudyHighlight
              : pickerTarget?.kind === "tech"
                ? IMAGE_SPECS.techLogo
                : undefined
        }
        onSelect={(asset) => {
          if (!pickerTarget) return;
          if (pickerTarget.kind === "cover") {
            updateCurrent({
              coverImageUrl: asset.imageUrl,
              coverImageId: asset.id,
              heroVideoId: null,
              heroVideoUrl: null,
            });
          } else if (pickerTarget.kind === "highlight") {
            updateCurrent({
              highlights: current.highlights.map((h) =>
                h.id === pickerTarget.id
                  ? { ...h, imageUrl: asset.imageUrl, imageId: asset.id }
                  : h,
              ),
            });
          } else if (pickerTarget.kind === "tech") {
            updateCurrent({
              techStack: current.techStack.map((t, i) =>
                i === pickerTarget.index ? { ...t, imageUrl: asset.imageUrl } : t,
              ),
            });
          }
          onNotify(`Selected "${asset.title}" from Media Library`);
        }}
      />

      {cropSession && (
        <ImageCropModal
          open={Boolean(cropSession)}
          imageSrc={cropSession.src}
          fileName={cropSession.fileName}
          preset={cropSession.preset}
          allowUseOriginal={Boolean(
            cropSession.target.kind === "tech" &&
              cropSession.rawFile &&
              (cropSession.rawFile.type.toLowerCase() === "image/webp" ||
                cropSession.rawFile.name.toLowerCase().endsWith(".webp")),
          )}
          onClose={closeCropSession}
          onUseOriginal={async () => {
            if (!cropSession.rawFile) {
              closeCropSession();
              return;
            }
            const file = cropSession.rawFile;
            const target = cropSession.target;
            closeCropSession();
            if (target.kind === "tech") await uploadTechFile(file, target.index);
          }}
          onConfirm={async (croppedFile) => {
            const target = cropSession.target;
            if (target.kind === "cover") await uploadCoverFile(croppedFile);
            else if (target.kind === "highlight") await uploadHighlightFile(croppedFile, target.id);
            else await uploadTechFile(croppedFile, target.index);
            closeCropSession();
          }}
        />
      )}

      {/* Full Live Preview Modal */}
      <PagePreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={`${current.clientName} — Case Study Preview`}
        livePath={`/case-studies/${current.slug}`}
      >
        <div className="text-white">
          {/* Full-Bleed Hero Preview */}
          <div className="relative overflow-hidden border-b border-[#1e2949] bg-[#060a1f] p-6 sm:p-10">
            {current.heroVideoUrl ? (
              <video
                src={current.heroVideoUrl}
                autoPlay
                muted
                loop
                playsInline
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={current.coverImageUrl}
                alt={current.heading}
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#060a1f]/95 via-[#060a1f]/80 to-[#060a1f]/30" />
            <div className="relative z-10 max-w-xl">
              <span className="inline-block rounded-full border border-[#314170] bg-[#080d25]/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#22d3ee]">
                {current.eyebrowBadge}
              </span>
              <h2 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">
                {current.heading}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#e2e8f0]">{current.summary}</p>
              <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-[#314170]/70 bg-[#080d25]/80 p-3 text-[11px] backdrop-blur sm:grid-cols-4">
                <div>
                  <p className="text-[9px] uppercase text-[#22d3ee]">Industry</p>
                  <p className="font-semibold text-white">{current.industryName}</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase text-[#22d3ee]">Platform</p>
                  <p className="font-semibold text-white">{current.metaPlatform}</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase text-[#22d3ee]">Timeline</p>
                  <p className="font-semibold text-white">{current.metaTimeline}</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase text-[#22d3ee]">Region</p>
                  <p className="font-semibold text-white">{current.metaRegion}</p>
                </div>
              </div>
              <span className="btn-primary mt-4 inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold uppercase text-white">
                {current.ctaButtonLabel} <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>

          <div className="space-y-6 p-6 sm:p-8">

          {/* Overview */}
          <div className="grid gap-4 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5 md:grid-cols-12">
            <div className="md:col-span-7">
              <p className="text-sm font-bold text-[#22d3ee]">Project Overview</p>
              <p className="mt-2 text-xs leading-relaxed text-[#cbd5e1]">{current.overviewBody}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#1e2949] bg-[#080d25] p-3.5 text-xs md:col-span-5">
              <div>
                <p className="text-[10px] text-[#94a3b8]">The Client</p>
                <p className="font-semibold">{current.clientName}</p>
              </div>
              <div>
                <p className="text-[10px] text-[#94a3b8]">Workforce</p>
                <p className="font-semibold">{current.targetWorkforce}</p>
              </div>
              <div>
                <p className="text-[10px] text-[#94a3b8]">Project Type</p>
                <p className="font-semibold">{current.projectType}</p>
              </div>
              <div>
                <p className="text-[10px] text-[#94a3b8]">Year</p>
                <p className="font-semibold">{current.projectYear}</p>
              </div>
            </div>
          </div>

          {/* Challenge & Solution */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5">
              <p className="text-xs font-bold uppercase text-[#ec4899]">THE CHALLENGE</p>
              <ul className="mt-3 space-y-2 text-xs text-[#cbd5e1]">
                {current.challenges.map((c, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[#f43f5e]/50 bg-[#f43f5e]/20 text-[9px] font-bold text-[#f43f5e]">
                      !
                    </span>
                    {c}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5">
              <p className="text-xs font-bold uppercase text-[#22d3ee]">OUR SOLUTION</p>
              <ul className="mt-3 space-y-2 text-xs text-[#cbd5e1]">
                {current.solutions.map((s, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[#22c55e]/50 bg-[#22c55e]/20 text-[9px] font-bold text-[#22c55e]">
                      ✓
                    </span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Highlights */}
          <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5">
            <p className="text-sm font-bold text-white">Project Highlights</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {current.highlights.map((h) => (
                <div
                  key={h.id}
                  className="relative flex h-36 flex-col justify-end overflow-hidden rounded-xl border border-[#1e2949] bg-[#080d25]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={h.imageUrl}
                    alt={h.title}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060a1b]/95 via-[#060a1b]/45 to-transparent" />
                  <div className="relative z-10 p-3">
                    <p className="text-xs font-bold leading-snug text-white">{h.title}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tech Stack + CTA */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5">
              <p className="text-sm font-bold text-[#22d3ee]">Technologies Used</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {current.techStack.map((t, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 rounded-lg border border-[#1e2949] bg-[#080d25] px-2.5 py-2 text-xs text-white"
                  >
                    {t.imageUrl ? (
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded bg-white p-0.5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={t.imageUrl}
                          alt={t.name}
                          className="h-full w-full object-contain"
                        />
                      </div>
                    ) : (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[#16234d] text-[9px] font-bold text-[#22d3ee]">
                        {t.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                    <span className="truncate">{t.name}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-col justify-center rounded-2xl border border-[#314170] bg-[#0b1129] p-5">
              <span className="w-fit rounded-full border border-[#314170] bg-[#080d25] px-2.5 py-0.5 text-[10px] font-semibold text-[#22d3ee]">
                READY TO DEPLOY
              </span>
              <p className="mt-3 text-lg font-bold text-white">{current.ctaTitle}</p>
              <p className="mt-1.5 text-xs text-[#94a3b8]">{current.ctaSubtitle}</p>
              <span className="btn-primary mt-4 inline-flex w-fit items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold text-white">
                Get Free Consultation <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
          </div>
        </div>
      </PagePreviewModal>
    </div>
  );
}
