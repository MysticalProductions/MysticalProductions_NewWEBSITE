"use client";

export type AdminSection =
  | "approvals"
  | "demo-requests"
  | "home"
  | "hse"
  | "industries"
  | "xr-tech"
  | "case-studies"
  | "about"
  | "media"
  | "users";

export type AdminRoleView = "admin" | "editor";

export interface ChangeFieldDiff {
  label: string;
  before?: string;
  after: string;
  beforeImageUrl?: string | null;
  afterImageUrl?: string | null;
}

export interface ChangeRequestItem {
  id: string;
  section:
    | "Home Page"
    | "Industries"
    | "VR Safety Training"
    | "Case Studies"
    | "About & Contact"
    | "XR Technologies";
  action: "New" | "Edit" | "Delete";
  status: "pending" | "approved" | "rejected";
  title: string;
  summary: string;
  submittedBy: string;
  submittedAt: string;
  reviewComment?: string;
  changes?: ChangeFieldDiff[];
}

export interface LeaderRow {
  id: string;
  companyName: string;
  logoUrl?: string;
  figmaCrop?: string;
  showOnHome: boolean;
  showOnHse: boolean;
  showOnIndustries: boolean;
  showOnCaseStudies: boolean;
}

export interface MediaAssetItem {
  id: string;
  filename: string;
  kind: "Video" | "Image" | "Logo";
  category: "home" | "case-studies" | "hse" | "industries";
  categoryLabel: string;
  previewUrl?: string;
  isObjectUrl?: boolean;
}

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  role: "admin" | "editor";
  isActive: boolean;
}

export const INITIAL_USERS: AdminUserItem[] = [
  {
    id: "u-1",
    name: "Admin",
    email: "admin@mysticalproductions.com",
    role: "admin",
    isActive: true,
  },
  {
    id: "u-2",
    name: "Riya Sharma",
    email: "riya@mysticalproductions.com",
    role: "editor",
    isActive: true,
  },
  {
    id: "u-3",
    name: "Arjun Verma",
    email: "arjun@mysticalproductions.com",
    role: "editor",
    isActive: true,
  },
];

export const INITIAL_CHANGE_REQUESTS: ChangeRequestItem[] = [
  {
    id: "cr-1",
    section: "Case Studies",
    action: "Edit",
    status: "pending",
    title: "Tata Power LOTO VR — Updated Hero Video & Testimonials",
    summary: "Replaced hero video with 4K cut and added 2 client quotes.",
    submittedBy: "Riya Sharma",
    submittedAt: "12 mins ago",
  },
  {
    id: "cr-2",
    section: "Industries",
    action: "New",
    status: "pending",
    title: "New Sector: Pharma & Cleanroom Operations",
    summary: "Added sector overview, 4 compliance steps, and demo card.",
    submittedBy: "Riya Sharma",
    submittedAt: "48 mins ago",
  },
  {
    id: "cr-3",
    section: "Home Page",
    action: "Edit",
    status: "pending",
    title: "Blog Section Order Updated to HSE Industry",
    summary: "Switched homepage insights to show latest HSE articles first.",
    submittedBy: "Riya Sharma",
    submittedAt: "2 hrs ago",
  },
  {
    id: "cr-4",
    section: "VR Safety Training",
    action: "New",
    status: "approved",
    title: "Added Arc Flash & Confined Space VR Modules",
    summary: "Published 2 new training modules to the catalog.",
    submittedBy: "Riya Sharma",
    submittedAt: "Today, 11:20 AM",
    reviewComment: "Looks great, pushed live.",
  },
  {
    id: "cr-5",
    section: "Home Page",
    action: "Edit",
    status: "rejected",
    title: "Updated FAQ #5 Copy",
    summary: "Expanded answer for multi-user VR headset support.",
    submittedBy: "Riya Sharma",
    submittedAt: "Yesterday",
    reviewComment: "Please shorten the answer to 2 lines.",
  },
];

export const INITIAL_LEADERS: LeaderRow[] = [
  {
    id: "ld-1",
    companyName: "TATA Power",
    figmaCrop: "h-[1582.09%] left-[-247.2%] top-[-34.33%] w-[987.58%]",
    showOnHome: true,
    showOnHse: true,
    showOnIndustries: true,
    showOnCaseStudies: true,
  },
  {
    id: "ld-2",
    companyName: "Adani",
    figmaCrop: "h-[1582.09%] left-[-370.59%] top-[-34.33%] w-[1039.22%]",
    showOnHome: true,
    showOnHse: true,
    showOnIndustries: true,
    showOnCaseStudies: true,
  },
  {
    id: "ld-3",
    companyName: "GAIL",
    figmaCrop: "h-[1582.09%] left-[-540%] top-[-34.33%] w-[1177.78%]",
    showOnHome: true,
    showOnHse: true,
    showOnIndustries: true,
    showOnCaseStudies: true,
  },
  {
    id: "ld-4",
    companyName: "Emcure",
    figmaCrop: "h-[1582.09%] left-[-562.58%] top-[-34.33%] w-[1025.81%]",
    showOnHome: true,
    showOnHse: true,
    showOnIndustries: true,
    showOnCaseStudies: true,
  },
  {
    id: "ld-5",
    companyName: "Indian Army",
    figmaCrop: "h-[1582.09%] left-[-784.09%] top-[-34.33%] w-[1204.55%]",
    showOnHome: true,
    showOnHse: true,
    showOnIndustries: true,
    showOnCaseStudies: true,
  },
  {
    id: "ld-6",
    companyName: "Chhattisgarh Government",
    figmaCrop: "h-[1582.09%] left-[-635.14%] top-[-34.33%] w-[859.46%]",
    showOnHome: true,
    showOnHse: true,
    showOnIndustries: true,
    showOnCaseStudies: true,
  },
];

export const INITIAL_MEDIA_ASSETS: MediaAssetItem[] = [
  {
    id: "ma-1",
    filename: "tata_power_loto_hero.mp4",
    kind: "Video",
    category: "case-studies",
    categoryLabel: "Case Studies",
    previewUrl: "/images/case-studies/cs-loto.png",
  },
  {
    id: "ma-2",
    filename: "substation_132kv_cover.png",
    kind: "Image",
    category: "case-studies",
    categoryLabel: "Case Studies",
    previewUrl: "/images/case-studies/tata-power.png",
  },
  {
    id: "ma-3",
    filename: "work_at_height_drill.png",
    kind: "Image",
    category: "hse",
    categoryLabel: "VR Safety Training",
    previewUrl: "/images/hse/drill-height.png",
  },
  {
    id: "ma-4",
    filename: "oil_gas_refinery_hero.png",
    kind: "Image",
    category: "industries",
    categoryLabel: "Industries",
    previewUrl: "/images/industries/card-oil-gas.png",
  },
  {
    id: "ma-5",
    filename: "mystical_logo.png",
    kind: "Logo",
    category: "home",
    categoryLabel: "Home Page",
    previewUrl: "/images/mp-logo.png",
  },
  {
    id: "ma-6",
    filename: "defence_cbrn_pod_demo.mp4",
    kind: "Video",
    category: "industries",
    categoryLabel: "Industries",
    previewUrl: "/images/industries/card-defense.png",
  },
];
