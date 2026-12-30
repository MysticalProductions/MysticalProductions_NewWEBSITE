import { cacheTag } from "next/cache";
import { connectDb, serializeDoc } from "@backend/db";
import {
  BlogModel,
  CaseStudyHighlightModel,
  CaseStudyModel,
  HomeFaqModel,
  HomepageBlogSettingsModel,
  HomepageFeaturedCaseStudyModel,
  HomeTestimonialModel,
  HseHighConsequenceDrillModel,
  HseModuleModel,
  IndustryComplianceDemoCardModel,
  IndustryComplianceStepModel,
  IndustryFeaturedCaseStudyModel,
  IndustryLeaderModel,
  IndustryModel,
  IndustryTrainingPortfolioModel,
  MainIndustryPageModel,
  MediaAssetModel,
  OurSolutionModel,
  PageKpisModel,
} from "@backend/db/models";
import { hasMongoUri } from "@backend/env";

export interface KpiItem {
  value: string;
  label: string;
  subtext?: string;
}

export interface PageHeroConfig {
  title: string;
  subtitle: string;
  description: string;
  mediaType: "image" | "video";
  mediaUrl: string;
  mediaId?: string | null;
}

export interface PublicLeader {
  id: string;
  companyName: string;
  logoUrl?: string | null;
}

export interface PublicSolution {
  id: string;
  title: string;
  badgeText: string;
  description: string;
  ctaLink: string;
  imageUrl?: string;
}

export interface PublicTestimonial {
  id: string;
  slotNumber: number;
  authorName: string;
  roleOrCompany: string;
  quoteText: string;
}

export interface PublicFaq {
  id: string;
  slotNumber: number;
  faqQuestion: string;
  faqAnswer: string;
  isDefaultOpen: boolean;
}

export interface PublicBlog {
  id: string;
  title: string;
  industry: string;
  summary?: string;
  redirectUrl: string;
  imageUrl?: string;
  cropClass?: string;
}

export interface PublicHseModule {
  id: string;
  title: string;
  category: string;
  badgeTag: string;
  shortDesc: string;
  durationMins: number;
  trainingMode: string;
  hardwareSync: boolean;
  imageUrl?: string;
}

export interface PublicHseDrill {
  id: string;
  badgeLabel: string;
  cardTitle: string;
  shortDesc: string;
  imageUrl?: string;
}

export interface PublicIndustry {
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
  kpisJson: KpiItem[];
  imageUrl?: string;
  slantedImageUrl?: string;
}

export interface TechStackItem {
  name: string;
  imageUrl?: string | null;
}

export function normalizeTechStack(items: unknown): TechStackItem[] {
  if (!Array.isArray(items)) return [];
  return items
    .map((item): TechStackItem | null => {
      if (typeof item === "string" && item.trim()) {
        return { name: item.trim(), imageUrl: null };
      }
      if (item && typeof item === "object" && "name" in item) {
        const obj = item as { name?: unknown; imageUrl?: unknown };
        const name = String(obj.name ?? "").trim();
        if (!name) return null;
        return {
          name,
          imageUrl: obj.imageUrl ? String(obj.imageUrl) : null,
        };
      }
      return null;
    })
    .filter((x): x is TechStackItem => x !== null);
}

export interface PublicCaseStudy {
  id: string;
  slug: string;
  industrySlug: string;
  industryName: string;
  moduleTag: string;
  clientName: string;
  eyebrowBadge: string;
  heading: string;
  summary: string;
  cardTags: string;
  metaPlatform: string;
  metaTimeline: string;
  metaRegion: string;
  isHeroFeatured: boolean;
  resultsKpisJson: KpiItem[];
  overviewBody: string;
  targetWorkforce: string;
  projectType: string;
  projectYear: number;
  challengesJson: string[];
  solutionsJson: string[];
  techStackJson: (string | TechStackItem)[];
  whyItWorksJson: string[];
  beforeItemsJson: string[];
  afterItemsJson: string[];
  ctaTitle: string;
  ctaSubtitle: string;
  ctaButtonLabel: string;
  coverImageUrl?: string;
  heroVideoUrl?: string | null;
}

const FALLBACK_LEADERS: PublicLeader[] = [
  { id: "l1", companyName: "TATA POWER" },
  { id: "l2", companyName: "Adani" },
  { id: "l3", companyName: "GAIL" },
  { id: "l4", companyName: "Emcure" },
  { id: "l5", companyName: "IOCL" },
  { id: "l6", companyName: "Govt. of Haryana" },
];

const FALLBACK_SOLUTIONS: PublicSolution[] = [
  {
    id: "s1",
    title: "VR Safety Training",
    badgeText: "VR Safety",
    description:
      "Immersive, risk-free VR safety drills & LOTO simulations for high-risk sites.",
    ctaLink: "/hse-training",
    imageUrl: "/images/home/sol-hse.png",
  },
  {
    id: "s2",
    title: "Defence Simulations",
    badgeText: "Tactical XR",
    description:
      "Tactical mission rehearsal, CBRN drills, and air-gapped scenario simulations.",
    ctaLink: "/industries/government-and-defense",
    imageUrl: "/images/home/sol-defence.png",
  },
  {
    id: "s3",
    title: "AR Platform — IMMERSE",
    badgeText: "Spatial AR",
    description:
      "Interactive AR product visualization, 3D showrooms, and spatial commerce.",
    ctaLink: "/xr-technology",
    imageUrl: "/images/home/sol-ar-immerse.png",
  },
];

const FALLBACK_TESTIMONIALS: PublicTestimonial[] = [
  {
    id: "t1",
    slotNumber: 1,
    authorName: "HSE Head · Power & Utilities",
    roleOrCompany: "Enterprise Deployment",
    quoteText: "VR hazard drills improved technician readiness before live substation entry.",
  },
  {
    id: "t2",
    slotNumber: 2,
    authorName: "L&D Director · Oil & Gas",
    roleOrCompany: "Multi-Site Refinery",
    quoteText: "Standardized SOP assessment helped L&D track safety compliance across sites.",
  },
  {
    id: "t3",
    slotNumber: 3,
    authorName: "Plant Operations Lead",
    roleOrCompany: "Heavy Manufacturing",
    quoteText: "Repeatable emergency scenarios streamlined induction training practices.",
  },
  {
    id: "t4",
    slotNumber: 4,
    authorName: "Safety Compliance Officer",
    roleOrCompany: "Infrastructure & EPC",
    quoteText: "Work-at-height simulations cut onboarding time by 82% with zero live exposure.",
  },
  {
    id: "t5",
    slotNumber: 5,
    authorName: "Training Commander",
    roleOrCompany: "Public Sector & Defense",
    quoteText: "Air-gapped multi-user command pods gave our teams measurable readiness logs.",
  },
  {
    id: "t6",
    slotNumber: 6,
    authorName: "VP Engineering",
    roleOrCompany: "Energy & Utilities",
    quoteText: "SCORM & xAPI integration synced every VR error log directly into our LMS.",
  },
];

const FALLBACK_FAQS: PublicFaq[] = [
  {
    id: "f1",
    slotNumber: 1,
    faqQuestion: "How do VR safety simulations improve workforce readiness compared to classroom slides?",
    faqAnswer:
      "Trainees physically execute LOTO isolation, confined-space gas testing, and hazard response inside 1:1 facility replicas, creating muscle memory and objective compliance scorecards without live-site risk.",
    isDefaultOpen: true,
  },
  {
    id: "f2",
    slotNumber: 2,
    faqQuestion: "Does it integrate with existing LMS / SCORM platforms?",
    faqAnswer:
      "Yes. All HSE and industrial modules support SCORM 1.2, xAPI, and custom REST webhooks to sync completion records, reaction times, and procedural error logs.",
    isDefaultOpen: false,
  },
  {
    id: "f3",
    slotNumber: 3,
    faqQuestion: "Which VR headsets and offline setups are supported?",
    faqAnswer:
      "We deploy on standalone headsets (Meta Quest, Pico, HTC Vive Focus), PC-tethered workstations, and 100% air-gapped on-premise plant kiosks.",
    isDefaultOpen: false,
  },
  {
    id: "f4",
    slotNumber: 4,
    faqQuestion: "How fast can a custom facility digital twin pilot be launched?",
    faqAnswer:
      "Standard HSE modules deploy in days; custom site-specific SOP and digital twin pilots typically launch within a structured 6-to-12 week blueprint.",
    isDefaultOpen: false,
  },
  {
    id: "f5",
    slotNumber: 5,
    faqQuestion: "Can multiple trainees collaborate inside the same VR safety scenario?",
    faqAnswer:
      "Yes. Our multi-user VR modules support synchronized team drills — such as confined-space entry with standby rescue or substation switching with permit issuers — over local LAN or private networks.",
    isDefaultOpen: false,
  },
];

const FALLBACK_BLOGS: PublicBlog[] = [
  {
    id: "b1",
    title: "Why VR Safety Simulations Outperform Slide-Based Inductions",
    industry: "VR SAFETY TRAINING",
    summary: "Measurable hazard recognition and decision retention in high-risk operations.",
    redirectUrl: "/hse-training",
    imageUrl: "/images/home/figma-sheet.png",
    cropClass: "h-[642.42%] left-[-40%] top-[-146.67%] w-[283.93%]",
  },
  {
    id: "b2",
    title: "Designing Practical AI-Guided Safety Scenarios for Field Teams",
    industry: "AI + XR",
    summary: "Separating production-ready workflows from pilot capabilities.",
    redirectUrl: "/case-studies",
    imageUrl: "/images/home/figma-sheet.png",
    cropClass: "h-[646.34%] left-[-40%] top-[-309.76%] w-[283.93%]",
  },
  {
    id: "b3",
    title: "Integrating VR Safety Scores with Enterprise LMS & SCORM",
    industry: "DEPLOYMENT",
    summary: "Practical rollout patterns for distributed plants and training centers.",
    redirectUrl: "/industries",
    imageUrl: "/images/home/figma-sheet.png",
    cropClass: "h-[646.34%] left-[-142.86%] top-[-309.76%] w-[283.93%]",
  },
];

const FALLBACK_HSE_DRILLS: PublicHseDrill[] = [
  {
    id: "d1",
    badgeLabel: "HARNESS & WIND SWAY",
    cardTitle: "Work at Height & Scaffold",
    shortDesc: "Anchor verification, scaffold rigging & fall-arrest protocols.",
    imageUrl: "/images/hse/drill-height.png",
  },
  {
    id: "d2",
    badgeLabel: "GAS TEST & PERMIT SOP",
    cardTitle: "Confined Space Entry",
    shortDesc: "LEL/O2 gas monitoring, ventilation & standby rescue.",
    imageUrl: "/images/hse/drill-confined.png",
  },
  {
    id: "d3",
    badgeLabel: "ZERO-ENERGY LOCKOUT",
    cardTitle: "Energy Isolation (LOTO)",
    shortDesc: "Multi-point breaker/valve lockout & try-out verification.",
    imageUrl: "/images/hse/drill-loto.png",
  },
  {
    id: "d4",
    badgeLabel: "PASS & EVACUATION",
    cardTitle: "Fire & Chemical Response",
    shortDesc: "ABC/CO2 extinguisher drills, spill containment & muster.",
    imageUrl: "/images/hse/drill-fire.png",
  },
];

const FALLBACK_HSE_MODULES: PublicHseModule[] = [
  {
    id: "m1",
    title: "Electrical & Valve LOTO",
    category: "LOTO & Electrical",
    badgeTag: "ZERO-ENERGY",
    shortDesc: "Step-by-step switchgear isolation, lock tagging, and voltage verification.",
    durationMins: 25,
    trainingMode: "Learn / Test",
    hardwareSync: true,
  },
  {
    id: "m2",
    title: "Work at Height & Scaffold Safety",
    category: "Work at Height",
    badgeTag: "FALL ARREST",
    shortDesc: "Full-body harness inspection, 3-point contact, and wind-load hazard response.",
    durationMins: 20,
    trainingMode: "Learn / Test",
    hardwareSync: false,
  },
  {
    id: "m3",
    title: "Confined Space Entry & Gas Testing",
    category: "Confined Space",
    badgeTag: "PERMIT-TO-WORK",
    shortDesc: "Atmospheric LEL/O2/H2S sweeps, ventilation purge, and attendant rescue.",
    durationMins: 30,
    trainingMode: "Multi-User",
    hardwareSync: true,
  },
  {
    id: "m4",
    title: "Industrial Fire & Chemical Spill",
    category: "Fire & Chemical",
    badgeTag: "EMERGENCY DRILL",
    shortDesc: "Extinguisher selection, PASS technique, and hazmat containment SOP.",
    durationMins: 18,
    trainingMode: "Hardware Sync",
    hardwareSync: true,
  },
  {
    id: "m5",
    title: "Crane Rigging & Heavy Lifting",
    category: "Lifting",
    badgeTag: "LOAD PATH",
    shortDesc: "Sling angle inspection, signaler communication, and exclusion zones.",
    durationMins: 22,
    trainingMode: "Learn / Test",
    hardwareSync: false,
  },
  {
    id: "m6",
    title: "Substation Arc Flash Protection",
    category: "Arc Flash",
    badgeTag: "HIGH VOLTAGE",
    shortDesc: "PPE category selection, boundary distances, and energized rack-out safety.",
    durationMins: 28,
    trainingMode: "Learn / Test",
    hardwareSync: false,
  },
  {
    id: "m7",
    title: "Hot Work, Welding & Spark Control",
    category: "Fire & Chemical",
    badgeTag: "HOT WORK PERMIT",
    shortDesc: "Combustible clearance, fire-watch protocol, and flashback arrestor checks.",
    durationMins: 24,
    trainingMode: "Learn / Test",
    hardwareSync: false,
  },
  {
    id: "m8",
    title: "Robotic Cell & Machine Guarding",
    category: "LOTO & Electrical",
    badgeTag: "ZERO-ENERGY",
    shortDesc: "Interlock bypass prevention, pneumatic bleed-down, and safe cell entry.",
    durationMins: 26,
    trainingMode: "Multi-User",
    hardwareSync: true,
  },
  {
    id: "m9",
    title: "Tower Climbing & Suspended Rescue",
    category: "Work at Height",
    badgeTag: "RESCUE SOP",
    shortDesc: "Twin-lanyard progression, suspension trauma prevention, and lowering rescue.",
    durationMins: 32,
    trainingMode: "Hardware Sync",
    hardwareSync: true,
  },
];

const FALLBACK_INDUSTRIES: PublicIndustry[] = [
  {
    id: "i1",
    slug: "power-and-utilities",
    name: "Power & Utilities",
    cardSubtitle: "Substations · Arc Flash · Tower Height",
    heroBadge: "POWER & UTILITIES XR",
    heroTitle: "Substation & Grid Safety Simulations",
    heroSubtitle: "Zero Live-Line Exposure. 100% SOP Traceability.",
    heroBody:
      "Prepare substation engineers and line crews for high-voltage switching, LOTO isolation, and arc-flash mitigation inside 1:1 VR replicas.",
    heroCtaLabel: "Schedule Sector Demo",
    imageUrl: "/images/industries/card-power.png",
    slantedImageUrl: "/images/industries/power.png",
    kpisJson: [
      { value: "94%", label: "LOTO Accuracy", subtext: "Verified switching sequence" },
      { value: "82%", label: "Faster Onboarding", subtext: "Across 18+ substations" },
      { value: "0", label: "Live-Line Exposure", subtext: "Safe high-voltage drills" },
      { value: "100%", label: "Audit Ready", subtext: "SCORM / xAPI logs" },
    ],
  },
  {
    id: "i2",
    slug: "oil-and-gas",
    name: "Oil & Gas",
    cardSubtitle: "Refineries · LOTO · Confined Space",
    heroBadge: "OIL & GAS PROCESS SAFETY",
    heroTitle: "Refinery & Pipeline Hazard Readiness",
    heroSubtitle: "Standardized Permit-to-Work & H2S Response.",
    heroBody:
      "Train offshore and downstream teams on double-block-and-bleed isolation, confined-space gas testing, and fire emergencies.",
    heroCtaLabel: "Schedule Sector Demo",
    imageUrl: "/images/industries/card-oil-gas.png",
    slantedImageUrl: "/images/industries/oil-gas.png",
    kpisJson: [
      { value: "1,200+", label: "Workers Certified", subtext: "Multi-site deployment" },
      { value: "60%", label: "Lower Incident Risk", subtext: "Measured hazard detection" },
      { value: "45+", label: "HSE Modules", subtext: "Refinery & pipeline SOPs" },
      { value: "100%", label: "Traceability", subtext: "Per-trainee error logs" },
    ],
  },
  {
    id: "i3",
    slug: "manufacturing",
    name: "Manufacturing",
    cardSubtitle: "Machinery · Robotics · Plant Safety",
    heroBadge: "INDUSTRIAL MANUFACTURING",
    heroTitle: "Machine Guarding & Plant Floor Safety",
    heroSubtitle: "Zero Line Downtime During Technician Training.",
    heroBody:
      "Standardize hydraulic press LOTO, robotic cell interlocks, and multi-language contractor inductions without halting production.",
    heroCtaLabel: "Schedule Sector Demo",
    imageUrl: "/images/industries/card-manufacturing.png",
    slantedImageUrl: "/images/industries/manufacturing.png",
    kpisJson: [
      { value: "70%", label: "Less Line Disruption", subtext: "Off-floor VR onboarding" },
      { value: "3x", label: "Recall Retention", subtext: "Hands-on SOP drills" },
      { value: "8+", label: "Languages", subtext: "AI voice coaching" },
      { value: "100%", label: "SOP Alignment", subtext: "Multi-shift plants" },
    ],
  },
  {
    id: "i4",
    slug: "infrastructure-and-construction",
    name: "Infrastructure & Construction",
    cardSubtitle: "4D Scaffold · Cranes · Excavation",
    heroBadge: "INFRASTRUCTURE & EPC",
    heroTitle: "High-Elevation & Heavy Site Safety",
    heroSubtitle: "Practice Fall-Arrest & Rigging Before Site Mobilization.",
    heroBody:
      "Equip contractors and site engineers with repeatable VR drills for scaffolding, crane lifts, and deep excavation shoring.",
    heroCtaLabel: "Schedule Sector Demo",
    imageUrl: "/images/industries/card-infra.png",
    slantedImageUrl: "/images/industries/infra.png",
    kpisJson: [
      { value: "80%", label: "Faster Induction", subtext: "Site-ready contractors" },
      { value: "0", label: "Height Exposure", subtext: "Realistic scaffold physics" },
      { value: "24/7", label: "Kiosk Ready", subtext: "Standalone VR pods" },
      { value: "100%", label: "Compliance Logs", subtext: "Audit-ready scorecards" },
    ],
  },
  {
    id: "i5",
    slug: "government-and-defense",
    name: "Government & Defense",
    cardSubtitle: "CBRN · Tactical · Disaster Readiness",
    heroBadge: "PUBLIC SECTOR & DEFENSE",
    heroTitle: "Air-Gapped Tactical & CBRN Simulation Pods",
    heroSubtitle: "100% On-Premise. Multi-User Command Sync.",
    heroBody:
      "Deliver ruggedized, offline multi-user VR environments for tactical rehearsal, CBRN decontamination, and emergency response.",
    heroCtaLabel: "Schedule Sector Demo",
    imageUrl: "/images/industries/card-defense.png",
    slantedImageUrl: "/images/industries/defense.png",
    kpisJson: [
      { value: "100%", label: "Air-Gapped", subtext: "Zero cloud dependency" },
      { value: "Multi-User", label: "Command Sync", subtext: "Coordinated unit drills" },
      { value: "24/7", label: "Field Rugged", subtext: "Portable VR pods" },
      { value: "100%", label: "After-Action Logs", subtext: "Replay & telemetry" },
    ],
  },
  {
    id: "i6",
    slug: "pharma-and-chemicals",
    name: "Pharma & Chemicals",
    cardSubtitle: "Cleanrooms · Bio-Safety · Spill Drills",
    heroBadge: "PHARMA & CHEMICALS",
    heroTitle: "Cleanroom Gowning & Hazmat Containment",
    heroSubtitle: "GMP-Aligned Precision Without Contamination Risk.",
    heroBody:
      "Train lab and plant operators on aseptic gowning, chemical spill isolation, and emergency eyewash/shower protocols.",
    heroCtaLabel: "Schedule Sector Demo",
    imageUrl: "/images/industries/card-pharma.png",
    slantedImageUrl: "/images/industries/card-pharma.png",
    kpisJson: [
      { value: "96%", label: "SOP Precision", subtext: "GMP gowning sequence" },
      { value: "0", label: "Batch Risk", subtext: "Virtual cleanroom twins" },
      { value: "50%", label: "Faster Qualification", subtext: "Operator readiness" },
      { value: "100%", label: "Audit Trail", subtext: "21 CFR ready exports" },
    ],
  },
];

const FALLBACK_CASE_STUDIES: PublicCaseStudy[] = [
  {
    id: "cs1",
    slug: "tata-power-loto-vr",
    industrySlug: "power-and-utilities",
    industryName: "Power & Utilities",
    moduleTag: "LOTO & Electrical",
    clientName: "Tata Power",
    eyebrowBadge: "POWER & UTILITIES · TATA POWER",
    heading: "High-Risk Electrical & LOTO Substation Training",
    summary:
      "An interactive 1:1 substation VR module built around PPE checks, switchgear isolation, and LOTO switching with zero live-line exposure.",
    cardTags: "1:1 Substation Twin · PPE · LOTO · LMS Ready",
    metaPlatform: "Standalone VR, Plant Kiosks, LMS",
    metaTimeline: "12 Weeks",
    metaRegion: "India (18 Sites)",
    isHeroFeatured: true,
    resultsKpisJson: [
      { value: "94%", label: "LOTO Sequence Accuracy" },
      { value: "82%", label: "Faster Onboarding" },
      { value: "18", label: "Live Substations" },
      { value: "0", label: "Live-Line Exposure" },
    ],
    overviewBody:
      "Built a 1:1 digital twin of active distribution substations so engineers could rehearse multi-point electrical isolation, permit verification, and arc-flash safety before stepping into energized bays.",
    targetWorkforce: "Substation Engineers & Line Technicians",
    projectType: "VR Safety + Digital Twin",
    projectYear: 2025,
    challengesJson: [
      "Scheduling live switchyard walkdowns delayed field onboarding by months.",
      "High-voltage arc-flash and breaker errors carry severe safety risk.",
      "Classroom manuals failed to test hands-on LOTO isolation sequences.",
      "Regional substations lacked uniform verification & audit scorecards.",
      "No centralized LMS telemetry to track shift-level technician readiness.",
    ],
    solutionsJson: [
      "Built a true-scale 132kV / 400kV interactive substation VR twin.",
      "Enforced mandatory Arc-Flash PPE & Permit-to-Work pre-flight checks.",
      "Modeled tactile breaker racking, grounding clamps & padlock placement.",
      "Added Learn (Guided), Practice (AI Prompts) & Assess evaluation modes.",
      "Shipped standalone offline VR kiosk builds synced to corporate SCORM LMS.",
      "Automated per-step error timestamps for safety compliance audits.",
    ],
    techStackJson: [
      "Unity XR",
      "OpenXR",
      "C# Physics",
      "CAD-to-3D",
      "SCORM 1.2",
      "xAPI Telemetry",
      "Spatial Audio",
      "Offline Kiosk",
    ],
    whyItWorksJson: [
      "Mirrors real substation layout & breaker ergonomics.",
      "Immediate muscle memory from tactile VR interactions.",
      "Consistent compliance scoring across every plant.",
      "Zero plant outage or downtime required to train.",
    ],
    beforeItemsJson: [
      "Passive slide briefings & shadowing",
      "Months waiting for bay shutdowns",
      "No objective step-by-step audit trail",
      "Inconsistent trainer evaluations",
    ],
    afterItemsJson: [
      "Hands-on VR execution from Day 1",
      "On-demand 24/7 kiosk availability",
      "94% LOTO sequence accuracy logged",
      "Uniform enterprise SCORM reporting",
    ],
    ctaTitle: "Need a Substation or LOTO VR Twin?",
    ctaSubtitle: "Launch a structured 6-week pilot tailored to your switchgear and SOPs.",
    ctaButtonLabel: "Request Similar Deployment",
    coverImageUrl: "/images/case-studies/cs-loto.png",
  },
  {
    id: "cs2",
    slug: "oil-gas-confined-space-loto",
    industrySlug: "oil-and-gas",
    industryName: "Oil & Gas",
    moduleTag: "Confined Space",
    clientName: "Energy Refinery Group",
    eyebrowBadge: "OIL & GAS · REFINERIES & PIPELINES",
    heading: "Refinery & Pipeline Confined Space & LOTO Readiness",
    summary:
      "Standardized confined-space entry, double-block-and-bleed valve LOTO, and H2S emergency drills across distributed pipeline & terminal assets.",
    cardTags: "1,200+ Workers Certified · 82% Faster Onboarding",
    metaPlatform: "Standalone VR, SCORM LMS",
    metaTimeline: "10 Weeks",
    metaRegion: "India (Multi-Site)",
    isHeroFeatured: false,
    resultsKpisJson: [
      { value: "1,200+", label: "Workers Certified" },
      { value: "82%", label: "Faster Onboarding" },
      { value: "96%", label: "Assessment Score" },
      { value: "0", label: "Live Exposure" },
    ],
    overviewBody:
      "Replaced classroom SOP briefings with interactive VR confined-space gas testing and pipeline isolation modules across refinery terminals.",
    targetWorkforce: "Refinery & Pipeline Maintenance Crews",
    projectType: "VR Safety Training Suite",
    projectYear: 2025,
    challengesJson: [
      "High contractor turnover requiring rapid, repeatable safety certification.",
      "Complex H2S and LEL atmospheric testing procedures before vessel entry.",
      "Inconsistent classroom SOP delivery across remote pipeline terminals.",
      "Zero safe way to rehearse confined-space standby rescue emergencies.",
      "Manual paper permit-to-work audits lacked per-trainee error logs.",
    ],
    solutionsJson: [
      "Built 1:1 refinery vessel & double-block-and-bleed valve isolation twins.",
      "Modeled realistic multi-gas detector sweeps & ventilation purge checks.",
      "Added multi-language voice coaching for plant and contract personnel.",
      "Simulated dynamic H2S leak alarms and emergency muster procedures.",
      "Deployed standalone VR kits across terminals with SCORM / xAPI sync.",
      "Automated objective readiness scorecards for HSE compliance audits.",
    ],
    techStackJson: [
      "Unity XR",
      "OpenXR",
      "Meta Quest",
      "xAPI Telemetry",
      "SCORM 1.2",
      "AI Voice Coach",
      "Spatial Audio",
      "Offline Kiosk",
    ],
    whyItWorksJson: [
      "Standardized certification across geographically dispersed terminals.",
      "Realistic multi-gas detector & H2S response under time pressure.",
      "Multi-language coaching for plant & contractor crews.",
      "Zero live confined-space exposure during induction.",
    ],
    beforeItemsJson: [
      "Classroom briefings with variable trainer quality",
      "No realistic H2S emergency rehearsal",
      "Slow multi-site contractor onboarding",
      "Manual paper permit-to-work sign-offs",
    ],
    afterItemsJson: [
      "1,200+ personnel certified in VR",
      "96% average procedural compliance score",
      "82% faster site readiness across terminals",
      "Automated xAPI compliance scorecards",
    ],
    ctaTitle: "Deploy Refinery VR Safety Across Your Sites",
    ctaSubtitle: "Standardize confined-space and LOTO readiness in weeks.",
    ctaButtonLabel: "Request Similar Deployment",
    coverImageUrl: "/images/industries/card-oil-gas.png",
  },
  {
    id: "cs3",
    slug: "manufacturing-machine-guarding",
    industrySlug: "manufacturing",
    industryName: "Manufacturing",
    moduleTag: "Machine Guarding",
    clientName: "Multi-Shift Industrial Plant",
    eyebrowBadge: "MANUFACTURING · MULTI-SHIFT PLANTS",
    heading: "Machine Guarding, Robotic Cell & Hazmat Standardization",
    summary:
      "Trained plant technicians and contract workers on hydraulic press LOTO, robotic cell interlocks, and solvent spill containment without halting lines.",
    cardTags: "70% Less Line Disruption · 3x Recall Retention",
    metaPlatform: "Plant Kiosks, Standalone VR",
    metaTimeline: "8 Weeks",
    metaRegion: "India (6 Plants)",
    isHeroFeatured: false,
    resultsKpisJson: [
      { value: "70%", label: "Less Line Disruption" },
      { value: "3x", label: "Recall Retention" },
      { value: "6", label: "Plants Deployed" },
      { value: "8", label: "Languages" },
    ],
    overviewBody:
      "Delivered portable VR induction kiosks so new shift operators master machine guarding and emergency stop protocols before entering active production lines.",
    targetWorkforce: "Plant Technicians & Contract Operators",
    projectType: "VR Plant Safety Kiosks",
    projectYear: 2025,
    challengesJson: [
      "Training on active production lines caused costly operational downtime.",
      "Multilingual contract workforce struggled with English-only SOP manuals.",
      "Hydraulic press & robotic cell interlock errors carried severe pinch risk.",
      "Inconsistent supervisor sign-offs across 6 multi-shift plants.",
      "No repeatable way to drill solvent spill containment safely.",
    ],
    solutionsJson: [
      "Deployed portable VR induction kiosks directly beside plant training rooms.",
      "Modeled exact hydraulic press LOTO & robotic cell light-curtain interlocks.",
      "Added localized AI voice coaching across 8 regional languages.",
      "Built interactive chemical spill containment & eyewash emergency drills.",
      "Standardized Learn, Practice & Assess scoring across all 6 plants.",
      "Synced objective operator certification logs to corporate LMS.",
    ],
    techStackJson: [
      "Unity XR",
      "OpenXR",
      "Offline Kiosks",
      "CAD-to-3D",
      "SCORM 1.2",
      "Multi-Language",
      "Spatial Audio",
      "xAPI Telemetry",
    ],
    whyItWorksJson: [
      "Zero production stoppages for safety qualification.",
      "Consistent multilingual onboarding across all plant shifts.",
      "3x higher SOP recall compared to classroom videos.",
      "Automated audit-ready compliance logs per operator.",
    ],
    beforeItemsJson: [
      "Line stoppages for machine walkthroughs",
      "Language barriers in safety SOPs",
      "High onboarding risk for contract shifts",
      "Inconsistent floor-level assessments",
    ],
    afterItemsJson: [
      "70% reduction in training line disruption",
      "Consistent multi-language AI coaching",
      "3x higher SOP recall across 6 plants",
      "Audit-ready kiosk certification logs",
    ],
    ctaTitle: "Modernize Your Plant Floor Onboarding",
    ctaSubtitle: "Train technicians off-line with 1:1 machine safety twins.",
    ctaButtonLabel: "Request Similar Deployment",
    coverImageUrl: "/images/industries/card-manufacturing.png",
  },
  {
    id: "cs4",
    slug: "defense-cbrn-readiness-pods",
    industrySlug: "government-and-defense",
    industryName: "Government & Defense",
    moduleTag: "CBRN & Fire",
    clientName: "Public Sector & Defense Command",
    eyebrowBadge: "GOVERNMENT & DEFENSE · COMMAND & CBRN",
    heading: "Air-Gapped CBRN, Fire & Disaster Readiness Pods",
    summary:
      "Delivered ruggedized, 100% air-gapped multi-user VR command and CBRN decontamination drills for public safety and defense units.",
    cardTags: "100% On-Premise · Multi-User Command · Audit Ready",
    metaPlatform: "Air-Gapped Multi-User VR Pods",
    metaTimeline: "14 Weeks",
    metaRegion: "On-Premise Command Centers",
    isHeroFeatured: false,
    resultsKpisJson: [
      { value: "100%", label: "On-Premise Air-Gapped" },
      { value: "Multi-User", label: "Tactical Sync" },
      { value: "4.2s", label: "Decision Telemetry" },
      { value: "100%", label: "After-Action Replay" },
    ],
    overviewBody:
      "Engineered local-LAN multi-user VR simulation pods enabling coordinated incident command, CBRN containment, and rapid after-action review without cloud connectivity.",
    targetWorkforce: "Emergency Response & Defense Units",
    projectType: "Air-Gapped Multi-User VR",
    projectYear: 2025,
    challengesJson: [
      "Strict zero-internet air-gapped security blocked cloud XR platforms.",
      "Physical CBRN and disaster field drills were costly and infrequent.",
      "Units needed synchronized multi-operator tactical & command rehearsals.",
      "Instructors lacked real-time control to inject unexpected hazard branches.",
      "No objective telemetry or replay for post-mission debriefing.",
    ],
    solutionsJson: [
      "Engineered 100% air-gapped local-LAN multi-user VR simulation pods.",
      "Built synchronized team roles for incident command & CBRN decon drills.",
      "Delivered an instructor tablet to trigger live wind, fire & hazard faults.",
      "Included full after-action replay with reaction-time & SOP telemetry.",
      "Packaged ruggedized portable headsets for rapid base deployment.",
      "Exported offline audit-ready readiness reports with zero cloud footprint.",
    ],
    techStackJson: [
      "Unreal / Unity",
      "OpenXR",
      "Local LAN Sync",
      "Instructor Tablet",
      "C# Physics",
      "Spatial Audio",
      "After-Action Replay",
      "Air-Gapped Pod",
    ],
    whyItWorksJson: [
      "100% on-premise air-gapped security with zero cloud dependency.",
      "Synchronized multi-user tactical & CBRN team rehearsals.",
      "Instructor tablet dynamically injects live hazard branches.",
      "Instant after-action telemetry & decision-time replay.",
    ],
    beforeItemsJson: [
      "Infrequent, high-cost physical field drills",
      "No granular timing or error analytics",
      "Limited multi-unit tactical coordination",
      "Cloud dependency blocked on secure bases",
    ],
    afterItemsJson: [
      "On-demand multi-user tactical rehearsals",
      "Instant after-action replay & scoring",
      "100% air-gapped local LAN security",
      "Dynamic instructor-triggered hazard drills",
    ],
    ctaTitle: "Deploy Air-Gapped Command Simulation Pods",
    ctaSubtitle: "Built for zero-cloud public sector and defense readiness.",
    ctaButtonLabel: "Request Similar Deployment",
    coverImageUrl: "/images/industries/card-defense.png",
  },
  {
    id: "cs5",
    slug: "infrastructure-height-crane-vr",
    industrySlug: "infrastructure-and-epc",
    industryName: "Infrastructure & EPC",
    moduleTag: "Work at Height",
    clientName: "Metro & Highway EPC Consortium",
    eyebrowBadge: "INFRASTRUCTURE & EPC · METRO & VIADUCTS",
    heading: "Elevated Viaduct Work-at-Height & Heavy Crane Rigging VR",
    summary:
      "Standardized scaffold rigging, twin-lanyard fall arrest, and tower-crane blind-lift signaling across active metro viaduct sites.",
    cardTags: "Work at Height · Crane Rigging · 12 Sites",
    metaPlatform: "Standalone VR, Site Training Vans",
    metaTimeline: "10 Weeks",
    metaRegion: "India (12 Metro Corridors)",
    isHeroFeatured: false,
    resultsKpisJson: [
      { value: "88%", label: "Harness Compliance" },
      { value: "76%", label: "Faster Site Induction" },
      { value: "12", label: "Active Corridors" },
      { value: "0", label: "Live Height Exposure" },
    ],
    overviewBody:
      "Built portable VR training stations deployed directly inside site induction vans so elevated-work crews and riggers master anchor inspection, wind-load protocols, and crane hand signals before climbing.",
    targetWorkforce: "Riggers, Scaffolders & Site Supervisors",
    projectType: "Portable Field VR Safety",
    projectYear: 2025,
    challengesJson: [
      "High migrant contractor turnover required rapid daily safety qualification.",
      "Improper lanyard tie-off and scaffold gaps caused recurring audit findings.",
      "Tower-crane blind lifts lacked safe ways to drill rigger-operator signaling.",
      "Active viaduct sites could not spare crane time for hands-on training.",
    ],
    solutionsJson: [
      "Recreated elevated metro piers with realistic wind sway and drop zones.",
      "Enforced 100% tie-off, harness buckle, and anchor-point inspection steps.",
      "Built multi-role crane lift drills with standard hand & radio signals.",
      "Shipped rugged offline VR kits running inside mobile site induction vans.",
    ],
    techStackJson: [
      "Unity XR",
      "OpenXR",
      "Standalone VR",
      "C# Physics",
      "Multilingual VO",
      "SCORM 1.2",
      "Offline Kiosk",
      "Analytics Hub",
    ],
    whyItWorksJson: [
      "Real height vertigo & wind-load cues build genuine safety reflexes.",
      "Zero crane downtime or elevated fall risk during induction.",
      "Visual-first regional audio works across multilingual site crews.",
      "Automated pass/fail cards issued before site entry badges.",
    ],
    beforeItemsJson: [
      "Brief toolbox talks with low retention",
      "No hands-on crane signaling rehearsal",
      "Manual contractor safety sign-offs",
      "High onboarding time per corridor",
    ],
    afterItemsJson: [
      "88% verified harness & tie-off accuracy",
      "76% faster daily contractor induction",
      "Standardized lift drills across 12 corridors",
      "Audit-ready digital compliance logs",
    ],
    ctaTitle: "Deploy Portable VR Safety Across Your EPC Sites",
    ctaSubtitle: "Certify height-work and rigging teams faster with zero live risk.",
    ctaButtonLabel: "Request Similar Deployment",
    coverImageUrl: "/images/industries/card-infra.png",
  },
  {
    id: "cs6",
    slug: "pharma-cleanroom-gmp-vr",
    industrySlug: "pharma-and-healthcare",
    industryName: "Pharma & Healthcare",
    moduleTag: "Fire & Chemical",
    clientName: "Sterile Biopharma Manufacturing",
    eyebrowBadge: "PHARMA & HEALTHCARE · CLEANROOM GMP",
    heading: "ISO-5 Cleanroom Gowning, Aseptic SOP & Solvent Spill VR",
    summary:
      "Accelerated sterile gowning qualification, bioreactor batch-changeover SOPs, and chemical spill response without consuming cleanroom consumables.",
    cardTags: "Aseptic GMP · Chemical Spill · 4 Facilities",
    metaPlatform: "Standalone VR, Enterprise LMS",
    metaTimeline: "9 Weeks",
    metaRegion: "India & EU Export Plants",
    isHeroFeatured: false,
    resultsKpisJson: [
      { value: "97%", label: "Gowning SOP Accuracy" },
      { value: "65%", label: "Less Consumable Waste" },
      { value: "4", label: "GMP Facilities" },
      { value: "100%", label: "Audit Trail Ready" },
    ],
    overviewBody:
      "Delivered sterile-suite VR twins enabling pharma operators to practice ISO-5 gowning sequences, laminar-flow handling, and solvent-bay spill containment before entering live cleanrooms.",
    targetWorkforce: "Cleanroom Operators & QA Technicians",
    projectType: "GMP & Lab Safety VR",
    projectYear: 2025,
    challengesJson: [
      "Live cleanroom walkthroughs risked batch contamination and gown waste.",
      "Strict FDA/EU GMP audits demanded step-level operator qualification logs.",
      "Solvent-bay chemical spills were impossible to rehearse safely on site.",
      "New hires took weeks to qualify for aseptic transfer operations.",
    ],
    solutionsJson: [
      "Built a 1:1 ISO-5 cleanroom airlock and sterile transfer VR environment.",
      "Tracked glove touchpoints, gown sequence errors, and laminar-flow discipline.",
      "Added interactive solvent spill containment, SDS lookup, and eyewash drills.",
      "Integrated xAPI qualification records directly into the QA training LMS.",
    ],
    techStackJson: [
      "Unity XR",
      "OpenXR",
      "Standalone VR",
      "xAPI Telemetry",
      "SCORM 1.2",
      "3D CAD Twin",
      "Spatial Audio",
      "QA Dashboard",
    ],
    whyItWorksJson: [
      "Zero contamination risk or sterile gowning consumable waste.",
      "Exact touchpoint tracking catches micro-deviations early.",
      "Audit-ready digital SOP records for regulatory inspections.",
      "Consistent aseptic training across all export facilities.",
    ],
    beforeItemsJson: [
      "Expensive sterile gown waste during training",
      "Contamination risk from novice room entries",
      "Paper-based SOP sign-offs for audits",
      "No hands-on chemical spill rehearsal",
    ],
    afterItemsJson: [
      "97% first-pass cleanroom gowning accuracy",
      "65% reduction in training consumable cost",
      "100% digital audit trail synced to LMS",
      "Repeatable solvent spill & emergency drills",
    ],
    ctaTitle: "Accelerate GMP & Cleanroom Readiness in VR",
    ctaSubtitle: "Qualify sterile-suite operators faster with zero batch risk.",
    ctaButtonLabel: "Request Similar Deployment",
    coverImageUrl: "/images/industries/card-pharma.png",
  },
];

async function resolveMediaUrlMap(ids: unknown[]): Promise<Map<string, string>> {
  const cleanIds = Array.from(
    new Set(ids.filter((v): v is string => Boolean(v)).map((v) => String(v))),
  );
  const map = new Map<string, string>();
  if (cleanIds.length === 0) return map;
  const docs = (await MediaAssetModel.find(
    { _id: { $in: cleanIds } },
    { imageUrl: 1, videoUrl: 1 },
  ).lean()) as Record<string, unknown>[];
  for (const d of docs) {
    const url = (d.imageUrl as string) || (d.videoUrl as string);
    if (url) map.set(String(d._id), url);
  }
  return map;
}

export async function getTrustedLeaders(
  page: "home" | "hse" | "industries" | "case_studies",
): Promise<PublicLeader[]> {
  "use cache";
  cacheTag("industry_leaders");
  if (!hasMongoUri()) return FALLBACK_LEADERS;
  try {
    await connectDb();
    const rows = (await IndustryLeaderModel.find({ isActive: true })
      .sort({ sortOrder: 1 })
      .lean()) as Record<string, unknown>[];

    if (rows.length === 0) return FALLBACK_LEADERS;

    const mediaMap = await resolveMediaUrlMap(rows.map((r) => r.logoImageId));

    return rows
      .filter((r) => {
        if (r.showOnAll) return true;
        if (page === "home") return Boolean(r.showOnHome);
        if (page === "hse") return Boolean(r.showOnHse);
        if (page === "industries") return Boolean(r.showOnIndustries);
        return Boolean(r.showOnCaseStudies);
      })
      .map((r) => ({
        id: String(r._id),
        companyName: String(r.companyName ?? ""),
        logoUrl: r.logoImageId ? mediaMap.get(String(r.logoImageId)) ?? null : null,
      }));
  } catch {
    return FALLBACK_LEADERS;
  }
}

export async function getHomePageData() {
  "use cache";
  cacheTag("home", "blogs", "industries", "case_studies", "industry_leaders");
  if (!hasMongoUri()) {
    return {
      leaders: FALLBACK_LEADERS,
      solutions: FALLBACK_SOLUTIONS,
      industries: FALLBACK_INDUSTRIES.slice(0, 5),
      caseStudies: FALLBACK_CASE_STUDIES.slice(0, 4).map((c) => ({
        ...c,
        techStackJson: normalizeTechStack(c.techStackJson),
      })),
      testimonials: FALLBACK_TESTIMONIALS,
      faqs: FALLBACK_FAQS,
      blogs: FALLBACK_BLOGS,
      blogViewAllUrl: null as string | null,
    };
  }
  try {
    await connectDb();
    const [
      leaders,
      solRows,
      homeIndRows,
      allIndustries,
      featuredCsRows,
      allCaseStudies,
      testRows,
      faqRows,
      blogSettingsDoc,
      allBlogRows,
    ] = await Promise.all([
      getTrustedLeaders("home"),
      OurSolutionModel.find({ isActive: true }).sort({ sortOrder: 1 }).limit(3).lean(),
      MainIndustryPageModel.find({ isVisible: true }).sort({ sortOrder: 1 }).lean(),
      getIndustriesList(),
      HomepageFeaturedCaseStudyModel.find().sort({ sortOrder: 1 }).lean(),
      getCaseStudiesList(),
      HomeTestimonialModel.find().sort({ slotNumber: 1 }).limit(10).lean(),
      HomeFaqModel.find().sort({ slotNumber: 1 }).limit(5).lean(),
      HomepageBlogSettingsModel.findOne({ singletonId: 1 }).lean(),
      BlogModel.find({ isPublished: true }).lean(),
    ]);

    const blogSettings = blogSettingsDoc as Record<string, unknown> | null;
    const blogSortMode = String(blogSettings?.sortMode ?? "by_date");
    const blogFilterIndustry = String(blogSettings?.filterIndustry ?? "").trim().toLowerCase();
    const blogLimit = Math.max(1, Math.min(12, Number(blogSettings?.displayLimit ?? 3)));

    const sortedBlogs = [...(allBlogRows as Record<string, unknown>[])].sort((a, b) => {
      const aTime = a.publishedAt ? new Date(String(a.publishedAt)).getTime() : 0;
      const bTime = b.publishedAt ? new Date(String(b.publishedAt)).getTime() : 0;
      if (blogSortMode === "custom") {
        const aOrd = typeof a.customOrder === "number" ? a.customOrder : Number.MAX_SAFE_INTEGER;
        const bOrd = typeof b.customOrder === "number" ? b.customOrder : Number.MAX_SAFE_INTEGER;
        if (aOrd !== bOrd) return aOrd - bOrd;
        return bTime - aTime;
      }
      if (blogSortMode === "by_industry" && blogFilterIndustry) {
        const aMatch = String(a.industry ?? "").trim().toLowerCase() === blogFilterIndustry ? 0 : 1;
        const bMatch = String(b.industry ?? "").trim().toLowerCase() === blogFilterIndustry ? 0 : 1;
        if (aMatch !== bMatch) return aMatch - bMatch;
        return bTime - aTime;
      }
      return bTime - aTime;
    });
    const blogRows = sortedBlogs.slice(0, blogLimit);

    const resolvedHomeIndustries: PublicIndustry[] = [];
    if (homeIndRows.length > 0) {
      for (const row of homeIndRows as Record<string, unknown>[]) {
        const key = String(row.industryId ?? "").trim();
        if (!key) continue;
        const match = allIndustries.find((ind) => ind.slug === key || ind.id === key);
        if (match && !resolvedHomeIndustries.some((x) => x.slug === match.slug)) {
          resolvedHomeIndustries.push(match);
        }
        if (resolvedHomeIndustries.length >= 5) break;
      }
    }
    const homeIndustries =
      resolvedHomeIndustries.length > 0 ? resolvedHomeIndustries : allIndustries.slice(0, 5);

    const resolvedFeaturedStudies: PublicCaseStudy[] = [];
    if (featuredCsRows.length > 0) {
      for (const row of featuredCsRows as Record<string, unknown>[]) {
        const key = String(row.caseStudyId ?? "").trim();
        if (!key) continue;
        const match = allCaseStudies.find((s) => s.slug === key || s.id === key);
        if (match && !resolvedFeaturedStudies.some((x) => x.slug === match.slug)) {
          resolvedFeaturedStudies.push(match);
        }
        if (resolvedFeaturedStudies.length >= 4) break;
      }
    }
    const homeCaseStudies =
      resolvedFeaturedStudies.length > 0 ? resolvedFeaturedStudies : allCaseStudies.slice(0, 4);

    const mediaMap = await resolveMediaUrlMap([
      ...solRows.map((r) => (r as Record<string, unknown>).imageId),
      ...blogRows.map((r) => (r as Record<string, unknown>).coverImageId),
    ]);

    return {
      leaders,
      solutions: (solRows.length
        ? solRows.map((d) => {
            const s = serializeDoc(d as Record<string, unknown>) as Record<string, unknown>;
            const imgId = s.imageId ? String(s.imageId) : null;
            return {
              ...s,
              imageUrl: (imgId && mediaMap.get(imgId)) || "/images/home/sol-hse.png",
            };
          })
        : FALLBACK_SOLUTIONS) as PublicSolution[],
      industries: homeIndustries,
      caseStudies: homeCaseStudies,
      testimonials: (testRows.length
        ? testRows.map((d) => serializeDoc(d as Record<string, unknown>))
        : FALLBACK_TESTIMONIALS) as PublicTestimonial[],
      faqs: (faqRows.length
        ? faqRows.map((d) => serializeDoc(d as Record<string, unknown>))
        : FALLBACK_FAQS) as PublicFaq[],
      blogs: (blogRows.length
        ? blogRows.map((d) => {
            const b = serializeDoc(d as Record<string, unknown>) as Record<string, unknown>;
            const imgId = b.coverImageId ? String(b.coverImageId) : null;
            return {
              ...b,
              imageUrl: (imgId && mediaMap.get(imgId)) || "/images/home/sol-hse.png",
            };
          })
        : FALLBACK_BLOGS) as PublicBlog[],
      blogViewAllUrl: String(blogSettings?.viewAllUrl ?? "").trim() || null,
    };
  } catch {
    return {
      leaders: FALLBACK_LEADERS,
      solutions: FALLBACK_SOLUTIONS,
      industries: FALLBACK_INDUSTRIES.slice(0, 5),
      caseStudies: FALLBACK_CASE_STUDIES.slice(0, 4).map((c) => ({
        ...c,
        techStackJson: normalizeTechStack(c.techStackJson),
      })),
      testimonials: FALLBACK_TESTIMONIALS,
      faqs: FALLBACK_FAQS,
      blogs: FALLBACK_BLOGS,
      blogViewAllUrl: null as string | null,
    };
  }
}

export async function getPageConfig(
  pageKey: "hse" | "case_studies",
  fallbackKpis: KpiItem[],
  fallbackHero: PageHeroConfig,
): Promise<{ kpis: KpiItem[]; hero: PageHeroConfig }> {
  "use cache";
  cacheTag(pageKey, "page_kpis");
  if (!hasMongoUri()) return { kpis: fallbackKpis, hero: fallbackHero };
  try {
    await connectDb();
    const doc = (await PageKpisModel.findOne({ pageKey }).lean()) as Record<
      string,
      unknown
    > | null;
    if (!doc) return { kpis: fallbackKpis, hero: fallbackHero };

    const kpis =
      Array.isArray(doc.kpisJson) && doc.kpisJson.length > 0
        ? (doc.kpisJson as Record<string, unknown>[]).slice(0, 4).map((k) => ({
            value: String(k.value ?? ""),
            label: String(k.label ?? ""),
            subtext: String(k.subtext ?? k.sub ?? ""),
          }))
        : fallbackKpis;

    const rawHero =
      doc.heroJson && typeof doc.heroJson === "object"
        ? (doc.heroJson as Record<string, unknown>)
        : null;

    let resolvedMediaUrl = String(rawHero?.mediaUrl ?? "").trim();
    const mediaId = rawHero?.mediaId ? String(rawHero.mediaId) : null;
    if (mediaId) {
      const mediaMap = await resolveMediaUrlMap([mediaId]);
      const fromDb = mediaMap.get(mediaId);
      if (fromDb) resolvedMediaUrl = fromDb;
    }

    const hero: PageHeroConfig = rawHero
      ? {
          title: String(rawHero.title || fallbackHero.title),
          subtitle: String(rawHero.subtitle ?? fallbackHero.subtitle),
          description: String(rawHero.description ?? fallbackHero.description),
          mediaType: rawHero.mediaType === "video" ? "video" : "image",
          mediaUrl: resolvedMediaUrl || fallbackHero.mediaUrl,
          mediaId,
        }
      : fallbackHero;

    return { kpis, hero };
  } catch {
    return { kpis: fallbackKpis, hero: fallbackHero };
  }
}

export async function getPageKpis(
  pageKey: "hse" | "case_studies",
  fallback: KpiItem[],
): Promise<KpiItem[]> {
  const { kpis } = await getPageConfig(pageKey, fallback, {
    title: "",
    subtitle: "",
    description: "",
    mediaType: "image",
    mediaUrl: "",
  });
  return kpis;
}

export async function getHsePageData() {
  "use cache";
  cacheTag("hse", "case_studies", "industry_leaders");
  if (!hasMongoUri()) {
    return {
      leaders: FALLBACK_LEADERS,
      drills: FALLBACK_HSE_DRILLS,
      modules: FALLBACK_HSE_MODULES,
      caseStudies: FALLBACK_CASE_STUDIES.slice(0, 2),
    };
  }
  try {
    await connectDb();
    const [leaders, drillRows, moduleRows] = await Promise.all([
      getTrustedLeaders("hse"),
      HseHighConsequenceDrillModel.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
      HseModuleModel.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
    ]);
    const moduleMediaMap = await resolveMediaUrlMap(
      moduleRows.map((m) => (m as Record<string, unknown>).imageId),
    );
    return {
      leaders,
      drills: (drillRows.length
        ? drillRows.map((d) => serializeDoc(d as Record<string, unknown>))
        : FALLBACK_HSE_DRILLS) as PublicHseDrill[],
      modules: (moduleRows.length
        ? moduleRows.map((d) => {
            const m = serializeDoc(d as Record<string, unknown>) as Record<string, unknown>;
            const imgId = m.imageId ? String(m.imageId) : null;
            return {
              ...m,
              imageUrl: imgId ? moduleMediaMap.get(imgId) : undefined,
            };
          })
        : FALLBACK_HSE_MODULES) as PublicHseModule[],
      caseStudies: FALLBACK_CASE_STUDIES.slice(0, 2),
    };
  } catch {
    return {
      leaders: FALLBACK_LEADERS,
      drills: FALLBACK_HSE_DRILLS,
      modules: FALLBACK_HSE_MODULES,
      caseStudies: FALLBACK_CASE_STUDIES.slice(0, 2),
    };
  }
}

export async function getIndustriesList(): Promise<PublicIndustry[]> {
  "use cache";
  cacheTag("industries");
  if (!hasMongoUri()) return FALLBACK_INDUSTRIES;
  try {
    await connectDb();
    const rows = (await IndustryModel.find({ isActive: true }).lean()) as Record<
      string,
      unknown
    >[];
    if (!rows.length) return FALLBACK_INDUSTRIES;

    const mediaMap = await resolveMediaUrlMap(
      rows.flatMap((r) => [r.heroImageId, r.cardImageId]),
    );

    const bySlug = new Map<string, PublicIndustry>(
      FALLBACK_INDUSTRIES.map((item) => [item.slug, item]),
    );

    for (const raw of rows) {
      const doc = serializeDoc(raw) as Record<string, unknown>;
      const slug = String(doc.slug ?? "");
      if (!slug) continue;
      const existing = bySlug.get(slug);
      const imgId = doc.heroImageId
        ? String(doc.heroImageId)
        : doc.cardImageId
          ? String(doc.cardImageId)
          : null;
      const resolvedUrl = (imgId && mediaMap.get(imgId)) || existing?.imageUrl || "/images/industries/card-power.png";
      const kpis =
        Array.isArray(doc.kpisJson) && doc.kpisJson.length > 0
          ? (doc.kpisJson as KpiItem[])
          : existing?.kpisJson ?? [];

      bySlug.set(slug, {
        id: String(doc.id),
        slug,
        name: String(doc.name ?? existing?.name ?? slug),
        cardSubtitle: String(doc.cardSubtitle ?? existing?.cardSubtitle ?? ""),
        navIcon: String(doc.navIcon || existing?.navIcon || ""),
        heroBadge: String(doc.heroBadge || existing?.heroBadge || `${String(doc.name ?? "").toUpperCase()} · VR`),
        heroTitle: String(doc.heroTitle || existing?.heroTitle || String(doc.name ?? "")),
        heroSubtitle: String(doc.heroSubtitle || existing?.heroSubtitle || ""),
        heroBody: String(doc.heroBody || existing?.heroBody || ""),
        heroCtaLabel: String(doc.heroCtaLabel || existing?.heroCtaLabel || "BOOK SECTOR DEMO"),
        kpisJson: kpis,
        imageUrl: resolvedUrl,
        slantedImageUrl: existing?.slantedImageUrl ?? resolvedUrl,
      });
    }

    return Array.from(bySlug.values());
  } catch {
    return FALLBACK_INDUSTRIES;
  }
}

export async function getIndustryDetail(slug: string) {
  "use cache";
  cacheTag("industries");
  const all = await getIndustriesList();
  const industry = all.find((i) => i.slug === slug) ?? null;
  if (!industry) return null;

  const fallbackSteps = [
    { id: "st1", stepNumber: "01", title: "Risk Context", description: `Map critical ${industry.name} hazards, SOPs, and workforce skill gaps.` },
    { id: "st2", stepNumber: "02", title: "1:1 Twin Build", description: "Model facility environments, equipment interlocks, and failure states." },
    { id: "st3", stepNumber: "03", title: "Pilot & Calibrate", description: "Validate drills with HSE leads and tune AI coaching checkpoints." },
    { id: "st4", stepNumber: "04", title: "Multi-Site Rollout", description: "Deploy to standalone headsets/kiosks with SCORM & xAPI sync." },
  ];

  const fallbackDemo = {
    badgeText: "PILOT DEPLOYMENT BLUEPRINT",
    cardTitle: `${industry.name} XR Training Pods`,
    highlightTags: "100% On-Premise • Multi-User Ready • Audit Traceable",
    bulletPoints: [
      "Objective error logs & safety scorecards per trainee",
      "Standalone VR headsets, plant kiosks & SCORM/xAPI sync",
      "Custom facility SOP calibration in 6 weeks",
    ],
    ctaLabel: "Schedule Sector Demo",
  };

  if (!hasMongoUri()) {
    return {
      industry,
      allIndustries: all,
      modules: FALLBACK_HSE_MODULES.slice(0, 4),
      caseStudies: FALLBACK_CASE_STUDIES.filter((c) => c.industrySlug === slug)
        .concat(FALLBACK_CASE_STUDIES.filter((c) => c.industrySlug !== slug))
        .slice(0, 2),
      steps: fallbackSteps,
      demoCard: fallbackDemo,
    };
  }

  try {
    await connectDb();
    const isValidObjectId = /^[a-f\d]{24}$/i.test(industry.id);
    const [portfolio, hseModules, steps, demoDoc, linkedStudies, allCaseStudies] = await Promise.all([
      isValidObjectId
        ? IndustryTrainingPortfolioModel.find({ industryId: industry.id, isActive: true })
            .sort({ sortOrder: 1 })
            .lean()
        : Promise.resolve([]),
      HseModuleModel.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
      isValidObjectId
        ? IndustryComplianceStepModel.find({ industryId: industry.id, isActive: true })
            .sort({ sortOrder: 1 })
            .lean()
        : Promise.resolve([]),
      isValidObjectId
        ? IndustryComplianceDemoCardModel.findOne({ industryId: industry.id, isActive: true }).lean()
        : Promise.resolve(null),
      isValidObjectId
        ? IndustryFeaturedCaseStudyModel.find({ industryId: industry.id })
            .sort({ sortOrder: 1 })
            .lean()
        : Promise.resolve([]),
      getCaseStudiesList(),
    ]);

    const hseById = new Map<string, Record<string, unknown>>();
    const hseByTitle = new Map<string, Record<string, unknown>>();
    for (const hm of hseModules as Record<string, unknown>[]) {
      hseById.set(String(hm._id), hm);
      const t = String(hm.title ?? "").trim().toLowerCase();
      if (t) hseByTitle.set(t, hm);
    }

    const moduleMediaMap = await resolveMediaUrlMap([
      ...portfolio.map((p) => (p as Record<string, unknown>).imageId),
      ...hseModules.map((hm) => (hm as Record<string, unknown>).imageId),
    ]);

    const linkedCaseStudyIds = new Set(
      linkedStudies.map((ls) => String((ls as Record<string, unknown>).caseStudyId ?? "")),
    );
    const selectedCaseStudies =
      linkedCaseStudyIds.size > 0
        ? allCaseStudies.filter(
            (cs) => linkedCaseStudyIds.has(cs.id) || linkedCaseStudyIds.has(cs.slug),
          )
        : [];
    const fallbackCaseStudies = allCaseStudies
      .filter((c) => c.industrySlug === slug)
      .concat(allCaseStudies.filter((c) => c.industrySlug !== slug))
      .slice(0, 2);

    const liveFallbackModules: PublicHseModule[] =
      hseModules.length > 0
        ? (hseModules as Record<string, unknown>[]).slice(0, 4).map((m) => {
            const imgId = m.imageId ? String(m.imageId) : null;
            return {
              id: String(m._id),
              title: String(m.title ?? ""),
              category: String(m.category ?? industry.name),
              badgeTag: String(m.badgeTag ?? "VR MODULE"),
              shortDesc: String(m.shortDesc ?? ""),
              durationMins: Number(m.durationMins ?? 25),
              trainingMode: String(m.trainingMode ?? "Learn / Test"),
              hardwareSync: Boolean(m.hardwareSync),
              imageUrl: imgId ? moduleMediaMap.get(imgId) : undefined,
            };
          })
        : FALLBACK_HSE_MODULES.slice(0, 4);

    return {
      industry,
      allIndustries: all,
      modules: portfolio.length
        ? portfolio.map((p) => {
            const rec = p as Record<string, unknown>;
            const linkedId = rec.linkedHseModuleId ? String(rec.linkedHseModuleId) : null;
            const titleKey = String(rec.title ?? "").trim().toLowerCase();
            const liveHse =
              (linkedId && hseById.get(linkedId)) || (titleKey && hseByTitle.get(titleKey)) || null;
            const liveHseImgId = liveHse?.imageId ? String(liveHse.imageId) : null;
            const portfolioImgId = rec.imageId ? String(rec.imageId) : null;
            return {
              id: String(rec._id),
              title: String(rec.title ?? ""),
              category: industry.name,
              badgeTag: String(rec.badgeTag ?? ""),
              shortDesc: String(rec.shortDesc ?? ""),
              durationMins: 25,
              trainingMode: String(rec.durationTime ?? "25 mins"),
              hardwareSync: false,
              imageUrl:
                (liveHseImgId && moduleMediaMap.get(liveHseImgId)) ||
                (portfolioImgId && moduleMediaMap.get(portfolioImgId)) ||
                undefined,
            };
          })
        : liveFallbackModules,
      caseStudies: selectedCaseStudies.length > 0 ? selectedCaseStudies : fallbackCaseStudies,
      steps: steps.length
        ? (steps.map((s) => serializeDoc(s as Record<string, unknown>)) as typeof fallbackSteps)
        : fallbackSteps,
      demoCard: demoDoc
        ? (serializeDoc(demoDoc as Record<string, unknown>) as unknown as typeof fallbackDemo)
        : fallbackDemo,
    };
  } catch {
    return {
      industry,
      allIndustries: all,
      modules: FALLBACK_HSE_MODULES.slice(0, 4),
      caseStudies: FALLBACK_CASE_STUDIES.slice(0, 2),
      steps: fallbackSteps,
      demoCard: fallbackDemo,
    };
  }
}

export async function getCaseStudiesList(): Promise<PublicCaseStudy[]> {
  "use cache";
  cacheTag("case_studies");
  if (!hasMongoUri()) return FALLBACK_CASE_STUDIES;
  try {
    await connectDb();
    const rows = (await CaseStudyModel.find({})
      .sort({ sortOrder: 1 })
      .lean()) as Record<string, unknown>[];
    if (!rows.length) return FALLBACK_CASE_STUDIES;

    const mediaMap = await resolveMediaUrlMap(
      rows.flatMap((r) => [r.coverImageId, r.heroVideoId]),
    );
    const bySlug = new Map<string, PublicCaseStudy>(
      FALLBACK_CASE_STUDIES.map((item) => [item.slug, item]),
    );

    for (const r of rows) {
      const s = serializeDoc(r) as Record<string, unknown>;
      const slug = String(s.slug ?? "");
      if (!slug) continue;
      if (r.isActive === false) {
        bySlug.delete(slug);
        continue;
      }
      const existing = bySlug.get(slug);
      const coverId = s.coverImageId ? String(s.coverImageId) : null;
      const videoId = s.heroVideoId ? String(s.heroVideoId) : null;
      const eyebrow = String(s.eyebrowBadge || existing?.eyebrowBadge || "ENTERPRISE · CASE STUDY");

      bySlug.set(slug, {
        ...(existing ?? FALLBACK_CASE_STUDIES[0]),
        ...(s as unknown as Partial<PublicCaseStudy>),
        id: String(s.id),
        slug,
        eyebrowBadge: eyebrow,
        industrySlug: existing?.industrySlug ?? slug,
        industryName: eyebrow.split("·")[0]?.trim() || existing?.industryName || "Enterprise",
        coverImageUrl:
          (coverId && mediaMap.get(coverId)) ||
          existing?.coverImageUrl ||
          "/images/case-studies/cs-loto.png",
        heroVideoUrl: (videoId && mediaMap.get(videoId)) || null,
        challengesJson:
          Array.isArray(s.challengesJson) && s.challengesJson.length > 0
            ? (s.challengesJson as string[])
            : existing?.challengesJson ?? [],
        solutionsJson:
          Array.isArray(s.solutionsJson) && s.solutionsJson.length > 0
            ? (s.solutionsJson as string[])
            : existing?.solutionsJson ?? [],
        techStackJson:
          Array.isArray(s.techStackJson) && s.techStackJson.length > 0
            ? normalizeTechStack(s.techStackJson)
            : existing?.techStackJson ?? [],
      });
    }

    return Array.from(bySlug.values());
  } catch {
    return FALLBACK_CASE_STUDIES;
  }
}

export async function getCaseStudyDetail(slug: string) {
  "use cache";
  cacheTag("case_studies");
  const all = await getCaseStudiesList();
  const study = all.find((c) => c.slug === slug) ?? null;
  if (!study) return null;

  const fallbackHighlights: {
    id: string;
    title: string;
    imageUrl?: string;
  }[] = [
    { id: "h1", title: "Tactile LOTO Isolation" },
    { id: "h2", title: "1:1 Facility Digital Twin" },
    { id: "h3", title: "Arc-Flash PPE Grading" },
    { id: "h4", title: "SCORM & Shift Dashboard" },
  ];

  if (!hasMongoUri() || !/^[a-f\d]{24}$/i.test(study.id)) {
    return { study, allStudies: all, highlights: fallbackHighlights };
  }

  try {
    await connectDb();
    const highlights = (await CaseStudyHighlightModel.find({ caseStudyId: study.id })
      .sort({ sortOrder: 1 })
      .lean()) as Record<string, unknown>[];

    const mediaMap = await resolveMediaUrlMap(highlights.map((h) => h.imageId));

    return {
      study,
      allStudies: all,
      highlights: highlights.length
        ? highlights.map((h) => {
            const doc = serializeDoc(h) as Record<string, unknown>;
            const imgId = doc.imageId ? String(doc.imageId) : null;
            return {
              id: String(doc.id),
              title: String(doc.title ?? ""),
              imageUrl: imgId ? mediaMap.get(imgId) : undefined,
            };
          })
        : fallbackHighlights,
    };
  } catch {
    return { study, allStudies: all, highlights: fallbackHighlights };
  }
}
