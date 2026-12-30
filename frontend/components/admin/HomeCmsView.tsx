"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Crop,
  Eye,
  FolderOpen,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  INITIAL_LEADERS,
  type AdminRoleView,
  type ChangeRequestItem,
  type LeaderRow,
} from "./AdminState";
import { ImageCropModal, presetFromSpec, type CropPreset } from "./ImageCropModal";
import { MediaPickerModal } from "./MediaPickerModal";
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

type HomeTab = "logos" | "solutions" | "featured-studies" | "testimonials" | "faqs" | "blogs";

interface SolutionItem {
  id: string;
  title: string;
  badgeText: string;
  description: string;
  imageUrl: string;
  imageId?: string | null;
  ctaLink: string;
  isActive: boolean;
}

interface FeaturedStudyItem {
  id: string;
  slug: string;
  title: string;
  industry: string;
  imageUrl: string;
  featured: boolean;
}

interface TestimonialItem {
  id: string;
  authorName: string;
  roleOrCompany: string;
  quoteText: string;
}

interface BlogItem {
  id: string;
  title: string;
  industry: string;
  imageUrl: string;
  coverImageId?: string | null;
  redirectUrl: string;
  isPublished: boolean;
  customOrder?: number | null;
  publishedAt?: string | null;
}

const INITIAL_SOLUTIONS: SolutionItem[] = [
  {
    id: "sol-1",
    title: "VR Safety Training",
    badgeText: "VR Safety",
    description:
      "Immersive, risk-free VR safety drills & LOTO simulations for high-risk sites.",
    imageUrl: "/images/home/sol-hse.png",
    ctaLink: "/hse-training",
    isActive: true,
  },
  {
    id: "sol-2",
    title: "Defence Simulations",
    badgeText: "Tactical XR",
    description:
      "Tactical mission rehearsal, CBRN drills, and air-gapped scenario simulations.",
    imageUrl: "/images/home/sol-defence.png",
    ctaLink: "/industries/government-and-defense",
    isActive: true,
  },
  {
    id: "sol-3",
    title: "AR Platform — IMMERSE",
    badgeText: "Spatial AR",
    description:
      "Interactive AR product visualization, 3D showrooms, and spatial commerce.",
    imageUrl: "/images/home/sol-ar-immerse.png",
    ctaLink: "/products",
    isActive: true,
  },
];

const INITIAL_FEATURED_STUDIES: FeaturedStudyItem[] = [
  {
    id: "fs-1",
    slug: "tata-power-loto-vr",
    title: "High-Risk Electrical & LOTO Substation Training",
    industry: "Power & Utilities",
    imageUrl: "/images/case-studies/cs-loto.png",
    featured: true,
  },
  {
    id: "fs-2",
    slug: "oil-gas-confined-space-loto",
    title: "Refinery Confined Space, H2S & LOTO Readiness",
    industry: "Oil & Gas",
    imageUrl: "/images/industries/card-oil-gas.png",
    featured: true,
  },
  {
    id: "fs-3",
    slug: "manufacturing-machine-guarding",
    title: "Machine Guarding, Robotic Cell & Hazmat Standardization",
    industry: "Manufacturing",
    imageUrl: "/images/industries/card-manufacturing.png",
    featured: true,
  },
  {
    id: "fs-4",
    slug: "defense-cbrn-readiness-pods",
    title: "Air-Gapped CBRN, Fire & Disaster Readiness Pods",
    industry: "Government & Defense",
    imageUrl: "/images/industries/card-defense.png",
    featured: true,
  },
  {
    id: "fs-5",
    slug: "infrastructure-height-crane-vr",
    title: "Elevated Viaduct Work-at-Height & Heavy Crane Rigging VR",
    industry: "Infrastructure & EPC",
    imageUrl: "/images/industries/card-infra.png",
    featured: false,
  },
  {
    id: "fs-6",
    slug: "pharma-cleanroom-gmp-vr",
    title: "ISO-5 Cleanroom Gowning, Aseptic SOP & Solvent Spill VR",
    industry: "Pharma & Healthcare",
    imageUrl: "/images/industries/card-pharma.png",
    featured: false,
  },
];

const INITIAL_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "t-1",
    authorName: "HSE Head · Power & Utilities",
    roleOrCompany: "Enterprise Deployment",
    quoteText: "VR hazard drills improved technician readiness before live substation entry.",
  },
  {
    id: "t-2",
    authorName: "L&D Director · Oil & Gas",
    roleOrCompany: "Multi-Site Refinery",
    quoteText: "Standardized SOP assessment helped L&D track safety compliance across sites.",
  },
  {
    id: "t-3",
    authorName: "Plant Operations Lead",
    roleOrCompany: "Heavy Manufacturing",
    quoteText: "Repeatable emergency scenarios streamlined induction training practices.",
  },
  {
    id: "t-4",
    authorName: "Safety Compliance Officer",
    roleOrCompany: "Infrastructure & EPC",
    quoteText: "Work-at-height simulations cut onboarding time by 82% with zero live exposure.",
  },
  {
    id: "t-5",
    authorName: "Training Commander",
    roleOrCompany: "Public Sector & Defense",
    quoteText: "Air-gapped multi-user command pods gave our teams measurable readiness logs.",
  },
  {
    id: "t-6",
    authorName: "VP Engineering",
    roleOrCompany: "Energy & Utilities",
    quoteText: "SCORM & xAPI integration synced every VR error log directly into our LMS.",
  },
];

const INITIAL_FAQS = [
  {
    q: "Can VR safety training run offline at remote plant sites?",
    a: "Yes. Standalone VR headsets run 100% offline and sync scorecards once connected.",
  },
  {
    q: "How long does it take to deploy a custom facility simulation?",
    a: "Standard safety modules deploy in 2 weeks; custom plant digital twins take 6–10 weeks.",
  },
  {
    q: "Does Mystical integrate with our existing LMS?",
    a: "Yes — we export SCORM 1.2, SCORM 2004, and xAPI completion records.",
  },
  {
    q: "Which VR headsets are supported?",
    a: "Meta Quest 3, Pico 4 Enterprise, HTC Vive Focus, and PC VR rigs.",
  },
  {
    q: "Can multiple trainees join the same safety drill together?",
    a: "Yes. Multi-user sessions allow supervisors and crews to rehearse SOPs simultaneously.",
  },
];

const INITIAL_BLOGS: BlogItem[] = [
  {
    id: "b-1",
    title: "Why VR LOTO Training Cuts Substation Incidents by 70%",
    industry: "HSE",
    imageUrl: "/images/case-studies/cs-loto.png",
    redirectUrl: "https://mysticalproductions.com/blog/vr-loto-safety",
    isPublished: true,
  },
  {
    id: "b-2",
    title: "Building 1:1 Industrial Digital Twins for Zero-Risk Drills",
    industry: "VR",
    imageUrl: "/images/home/sol-hse.png",
    redirectUrl: "https://mysticalproductions.com/blog/industrial-digital-twins",
    isPublished: true,
  },
  {
    id: "b-3",
    title: "How Air-Gapped XR Pods Enable Multi-User Tactical Rehearsal",
    industry: "AR",
    imageUrl: "/images/home/sol-defence.png",
    redirectUrl: "https://mysticalproductions.com/blog/air-gapped-xr-pods",
    isPublished: true,
  },
];

function LogoThumb({ row, large = false }: { row: LeaderRow; large?: boolean }) {
  const sizeClass = large ? "aspect-[16/7] w-[140px]" : "aspect-[16/7] w-28";
  if (row.logoUrl) {
    return (
      <div
        className={`flex ${sizeClass} shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white px-2`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={row.logoUrl}
          alt={row.companyName}
          className="max-h-full max-w-full object-contain"
        />
      </div>
    );
  }
  if (row.figmaCrop) {
    return (
      <div className={`relative ${sizeClass} shrink-0 overflow-hidden rounded-lg bg-white`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/home/figma-sheet.png"
          alt={row.companyName}
          className={`pointer-events-none absolute max-w-none ${row.figmaCrop}`}
        />
      </div>
    );
  }
  return (
    <div
      className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-lg border border-dashed border-[#314170] bg-[#0f162e] px-2 text-[10px] text-[#94a3b8]`}
    >
      No Image
    </div>
  );
}

export function HomeCmsView({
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
  const [tab, setTab] = useState<HomeTab>("logos");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [liveMode, setLiveMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<{
    kind: "logo" | "solution" | "blog";
    id: string;
  } | null>(null);
  const [cropSession, setCropSession] = useState<{
    src: string;
    isObjectUrl: boolean;
    fileName: string;
    preset: CropPreset;
    rawFile?: File;
    target:
      | { kind: "replace-logo"; id: string }
      | { kind: "new-logo" }
      | { kind: "solution"; id: string }
      | { kind: "blog"; id: string };
  } | null>(null);
  const [leaderImageIds, setLeaderImageIds] = useState<Record<string, string | null>>({});
  const [faqIds, setFaqIds] = useState<Record<number, string>>({});

  // 1. Client Logos
  const [leaders, setLeaders] = useState<LeaderRow[]>(INITIAL_LEADERS);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [addLogoOpen, setAddLogoOpen] = useState(false);
  const [newLogoName, setNewLogoName] = useState("");
  const [newLogoPreview, setNewLogoPreview] = useState<string | undefined>(undefined);
  const [newLogoFile, setNewLogoFile] = useState<File | null>(null);
  const [newLogoPages, setNewLogoPages] = useState({
    showOnHome: true,
    showOnHse: true,
    showOnIndustries: false,
    showOnCaseStudies: true,
  });

  // 2. Our Solutions
  const [solutions, setSolutions] = useState<SolutionItem[]>(INITIAL_SOLUTIONS);

  // 3. Featured Case Studies
  const [featuredStudies, setFeaturedStudies] =
    useState<FeaturedStudyItem[]>(INITIAL_FEATURED_STUDIES);
  const [featuredDbIds, setFeaturedDbIds] = useState<string[]>([]);

  // 4. Testimonials
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(INITIAL_TESTIMONIALS);
  const [deletedTestimonialIds, setDeletedTestimonialIds] = useState<string[]>([]);

  // 5. FAQs
  const [faqs, setFaqs] = useState(INITIAL_FAQS);

  // 6. Blogs
  const [blogs, setBlogs] = useState<BlogItem[]>(INITIAL_BLOGS);
  const initialBlogsRef = useRef<BlogItem[]>(INITIAL_BLOGS);
  const [deletedBlogIds, setDeletedBlogIds] = useState<string[]>([]);
  const [blogSettingsId, setBlogSettingsId] = useState<string | null>(null);
  const [blogSort, setBlogSort] = useState<"by_industry" | "by_date" | "custom">("by_date");
  const [blogIndustryFilter, setBlogIndustryFilter] = useState("HSE");
  const [blogViewAllUrl, setBlogViewAllUrl] = useState("");
  const initialBlogSettingsRef = useRef<{
    sortMode: "by_industry" | "by_date" | "custom";
    filterIndustry: string;
    viewAllUrl: string;
  }>({ sortMode: "by_date", filterIndustry: "HSE", viewAllUrl: "" });

  // File pickers
  const replaceLogoRef = useRef<HTMLInputElement>(null);
  const replaceLogoTargetRef = useRef<string | null>(null);
  const newLogoFileRef = useRef<HTMLInputElement>(null);
  const solutionImgRef = useRef<HTMLInputElement>(null);
  const solutionImgTargetRef = useRef<string | null>(null);
  const blogImgRef = useRef<HTMLInputElement>(null);
  const blogImgTargetRef = useRef<string | null>(null);
  const objectUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    let active = true;
    Promise.all([
      cmsList("industry_leaders"),
      cmsList("our_solutions"),
      cmsList("case_studies"),
      cmsList("homepage_featured_case_studies"),
      cmsList("home_testimonials"),
      cmsList("home_faqs"),
      cmsList("blogs"),
      cmsList("homepage_blog_settings"),
      fetchMediaAssets(),
    ]).then(
      ([
        dbLeaders,
        dbSolutions,
        dbCaseStudies,
        dbFeaturedCs,
        dbTestimonials,
        dbFaqs,
        dbBlogs,
        dbBlogSettings,
        mediaRows,
      ]) => {
      if (!active || dbLeaders === null) return;
      setLiveMode(true);
      const mediaUrlById = new Map<string, string>();
      for (const m of mediaRows ?? []) {
        if (m.imageUrl) mediaUrlById.set(m.id, m.imageUrl);
      }

      if (dbLeaders.length > 0) {
        const defaultCropByName = new Map(
          INITIAL_LEADERS.map((l) => [l.companyName.trim().toLowerCase(), l.figmaCrop]),
        );
        const imgMap: Record<string, string | null> = {};
        setLeaders(
          dbLeaders.map((r) => {
            const id = String(r.id);
            const companyName = String(r.companyName ?? "");
            const logoId = (r.logoImageId as string | null) ?? null;
            const logoUrl = logoId ? mediaUrlById.get(logoId) : undefined;
            imgMap[id] = logoId;
            return {
              id,
              companyName,
              logoUrl,
              figmaCrop: logoUrl ? undefined : defaultCropByName.get(companyName.trim().toLowerCase()),
              showOnHome: Boolean(r.showOnHome),
              showOnHse: Boolean(r.showOnHse),
              showOnIndustries: Boolean(r.showOnIndustries),
              showOnCaseStudies: Boolean(r.showOnCaseStudies),
            };
          }),
        );
        setLeaderImageIds(imgMap);
      }

      if (dbSolutions && dbSolutions.length > 0) {
        setSolutions(
          dbSolutions.slice(0, 3).map((r) => {
            const imgId = (r.imageId as string | null) ?? null;
            return {
              id: String(r.id),
              title: String(r.title ?? ""),
              badgeText: String(r.badgeText ?? ""),
              description: String(r.description ?? ""),
              imageId: imgId,
              imageUrl: (imgId && mediaUrlById.get(imgId)) || "/images/home/sol-hse.png",
              ctaLink: String(r.ctaLink ?? "/hse-training"),
              isActive: r.isActive !== false,
            };
          }),
        );
      }

      if (dbTestimonials && dbTestimonials.length > 0) {
        const sortedTestimonials = [...dbTestimonials].sort(
          (a, b) => Number(a.slotNumber ?? 0) - Number(b.slotNumber ?? 0),
        );
        setTestimonials(
          sortedTestimonials.slice(0, 10).map((r) => ({
            id: String(r.id),
            authorName: String(r.authorName ?? ""),
            roleOrCompany: String(r.roleOrCompany ?? ""),
            quoteText: String(r.quoteText ?? ""),
          })),
        );
      }

      if (dbFaqs && dbFaqs.length > 0) {
        const idMap: Record<number, string> = {};
        const sorted = [...dbFaqs].sort(
          (a, b) => Number(a.slotNumber ?? 0) - Number(b.slotNumber ?? 0),
        );
        setFaqs(
          sorted.slice(0, 5).map((r, i) => {
            idMap[i] = String(r.id);
            return {
              q: String(r.faqQuestion ?? ""),
              a: String(r.faqAnswer ?? ""),
            };
          }),
        );
        setFaqIds(idMap);
      }

      let activeSortMode: "by_industry" | "by_date" | "custom" = "by_date";
      let activeIndustryFilter = "HSE";
      if (dbBlogSettings && dbBlogSettings.length > 0) {
        const s = dbBlogSettings[0];
        setBlogSettingsId(String(s.id));
        const mode = s.sortMode;
        if (mode === "by_industry" || mode === "by_date" || mode === "custom") {
          activeSortMode = mode;
        }
        activeIndustryFilter = String(s.filterIndustry ?? "HSE");
        const activeViewAllUrl = String(s.viewAllUrl ?? "");
        setBlogSort(activeSortMode);
        setBlogIndustryFilter(activeIndustryFilter);
        setBlogViewAllUrl(activeViewAllUrl);
        initialBlogSettingsRef.current = {
          sortMode: activeSortMode,
          filterIndustry: activeIndustryFilter,
          viewAllUrl: activeViewAllUrl,
        };
      }

      if (dbBlogs && dbBlogs.length > 0) {
        const loadedBlogs: BlogItem[] = dbBlogs
          .map((r) => {
            const imgId = (r.coverImageId as string | null) ?? null;
            return {
              id: String(r.id),
              title: String(r.title ?? ""),
              industry: String(r.industry ?? "HSE"),
              coverImageId: imgId,
              imageUrl: (imgId && mediaUrlById.get(imgId)) || "/images/home/sol-hse.png",
              redirectUrl: String(r.redirectUrl ?? ""),
              isPublished: r.isPublished !== false,
              customOrder: typeof r.customOrder === "number" ? r.customOrder : null,
              publishedAt: r.publishedAt ? String(r.publishedAt) : null,
            };
          })
          .sort((a, b) => {
            const aTime = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
            const bTime = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
            if (activeSortMode === "custom") {
              const aOrd = a.customOrder ?? Number.MAX_SAFE_INTEGER;
              const bOrd = b.customOrder ?? Number.MAX_SAFE_INTEGER;
              if (aOrd !== bOrd) return aOrd - bOrd;
            } else if (activeSortMode === "by_industry" && activeIndustryFilter.trim()) {
              const target = activeIndustryFilter.trim().toLowerCase();
              const aMatch = a.industry.trim().toLowerCase() === target ? 0 : 1;
              const bMatch = b.industry.trim().toLowerCase() === target ? 0 : 1;
              if (aMatch !== bMatch) return aMatch - bMatch;
            }
            return bTime - aTime;
          });
        setBlogs(loadedBlogs);
        initialBlogsRef.current = loadedBlogs;
      } else {
        initialBlogsRef.current = INITIAL_BLOGS;
      }

      // Merge all Case Studies (defaults + MongoDB custom/edited studies)
      const bySlug = new Map<string, FeaturedStudyItem>(
        INITIAL_FEATURED_STUDIES.map((s) => [s.slug, { ...s }]),
      );
      for (const r of dbCaseStudies ?? []) {
        const slug = String(r.slug ?? "").trim();
        if (!slug) continue;
        if (r.isActive === false) {
          bySlug.delete(slug);
          continue;
        }
        const existing = bySlug.get(slug);
        const coverId = r.coverImageId ? String(r.coverImageId) : null;
        const eyebrow = String(r.eyebrowBadge ?? "");
        const industry =
          eyebrow.split("·")[0]?.trim() || existing?.industry || String(r.moduleTag ?? "Enterprise");
        bySlug.set(slug, {
          id: String(r.id),
          slug,
          title: String(r.heading ?? existing?.title ?? slug),
          industry,
          imageUrl:
            (coverId && mediaUrlById.get(coverId)) ||
            existing?.imageUrl ||
            "/images/case-studies/cs-loto.png",
          featured: existing?.featured ?? false,
        });
      }

      const allMerged = Array.from(bySlug.values());
      if (dbFeaturedCs && dbFeaturedCs.length > 0) {
        const sortedFeatured = [...dbFeaturedCs].sort(
          (a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0),
        );
        setFeaturedDbIds(sortedFeatured.map((r) => String(r.id)));
        const selectedKeys = sortedFeatured
          .map((r) => String(r.caseStudyId ?? "").trim())
          .filter(Boolean);

        const picked: FeaturedStudyItem[] = [];
        const usedSlugs = new Set<string>();
        for (const key of selectedKeys) {
          const match = allMerged.find((s) => s.slug === key || s.id === key);
          if (match && !usedSlugs.has(match.slug)) {
            picked.push({ ...match, featured: true });
            usedSlugs.add(match.slug);
          }
        }
        const rest = allMerged
          .filter((s) => !usedSlugs.has(s.slug))
          .map((s) => ({ ...s, featured: false }));
        setFeaturedStudies([...picked, ...rest]);
      } else {
        setFeaturedStudies(allMerged);
      }
    }).finally(() => {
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

  const toggleFlag = (
    id: string,
    key: "showOnHome" | "showOnHse" | "showOnIndustries" | "showOnCaseStudies",
  ) => {
    setLeaders((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [key]: !row[key] } : row)),
    );
  };

  const closeCropSession = () => {
    setCropSession((prev) => {
      if (prev?.isObjectUrl) URL.revokeObjectURL(prev.src);
      return null;
    });
  };

  const openCropForFile = (
    file: File,
    preset: CropPreset,
    target: NonNullable<typeof cropSession>["target"],
  ) => {
    const src = URL.createObjectURL(file);
    setCropSession((prev) => {
      if (prev?.isObjectUrl) URL.revokeObjectURL(prev.src);
      return { src, isObjectUrl: true, fileName: file.name, preset, rawFile: file, target };
    });
  };

  const openCropForUrl = (
    url: string,
    fileName: string,
    preset: CropPreset,
    target: NonNullable<typeof cropSession>["target"],
  ) => {
    setCropSession((prev) => {
      if (prev?.isObjectUrl) URL.revokeObjectURL(prev.src);
      return { src: url, isObjectUrl: false, fileName, preset, target };
    });
  };

  const applyReplaceLogoFile = async (file: File, targetId: string) => {
    if (liveMode) {
      try {
        onNotify(`Uploading ${file.name} to S3...`);
        const { asset, publicUrl } = await uploadFileToS3(file, "home", file.name);
        setLeaderImageIds((prev) => ({ ...prev, [targetId]: asset.id }));
        setLeaders((prev) =>
          prev.map((row) =>
            row.id === targetId ? { ...row, logoUrl: publicUrl, figmaCrop: undefined } : row,
          ),
        );
        onNotify(`Uploaded logo to S3`);
      } catch (err) {
        onNotify(err instanceof Error ? err.message : "Logo upload failed");
      }
      return;
    }

    const url = URL.createObjectURL(file);
    objectUrlsRef.current.push(url);
    setLeaders((prev) =>
      prev.map((row) =>
        row.id === targetId ? { ...row, logoUrl: url, figmaCrop: undefined } : row,
      ),
    );
    onNotify(`Updated logo image (${file.name})`);
  };

  const handleReplaceLogoPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = replaceLogoTargetRef.current;
    e.target.value = "";
    if (!file || !targetId) return;
    openCropForFile(file, presetFromSpec(IMAGE_SPECS.clientLogo), {
      kind: "replace-logo",
      id: targetId,
    });
  };

  const applyNewLogoFile = (file: File) => {
    const url = URL.createObjectURL(file);
    objectUrlsRef.current.push(url);
    setNewLogoFile(file);
    setNewLogoPreview(url);
    if (!newLogoName.trim()) {
      setNewLogoName(file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
    }
  };

  const handleNewLogoPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    openCropForFile(file, presetFromSpec(IMAGE_SPECS.clientLogo), { kind: "new-logo" });
  };

  const handleCreateLogo = async (e: FormEvent) => {
    e.preventDefault();
    if (!newLogoName.trim()) return;

    let finalUrl = newLogoPreview;
    let logoImageId: string | null = null;
    if (liveMode && newLogoFile) {
      try {
        onNotify("Uploading logo to S3...");
        const uploaded = await uploadFileToS3(newLogoFile, "home", newLogoName.trim());
        finalUrl = uploaded.publicUrl;
        logoImageId = uploaded.asset.id;
      } catch (err) {
        onNotify(err instanceof Error ? err.message : "S3 upload failed");
        return;
      }
    }

    const localId = `ld-${Date.now()}`;
    if (liveMode) {
      try {
        const res = await cmsCreate("industry_leaders", {
          companyName: newLogoName.trim(),
          logoImageId,
          showOnAll: false,
          ...newLogoPages,
          showOnXrTechnology: false,
          sortOrder: leaders.length,
          isActive: true,
        });
        const newId = String(res.record?.id ?? localId);
        setLeaderImageIds((prev) => ({ ...prev, [newId]: logoImageId }));
        setLeaders((prev) => [
          ...prev,
          { id: newId, companyName: newLogoName.trim(), logoUrl: finalUrl, ...newLogoPages },
        ]);
        if (res.mode === "queued") {
          onSubmitDraft({
            section: "Home Page",
            action: "New",
            title: `Add Client Logo: ${newLogoName.trim()}`,
            summary: "Queued new client logo for Admin approval.",
          });
        } else {
          onNotify(`Saved ${newLogoName.trim()} to MongoDB + S3`);
        }
      } catch (err) {
        onNotify(err instanceof Error ? err.message : "Failed to save logo");
        return;
      }
    } else {
      setLeaders((prev) => [
        ...prev,
        { id: localId, companyName: newLogoName.trim(), logoUrl: finalUrl, ...newLogoPages },
      ]);
      onNotify(`Added ${newLogoName.trim()} to Client Logos`);
    }

    setNewLogoName("");
    setNewLogoPreview(undefined);
    setNewLogoFile(null);
    setAddLogoOpen(false);
  };

  const applySolutionImageFile = async (file: File, targetId: string) => {
    if (liveMode) {
      try {
        onNotify(`Uploading ${file.name} to S3...`);
        const { asset, publicUrl } = await uploadFileToS3(file, "home", file.name);
        setSolutions((prev) =>
          prev.map((s) => (s.id === targetId ? { ...s, imageUrl: publicUrl, imageId: asset.id } : s)),
        );
        onNotify("Uploaded solution image to S3");
      } catch (err) {
        onNotify(err instanceof Error ? err.message : "Image upload failed");
      }
      return;
    }

    const url = URL.createObjectURL(file);
    objectUrlsRef.current.push(url);
    setSolutions((prev) =>
      prev.map((s) => (s.id === targetId ? { ...s, imageUrl: url } : s)),
    );
    onNotify(`Updated solution card image (${file.name})`);
  };

  const handleSolutionImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = solutionImgTargetRef.current;
    e.target.value = "";
    if (!file || !targetId) return;
    openCropForFile(file, presetFromSpec(IMAGE_SPECS.solutionCard), {
      kind: "solution",
      id: targetId,
    });
  };

  const applyBlogImageFile = async (file: File, targetId: string) => {
    if (liveMode) {
      try {
        onNotify(`Uploading ${file.name} to S3...`);
        const { asset, publicUrl } = await uploadFileToS3(file, "home", file.name);
        setBlogs((prev) =>
          prev.map((b) =>
            b.id === targetId ? { ...b, imageUrl: publicUrl, coverImageId: asset.id } : b,
          ),
        );
        onNotify("Uploaded blog background image to S3");
      } catch (err) {
        onNotify(err instanceof Error ? err.message : "Image upload failed");
      }
      return;
    }

    const url = URL.createObjectURL(file);
    objectUrlsRef.current.push(url);
    setBlogs((prev) =>
      prev.map((b) => (b.id === targetId ? { ...b, imageUrl: url } : b)),
    );
    onNotify(`Updated blog background image (${file.name})`);
  };

  const handleBlogImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = blogImgTargetRef.current;
    e.target.value = "";
    if (!file || !targetId) return;
    openCropForFile(file, presetFromSpec(IMAGE_SPECS.blogBg), {
      kind: "blog",
      id: targetId,
    });
  };

  const saveChanges = async (title: string, summary: string) => {
    if (!liveMode) {
      if (roleView === "editor") {
        onSubmitDraft({ section: "Home Page", action: "Edit", title, summary });
      } else {
        onNotify(`${title} saved`);
      }
      return;
    }

    setSaving(true);
    try {
      let queued = false;
      if (tab === "logos") {
        const nextLeaders = [...leaders];
        const nextImgIds = { ...leaderImageIds };
        for (let i = 0; i < nextLeaders.length; i++) {
          const row = nextLeaders[i];
          const payload = {
            companyName: row.companyName,
            logoImageId: nextImgIds[row.id] ?? null,
            showOnAll: false,
            showOnHome: row.showOnHome,
            showOnHse: row.showOnHse,
            showOnIndustries: row.showOnIndustries,
            showOnCaseStudies: row.showOnCaseStudies,
            showOnXrTechnology: false,
            sortOrder: i,
            isActive: true,
          };
          const res = isMongoId(row.id)
            ? await cmsUpdate("industry_leaders", row.id, payload)
            : await cmsCreate("industry_leaders", payload);
          if (res.record?.id && !isMongoId(row.id)) {
            const newId = String(res.record.id);
            nextImgIds[newId] = nextImgIds[row.id] ?? null;
            nextLeaders[i] = { ...row, id: newId };
          }
          if (res.mode === "queued") queued = true;
        }
        setLeaders(nextLeaders);
        setLeaderImageIds(nextImgIds);
      } else if (tab === "solutions") {
        const nextSolutions = [...solutions];
        for (let i = 0; i < nextSolutions.length; i++) {
          const s = nextSolutions[i];
          const payload = {
            title: s.title,
            badgeText: s.badgeText,
            description: s.description,
            imageId: s.imageId ?? null,
            ctaLink: s.ctaLink,
            sortOrder: i,
            isActive: s.isActive,
          };
          const res = isMongoId(s.id)
            ? await cmsUpdate("our_solutions", s.id, payload)
            : await cmsCreate("our_solutions", payload);
          if (res.record?.id && !isMongoId(s.id)) {
            nextSolutions[i] = { ...s, id: String(res.record.id) };
          }
          if (res.mode === "queued") queued = true;
        }
        setSolutions(nextSolutions);
      } else if (tab === "featured-studies") {
        const selected = featuredStudies.filter((cs) => cs.featured).slice(0, 4);
        const nextIds: string[] = [];
        for (let i = 0; i < selected.length; i++) {
          const cs = selected[i];
          const payload = {
            caseStudyId: cs.slug,
            sortOrder: i,
          };
          const existingId = featuredDbIds[i];
          const res =
            existingId && isMongoId(existingId)
              ? await cmsUpdate("homepage_featured_case_studies", existingId, payload)
              : await cmsCreate("homepage_featured_case_studies", payload);
          const savedId = res.record?.id ? String(res.record.id) : existingId;
          if (savedId) nextIds.push(savedId);
          if (res.mode === "queued") queued = true;
        }
        for (let i = selected.length; i < featuredDbIds.length; i++) {
          const oldId = featuredDbIds[i];
          if (oldId && isMongoId(oldId)) {
            await cmsDelete("homepage_featured_case_studies", oldId);
          }
        }
        setFeaturedDbIds(nextIds);
      } else if (tab === "testimonials") {
        // Delete removed DB testimonials first so slotNumbers stay free
        for (const oldId of deletedTestimonialIds) {
          if (isMongoId(oldId)) {
            await cmsDelete("home_testimonials", oldId);
          }
        }
        setDeletedTestimonialIds([]);

        const nextTestimonials = [...testimonials];
        for (let i = 0; i < nextTestimonials.length; i++) {
          const t = nextTestimonials[i];
          const payload = {
            slotNumber: i + 1,
            authorName: t.authorName.trim() || "Client Reviewer",
            roleOrCompany: t.roleOrCompany.trim() || "Enterprise Deployment",
            quoteText: t.quoteText.trim() || "Verified enterprise XR deployment.",
          };
          const res = isMongoId(t.id)
            ? await cmsUpdate("home_testimonials", t.id, payload)
            : await cmsCreate("home_testimonials", payload);
          if (res.record?.id && !isMongoId(t.id)) {
            nextTestimonials[i] = { ...t, id: String(res.record.id) };
          }
          if (res.mode === "queued") queued = true;
        }
        setTestimonials(nextTestimonials);
      } else if (tab === "faqs") {
        const nextFaqIds = { ...faqIds };
        for (let i = 0; i < faqs.length; i++) {
          const f = faqs[i];
          const payload = {
            slotNumber: i + 1,
            faqQuestion: f.q,
            faqAnswer: f.a,
            isDefaultOpen: i === 0,
          };
          const existingId = nextFaqIds[i];
          const res = existingId && isMongoId(existingId)
            ? await cmsUpdate("home_faqs", existingId, payload)
            : await cmsCreate("home_faqs", payload);
          if (res.record?.id && !existingId) {
            nextFaqIds[i] = String(res.record.id);
          }
          if (res.mode === "queued") queued = true;
        }
        setFaqIds(nextFaqIds);
      } else if (tab === "blogs") {
        const initialById = new Map(initialBlogsRef.current.map((item) => [item.id, item]));
        let savedCount = 0;

        for (const oldId of deletedBlogIds) {
          if (isMongoId(oldId)) {
            const res = await cmsDelete("blogs", oldId);
            if (res.mode === "queued") queued = true;
            savedCount++;
          }
        }
        setDeletedBlogIds([]);

        const nextBlogs = [...blogs];
        for (let i = 0; i < nextBlogs.length; i++) {
          const b = nextBlogs[i];
          const orig = initialById.get(b.id);
          const isChanged =
            !orig ||
            b.title !== orig.title ||
            b.industry !== orig.industry ||
            (b.coverImageId ?? null) !== (orig.coverImageId ?? null) ||
            b.redirectUrl !== orig.redirectUrl ||
            b.isPublished !== orig.isPublished;

          if (!isChanged) continue;

          const payload = {
            title: b.title,
            industry: b.industry,
            coverImageId: b.coverImageId ?? null,
            redirectUrl: b.redirectUrl,
            customOrder: orig ? (orig.customOrder ?? null) : i,
            isPublished: b.isPublished,
          };
          const res = isMongoId(b.id)
            ? await cmsUpdate("blogs", b.id, payload)
            : await cmsCreate("blogs", payload);
          if (res.record?.id && !isMongoId(b.id)) {
            nextBlogs[i] = { ...b, id: String(res.record.id) };
          }
          if (res.mode === "queued") queued = true;
          savedCount++;
        }

        const settingsChanged =
          blogSort !== initialBlogSettingsRef.current.sortMode ||
          (blogSort === "by_industry" &&
            blogIndustryFilter.trim() !== initialBlogSettingsRef.current.filterIndustry.trim()) ||
          blogViewAllUrl.trim() !== initialBlogSettingsRef.current.viewAllUrl.trim();

        if (settingsChanged) {
          const trimmedViewAll = blogViewAllUrl.trim();
          const settingsPayload = {
            sortMode: blogSort,
            filterIndustry: blogSort === "by_industry" ? blogIndustryFilter.trim() || null : null,
            displayLimit: 3,
            viewAllUrl: trimmedViewAll || null,
          };
          const sRes =
            blogSettingsId && isMongoId(blogSettingsId)
              ? await cmsUpdate("homepage_blog_settings", blogSettingsId, settingsPayload)
              : await cmsCreate("homepage_blog_settings", settingsPayload);
          if (sRes.record?.id && !blogSettingsId) {
            setBlogSettingsId(String(sRes.record.id));
          }
          if (sRes.mode === "queued") queued = true;
          initialBlogSettingsRef.current = {
            sortMode: blogSort,
            filterIndustry: blogIndustryFilter,
            viewAllUrl: trimmedViewAll,
          };
          savedCount++;
        }

        if (savedCount === 0) {
          onNotify("No blog changes to save");
          return;
        }

        setBlogs(nextBlogs);
        initialBlogsRef.current = nextBlogs;
      }

      if (queued) {
        onSubmitDraft({ section: "Home Page", action: "Edit", title, summary });
      } else {
        onNotify(`${title} published to MongoDB`);
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  const featuredCount = featuredStudies.filter((cs) => cs.featured).length;

  const tabs: { id: HomeTab; label: string }[] = [
    { id: "logos", label: `Client Logos (${leaders.length})` },
    { id: "solutions", label: `Our Solutions (${solutions.length}/3)` },
    { id: "featured-studies", label: `Featured Studies (${featuredCount}/4)` },
    { id: "testimonials", label: `Testimonials (${testimonials.length}/10)` },
    { id: "faqs", label: `FAQs (${faqs.length}/5)` },
    { id: "blogs", label: `Blogs (${blogs.length}/3)` },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2.5 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-14 text-xs text-[#94a3b8]">
        <Loader2 className="h-4 w-4 animate-spin text-[#22d3ee]" />
        <span>Loading Home Page content...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <input
        ref={replaceLogoRef}
        type="file"
        accept="image/*"
        onChange={handleReplaceLogoPick}
        className="hidden"
      />
      <input
        ref={newLogoFileRef}
        type="file"
        accept="image/*"
        onChange={handleNewLogoPick}
        className="hidden"
      />
      <input
        ref={solutionImgRef}
        type="file"
        accept="image/*"
        onChange={handleSolutionImagePick}
        className="hidden"
      />
      <input
        ref={blogImgRef}
        type="file"
        accept="image/*"
        onChange={handleBlogImagePick}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Home Page</h1>
          <p className="mt-1 text-sm text-[#94a3b8]">
            Manage logos, solutions, featured case studies, testimonials, FAQs, and blogs.
          </p>
        </div>
        <div className="flex items-center gap-2">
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
            onClick={() =>
              saveChanges("Home Page Updates", `Updated ${tabs.find((t) => t.id === tab)?.label}`)
            }
            className="btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {saving ? "Saving..." : roleView === "editor" ? "Submit Draft" : "Save & Publish"}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#1e2949] pb-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-medium transition",
              tab === t.id
                ? "bg-[#131d41] text-white"
                : "text-[#94a3b8] hover:bg-[#0f162e] hover:text-white",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Client Logos */}
      {tab === "logos" && (
        <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white">Trusted By Industry Leaders</h2>
              <p className="mt-0.5 text-xs text-[#94a3b8]">
                Upload or replace logos, toggle where they appear, or remove them.{" "}
                <span className="text-[#22d3ee]">{formatSpecHint(IMAGE_SPECS.clientLogo)}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setNewLogoName("");
                setNewLogoPreview(undefined);
                setAddLogoOpen(true);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#314170] bg-[#0f162e] px-3.5 py-2 text-xs font-medium text-white transition hover:border-[#22d3ee]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Logo
            </button>
          </div>

          <div className="mt-4 space-y-2.5">
            {leaders.map((row) => (
              <div
                key={row.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1e2949] bg-[#060a1b] px-4 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <button
                    type="button"
                    title="Click to change logo image"
                    onClick={() => {
                      replaceLogoTargetRef.current = row.id;
                      replaceLogoRef.current?.click();
                    }}
                    className="group relative cursor-pointer overflow-hidden rounded-lg"
                  >
                    <LogoThumb row={row} />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 transition group-hover:opacity-100">
                      <ImagePlus className="h-4 w-4 text-[#22d3ee]" />
                    </span>
                  </button>
                  <input
                    type="text"
                    value={row.companyName}
                    onChange={(e) =>
                      setLeaders((prev) =>
                        prev.map((r) =>
                          r.id === row.id ? { ...r, companyName: e.target.value } : r,
                        ),
                      )
                    }
                    className="h-8 w-40 rounded-lg border border-transparent bg-transparent px-2 text-sm font-medium text-white transition hover:border-[#1e2949] focus:border-[#22d3ee] focus:bg-[#0b1129] focus:outline-none sm:w-48"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      ["showOnHome", "Home"],
                      ["showOnHse", "HSE"],
                      ["showOnCaseStudies", "Case Studies"],
                    ] as const
                  ).map(([field, label]) => {
                    const active = row[field];
                    return (
                      <button
                        key={field}
                        type="button"
                        onClick={() => toggleFlag(row.id, field)}
                        className={cn(
                          "cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition",
                          active
                            ? "border-[#22d3ee]/50 bg-[#22d3ee]/15 text-[#22d3ee]"
                            : "border-[#1e2949] bg-[#0f162e] text-[#64748b] hover:text-[#cbd5e1]",
                        )}
                      >
                        {label}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    title="Upload new logo image"
                    onClick={() => {
                      replaceLogoTargetRef.current = row.id;
                      replaceLogoRef.current?.click();
                    }}
                    className="ml-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#0f162e] text-[#94a3b8] transition hover:border-[#22d3ee] hover:text-[#22d3ee]"
                  >
                    <Upload className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    title="Pick logo from Media Library"
                    onClick={() => setPickerTarget({ kind: "logo", id: row.id })}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#0f162e] text-[#94a3b8] transition hover:border-[#22d3ee] hover:text-[#22d3ee]"
                  >
                    <FolderOpen className="h-3.5 w-3.5" />
                  </button>

                  {row.logoUrl && (
                    <button
                      type="button"
                      title="Crop current logo image"
                      onClick={() =>
                        openCropForUrl(
                          row.logoUrl!,
                          `${row.companyName || "logo"}.webp`,
                          presetFromSpec(IMAGE_SPECS.clientLogo),
                          { kind: "replace-logo", id: row.id },
                        )
                      }
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#a855f7]/40 bg-[#a855f7]/10 text-[#d8b4fe] transition hover:border-[#a855f7]"
                    >
                      <Crop className="h-3.5 w-3.5" />
                    </button>
                  )}

                  {confirmDeleteId === row.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={async () => {
                          if (liveMode && isMongoId(row.id)) {
                            await cmsDelete("industry_leaders", row.id).catch(() => {});
                          }
                          setLeaders((prev) => prev.filter((r) => r.id !== row.id));
                          setConfirmDeleteId(null);
                          onNotify(`Removed ${row.companyName}`);
                        }}
                        className="cursor-pointer rounded-lg bg-[#f43f5e] px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="cursor-pointer rounded-lg border border-[#1e2949] bg-[#0f162e] px-2 py-1 text-[11px] text-[#94a3b8]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      title={`Delete ${row.companyName}`}
                      onClick={() => setConfirmDeleteId(row.id)}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#0f162e] text-[#94a3b8] transition hover:border-[#f43f5e]/50 hover:text-[#fda4af]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Our Solutions */}
      {tab === "solutions" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#94a3b8]">
              Fixed 3 solution cards on the Home Page ({solutions.length}/3). Edit any card below.
            </p>
            {solutions.length < 3 && (
              <button
                type="button"
                onClick={() => {
                  setSolutions((prev) => [
                    ...prev,
                    {
                      id: `sol-${Date.now()}`,
                      title: "New Solution",
                      badgeText: "XR Solution",
                      description: "Short summary of this solution.",
                      imageUrl: "/images/home/sol-hse.png",
                      ctaLink: "/hse-training",
                      isActive: true,
                    },
                  ]);
                  onNotify("Added new solution card");
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#314170] bg-[#0f162e] px-3.5 py-2 text-xs font-medium text-white transition hover:border-[#22d3ee]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Solution
              </button>
            )}
          </div>

          {solutions.map((sol) => (
            <div
              key={sol.id}
              className="grid gap-4 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5 sm:grid-cols-12"
            >
              {/* Image Picker */}
              <div className="sm:col-span-4">
                <button
                  type="button"
                  onClick={() => {
                    solutionImgTargetRef.current = sol.id;
                    solutionImgRef.current?.click();
                  }}
                  className="group relative aspect-[16/9] w-full cursor-pointer overflow-hidden rounded-xl border border-[#1e2949] bg-[#060a1b]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={sol.imageUrl}
                    alt={sol.title}
                    className="h-full w-full object-cover transition group-hover:scale-105"
                  />
                  <span className="absolute inset-0 flex items-center justify-center gap-1.5 bg-black/55 text-xs font-medium text-white opacity-0 transition group-hover:opacity-100">
                    <Upload className="h-3.5 w-3.5 text-[#22d3ee]" />
                    Change Image
                  </span>
                </button>
                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPickerTarget({ kind: "solution", id: sol.id })}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#1e2949] bg-[#060a1b] px-2.5 py-1.5 text-[11px] font-medium text-[#cbd5e1] transition hover:border-[#22d3ee] hover:text-white"
                  >
                    <FolderOpen className="h-3 w-3 text-[#22d3ee]" />
                    Pick from Media Library
                  </button>
                  {sol.imageUrl && (
                    <button
                      type="button"
                      title="Crop current image"
                      onClick={() =>
                        openCropForUrl(
                          sol.imageUrl,
                          `${sol.title || "solution"}.webp`,
                          presetFromSpec(IMAGE_SPECS.solutionCard),
                          { kind: "solution", id: sol.id },
                        )
                      }
                      className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-[#a855f7]/40 bg-[#a855f7]/10 px-2.5 py-1.5 text-[11px] font-medium text-[#d8b4fe] transition hover:border-[#a855f7]"
                    >
                      <Crop className="h-3 w-3" />
                      Crop
                    </button>
                  )}
                </div>
                <p className="mt-1.5 text-center text-[10px] text-[#94a3b8]">
                  {formatSpecHint(IMAGE_SPECS.solutionCard)}
                </p>
              </div>

              {/* Fields */}
              <div className="space-y-3 sm:col-span-8">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] text-[#94a3b8]">Card Title</span>
                    <input
                      type="text"
                      value={sol.title}
                      onChange={(e) =>
                        setSolutions((prev) =>
                          prev.map((s) => (s.id === sol.id ? { ...s, title: e.target.value } : s)),
                        )
                      }
                      className="h-9 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] text-[#94a3b8]">Badge</span>
                    <input
                      type="text"
                      value={sol.badgeText}
                      onChange={(e) =>
                        setSolutions((prev) =>
                          prev.map((s) =>
                            s.id === sol.id ? { ...s, badgeText: e.target.value } : s,
                          ),
                        )
                      }
                      className="h-9 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-[#94a3b8]">Description</span>
                  <textarea
                    rows={2}
                    value={sol.description}
                    onChange={(e) =>
                      setSolutions((prev) =>
                        prev.map((s) =>
                          s.id === sol.id ? { ...s, description: e.target.value } : s,
                        ),
                      )
                    }
                    className="rounded-xl border border-[#1e2949] bg-[#060a1b] p-2.5 text-xs text-[#cbd5e1] focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="flex flex-1 items-center gap-2">
                    <span className="text-[11px] text-[#94a3b8]">Link:</span>
                    <input
                      type="text"
                      value={sol.ctaLink}
                      onChange={(e) =>
                        setSolutions((prev) =>
                          prev.map((s) =>
                            s.id === sol.id ? { ...s, ctaLink: e.target.value } : s,
                          ),
                        )
                      }
                      className="h-8 flex-1 rounded-lg border border-[#1e2949] bg-[#060a1b] px-2.5 text-xs text-white focus:border-[#22d3ee] focus:outline-none"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() =>
                      setSolutions((prev) =>
                        prev.map((s) => (s.id === sol.id ? { ...s, isActive: !s.isActive } : s)),
                      )
                    }
                    className={cn(
                      "cursor-pointer rounded-full border px-3 py-1 text-[11px] font-medium",
                      sol.isActive
                        ? "border-[#10b981]/40 bg-[#10b981]/10 text-[#34d399]"
                        : "border-[#1e2949] bg-[#060a1b] text-[#94a3b8]",
                    )}
                  >
                    {sol.isActive ? "Visible" : "Hidden"}
                  </button>

                  <button
                    type="button"
                    title="Delete solution"
                    onClick={() => {
                      setSolutions((prev) => prev.filter((s) => s.id !== sol.id));
                      onNotify(`Removed ${sol.title}`);
                    }}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#060a1b] text-[#94a3b8] transition hover:border-[#f43f5e]/50 hover:text-[#fda4af]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Featured Case Studies */}
      {tab === "featured-studies" && (
        <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-white">Featured Case Studies on Home</h2>
              <p className="mt-0.5 text-xs text-[#94a3b8]">
                All {featuredStudies.length} case studies are listed below. Select up to 4 to show
                on the Home Page and reorder with ↑ / ↓ ({featuredCount}/4 selected).
              </p>
            </div>
          </div>
          <div className="mt-4 space-y-2.5">
            {featuredStudies.map((cs, idx) => {
              const selectedRank = cs.featured
                ? featuredStudies.slice(0, idx + 1).filter((x) => x.featured).length
                : null;
              return (
                <div
                  key={cs.slug}
                  className={cn(
                    "flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 transition",
                    cs.featured
                      ? "border-[#22d3ee]/40 bg-[#0d1734]"
                      : "border-[#1e2949] bg-[#060a1b]",
                  )}
                >
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cs.imageUrl}
                      alt={cs.title}
                      className="h-12 w-20 shrink-0 rounded-lg object-cover"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-medium text-white">{cs.title}</p>
                        {selectedRank !== null && (
                          <span className="rounded-full bg-[#22d3ee]/15 px-2 py-0.5 text-[10px] font-semibold text-[#22d3ee]">
                            #{selectedRank} on Home
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#94a3b8]">
                        {cs.industry} · /case-studies/{cs.slug}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {cs.featured && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          title="Move up"
                          onClick={() =>
                            setFeaturedStudies((prev) => {
                              if (idx === 0) return prev;
                              const next = [...prev];
                              [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                              return next;
                            })
                          }
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#060a1b] text-[#94a3b8] hover:border-[#22d3ee] hover:text-white disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === featuredStudies.length - 1}
                          title="Move down"
                          onClick={() =>
                            setFeaturedStudies((prev) => {
                              if (idx >= prev.length - 1) return prev;
                              const next = [...prev];
                              [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                              return next;
                            })
                          }
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#060a1b] text-[#94a3b8] hover:border-[#22d3ee] hover:text-white disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (!cs.featured && featuredCount >= 4) {
                          onNotify("Maximum 4 case studies can be featured on Home");
                          return;
                        }
                        setFeaturedStudies((prev) =>
                          prev.map((item) =>
                            item.slug === cs.slug ? { ...item, featured: !item.featured } : item,
                          ),
                        );
                      }}
                      className={cn(
                        "cursor-pointer rounded-full border px-3.5 py-1 text-xs font-medium transition",
                        cs.featured
                          ? "border-[#22d3ee]/50 bg-[#22d3ee]/15 text-[#22d3ee]"
                          : "border-[#1e2949] bg-[#0f162e] text-[#64748b] hover:text-white",
                      )}
                    >
                      {cs.featured ? "Shown on Home" : "Hidden"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 4: Testimonials */}
      {tab === "testimonials" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#94a3b8]">
              Up to 10 client testimonials displayed in the Home Page marquee.
            </p>
            {testimonials.length < 10 && (
              <button
                type="button"
                onClick={() =>
                  setTestimonials((prev) => [
                    ...prev,
                    {
                      id: `t-${Date.now()}`,
                      authorName: "New Reviewer",
                      roleOrCompany: "Role, Company",
                      quoteText: "Add client testimonial quote here.",
                    },
                  ])
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#314170] bg-[#0f162e] px-3.5 py-2 text-xs font-medium text-white transition hover:border-[#22d3ee]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Testimonial
              </button>
            )}
          </div>

          {testimonials.map((t, idx) => (
            <div key={t.id} className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#22d3ee]">Slot #{idx + 1}</span>
                <button
                  type="button"
                  title="Delete testimonial"
                  onClick={() => {
                    if (isMongoId(t.id)) {
                      setDeletedTestimonialIds((prev) => [...prev, t.id]);
                    }
                    setTestimonials((prev) => prev.filter((item) => item.id !== t.id));
                  }}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#060a1b] text-[#94a3b8] hover:text-[#fda4af]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={t.authorName}
                  onChange={(e) =>
                    setTestimonials((prev) =>
                      prev.map((item) =>
                        item.id === t.id ? { ...item, authorName: e.target.value } : item,
                      ),
                    )
                  }
                  placeholder="Author Name"
                  className="h-9 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
                />
                <input
                  type="text"
                  value={t.roleOrCompany}
                  onChange={(e) =>
                    setTestimonials((prev) =>
                      prev.map((item) =>
                        item.id === t.id ? { ...item, roleOrCompany: e.target.value } : item,
                      ),
                    )
                  }
                  placeholder="Role & Company"
                  className="h-9 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
                />
              </div>
              <textarea
                rows={2}
                value={t.quoteText}
                onChange={(e) =>
                  setTestimonials((prev) =>
                    prev.map((item) =>
                      item.id === t.id ? { ...item, quoteText: e.target.value } : item,
                    ),
                  )
                }
                className="mt-3 w-full rounded-xl border border-[#1e2949] bg-[#060a1b] p-3 text-xs leading-relaxed text-[#cbd5e1] focus:border-[#22d3ee] focus:outline-none"
              />
            </div>
          ))}
        </div>
      )}

      {/* Tab 5: FAQs */}
      {tab === "faqs" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#94a3b8]">Up to 5 FAQ items on the Home Page.</p>
            {faqs.length < 5 && (
              <button
                type="button"
                onClick={() =>
                  setFaqs((prev) => [
                    ...prev,
                    { q: "New FAQ Question?", a: "Answer goes here." },
                  ])
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#314170] bg-[#0f162e] px-3.5 py-2 text-xs font-medium text-white transition hover:border-[#22d3ee]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add FAQ
              </button>
            )}
          </div>

          {faqs.map((item, idx) => (
            <div key={idx} className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[#22d3ee]">FAQ #{idx + 1}</p>
                <button
                  type="button"
                  title="Delete FAQ"
                  onClick={() => setFaqs((prev) => prev.filter((_, i) => i !== idx))}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#060a1b] text-[#94a3b8] hover:text-[#fda4af]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-3 space-y-3">
                <input
                  type="text"
                  value={item.q}
                  onChange={(e) =>
                    setFaqs((prev) =>
                      prev.map((f, i) => (i === idx ? { ...f, q: e.target.value } : f)),
                    )
                  }
                  className="h-10 w-full rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white focus:border-[#22d3ee] focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={item.a}
                  onChange={(e) =>
                    setFaqs((prev) =>
                      prev.map((f, i) => (i === idx ? { ...f, a: e.target.value } : f)),
                    )
                  }
                  className="w-full rounded-xl border border-[#1e2949] bg-[#060a1b] p-3 text-xs leading-relaxed text-[#cbd5e1] focus:border-[#22d3ee] focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 6: Blogs */}
      {tab === "blogs" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5">
            <h2 className="text-sm font-semibold text-white">Display Order</h2>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {(
                [
                  ["by_industry", "By Industry"],
                  ["by_date", "Latest First"],
                  ["custom", "Custom Order"],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setBlogSort(mode)}
                  className={cn(
                    "cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                    blogSort === mode
                      ? "border-[#22d3ee] bg-[#22d3ee]/15 text-[#22d3ee]"
                      : "border-[#1e2949] bg-[#060a1b] text-[#94a3b8] hover:text-white",
                  )}
                >
                  {label}
                </button>
              ))}
              {blogSort === "by_industry" && (
                <input
                  type="text"
                  value={blogIndustryFilter}
                  onChange={(e) => setBlogIndustryFilter(e.target.value)}
                  placeholder="Industry tag (e.g. HSE)"
                  className="h-8 rounded-full border border-[#314170] bg-[#060a1b] px-3.5 text-xs text-white focus:border-[#22d3ee] focus:outline-none"
                />
              )}
            </div>

            <div className="mt-4 border-t border-[#1e2949] pt-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-white">
                  “View All Blogs” Redirect Link
                </span>
                <input
                  type="text"
                  value={blogViewAllUrl}
                  onChange={(e) => setBlogViewAllUrl(e.target.value)}
                  placeholder="e.g. https://mysticalproductions.com/blogs or /case-studies"
                  className="h-9 w-full rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-xs text-white placeholder:text-[#64748b] focus:border-[#22d3ee] focus:outline-none"
                />
                <span className="block text-[11px] text-[#94a3b8]">
                  Controls where the “View All Blogs →” link on the Home Page redirects. External URLs open in a new tab.
                </span>
              </label>
            </div>
          </div>

          <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-white">Published Insights</h2>
                <p className="mt-0.5 text-xs text-[#94a3b8]">
                  Up to 3 featured blogs appear on the Home Page ({blogs.length} in database). Edit or delete any card below.
                </p>
              </div>
              {blogs.length < 3 && (
                <button
                  type="button"
                  onClick={() =>
                    setBlogs((prev) => [
                      {
                        id: `b-${Date.now()}`,
                        title: "New Insight Article",
                        industry: "HSE",
                        imageUrl: "/images/home/sol-hse.png",
                        redirectUrl: "https://mysticalproductions.com/blog/new-post",
                        isPublished: true,
                      },
                      ...prev,
                    ])
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#314170] bg-[#0f162e] px-3.5 py-2 text-xs font-medium text-white transition hover:border-[#22d3ee]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Blog
                </button>
              )}
            </div>
            {blogs.length > 3 && (
              <div className="mt-3 rounded-xl border border-[#f59e0b]/40 bg-[#f59e0b]/10 px-3.5 py-2.5 text-xs text-[#fcd34d]">
                {blogs.length} blogs exist in the database, so only the top 3 are shown on the live Home Page. Delete any extra/duplicate blogs below and save.
              </div>
            )}
            <div className="mt-4 space-y-3">
              {blogs.map((b) => (
                <div
                  key={b.id}
                  className="grid gap-3 rounded-xl border border-[#1e2949] bg-[#060a1b] p-3.5 sm:grid-cols-12 sm:items-center"
                >
                  <div className="space-y-1.5 sm:col-span-3">
                    <button
                      type="button"
                      title="Change blog background image"
                      onClick={() => {
                        blogImgTargetRef.current = b.id;
                        blogImgRef.current?.click();
                      }}
                      className="group relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-lg border border-[#1e2949] bg-[#0b1129]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={b.imageUrl}
                        alt={b.title}
                        className="h-full w-full object-cover transition group-hover:scale-105"
                      />
                      <span className="absolute inset-0 flex items-center justify-center gap-1 bg-black/55 text-[11px] font-medium text-white opacity-0 transition group-hover:opacity-100">
                        <Upload className="h-3 w-3 text-[#22d3ee]" />
                        BG Image
                      </span>
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPickerTarget({ kind: "blog", id: b.id })}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-[#1e2949] bg-[#0b1129] px-2 py-1 text-[10px] font-medium text-[#cbd5e1] transition hover:border-[#22d3ee] hover:text-white"
                      >
                        <FolderOpen className="h-3 w-3 text-[#22d3ee]" />
                        Library
                      </button>
                      {b.imageUrl && (
                        <button
                          type="button"
                          title="Crop blog image"
                          onClick={() =>
                            openCropForUrl(
                              b.imageUrl,
                              `${b.title || "blog"}.webp`,
                              presetFromSpec(IMAGE_SPECS.blogBg),
                              { kind: "blog", id: b.id },
                            )
                          }
                          className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-[#a855f7]/40 bg-[#a855f7]/10 px-2 py-1 text-[10px] font-medium text-[#d8b4fe] transition hover:border-[#a855f7]"
                        >
                          <Crop className="h-3 w-3" />
                          Crop
                        </button>
                      )}
                    </div>
                    <p className="text-center text-[10px] text-[#94a3b8]">
                      {IMAGE_SPECS.blogBg.width} × {IMAGE_SPECS.blogBg.height} px ({IMAGE_SPECS.blogBg.ratioLabel})
                    </p>
                  </div>

                  <div className="grid gap-2 sm:col-span-8 sm:grid-cols-6">
                    <input
                      type="text"
                      value={b.title}
                      onChange={(e) =>
                        setBlogs((prev) =>
                          prev.map((item) =>
                            item.id === b.id ? { ...item, title: e.target.value } : item,
                          ),
                        )
                      }
                      placeholder="Blog Title"
                      className="h-9 rounded-lg border border-[#1e2949] bg-[#0b1129] px-3 text-xs text-white focus:border-[#22d3ee] focus:outline-none sm:col-span-4"
                    />
                    <input
                      type="text"
                      value={b.industry}
                      onChange={(e) =>
                        setBlogs((prev) =>
                          prev.map((item) =>
                            item.id === b.id ? { ...item, industry: e.target.value } : item,
                          ),
                        )
                      }
                      placeholder="Tag"
                      className="h-9 rounded-lg border border-[#1e2949] bg-[#0b1129] px-3 text-xs text-[#22d3ee] focus:border-[#22d3ee] focus:outline-none sm:col-span-2"
                    />
                    <input
                      type="url"
                      value={b.redirectUrl}
                      onChange={(e) =>
                        setBlogs((prev) =>
                          prev.map((item) =>
                            item.id === b.id ? { ...item, redirectUrl: e.target.value } : item,
                          ),
                        )
                      }
                      placeholder="Redirect URL"
                      className="h-9 rounded-lg border border-[#1e2949] bg-[#0b1129] px-3 text-xs text-[#94a3b8] focus:border-[#22d3ee] focus:outline-none sm:col-span-6"
                    />
                  </div>

                  <div className="flex justify-end sm:col-span-1">
                    <button
                      type="button"
                      title="Delete blog"
                      onClick={() => {
                        if (isMongoId(b.id)) {
                          setDeletedBlogIds((prev) => (prev.includes(b.id) ? prev : [...prev, b.id]));
                        }
                        setBlogs((prev) => prev.filter((item) => item.id !== b.id));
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
        </div>
      )}

      {/* Add Logo Modal */}
      {addLogoOpen && (
        <div
          onClick={() => setAddLogoOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#314170] bg-[#0b1129] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#1e2949] px-5 py-3.5">
              <p className="text-sm font-semibold text-white">Add Client Logo</p>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setAddLogoOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#060a1b] text-[#cbd5e1] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateLogo} className="space-y-4 p-5">
              <div>
                <p className="text-xs text-[#94a3b8]">Logo Image</p>
                <button
                  type="button"
                  onClick={() => newLogoFileRef.current?.click()}
                  className="mt-2 flex h-28 w-full cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border border-dashed border-[#314170] bg-[#060a1b] transition hover:border-[#22d3ee]"
                >
                  {newLogoPreview ? (
                    <div className="flex h-full w-full items-center justify-center bg-white p-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={newLogoPreview}
                        alt="Selected logo"
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                  ) : (
                    <>
                      <Upload className="h-5 w-5 text-[#22d3ee]" />
                      <span className="text-xs text-[#cbd5e1]">
                        Click to upload WebP
                      </span>
                    </>
                  )}
                </button>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-[#94a3b8]">Company Name</span>
                <input
                  required
                  type="text"
                  value={newLogoName}
                  onChange={(e) => setNewLogoName(e.target.value)}
                  placeholder="e.g. Reliance Industries"
                  className="h-10 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white placeholder:text-[#64748b] focus:border-[#22d3ee] focus:outline-none"
                />
              </label>

              <div>
                <p className="text-xs text-[#94a3b8]">Show on Pages</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(
                    [
                      ["showOnHome", "Home"],
                      ["showOnHse", "HSE"],
                      ["showOnCaseStudies", "Case Studies"],
                    ] as const
                  ).map(([key, label]) => {
                    const active = newLogoPages[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() =>
                          setNewLogoPages((prev) => ({ ...prev, [key]: !prev[key] }))
                        }
                        className={cn(
                          "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition",
                          active
                            ? "border-[#22d3ee]/50 bg-[#22d3ee]/15 text-[#22d3ee]"
                            : "border-[#1e2949] bg-[#060a1b] text-[#64748b]",
                        )}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddLogoOpen(false)}
                  className="cursor-pointer rounded-xl border border-[#1e2949] bg-[#060a1b] px-4 py-2 text-xs font-medium text-[#cbd5e1] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold text-white"
                >
                  Add Logo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <MediaPickerModal
        open={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        defaultFolder="home"
        recommendedSpec={
          pickerTarget?.kind === "logo"
            ? IMAGE_SPECS.clientLogo
            : pickerTarget?.kind === "solution"
              ? IMAGE_SPECS.solutionCard
              : pickerTarget?.kind === "blog"
                ? IMAGE_SPECS.blogBg
                : undefined
        }
        onSelect={(asset) => {
          if (!pickerTarget) return;
          if (pickerTarget.kind === "logo") {
            setLeaderImageIds((prev) => ({ ...prev, [pickerTarget.id]: asset.id }));
            setLeaders((prev) =>
              prev.map((l) =>
                l.id === pickerTarget.id
                  ? { ...l, logoUrl: asset.imageUrl, figmaCrop: undefined }
                  : l,
              ),
            );
            onNotify(`Selected "${asset.title}" from Media Library`);
          } else if (pickerTarget.kind === "solution") {
            setSolutions((prev) =>
              prev.map((s) =>
                s.id === pickerTarget.id
                  ? { ...s, imageUrl: asset.imageUrl, imageId: asset.id }
                  : s,
              ),
            );
            onNotify(`Selected "${asset.title}" from Media Library`);
          } else if (pickerTarget.kind === "blog") {
            setBlogs((prev) =>
              prev.map((b) =>
                b.id === pickerTarget.id
                  ? { ...b, imageUrl: asset.imageUrl, coverImageId: asset.id }
                  : b,
              ),
            );
            onNotify(`Selected "${asset.title}" from Media Library`);
          }
        }}
      />

      {cropSession && (
        <ImageCropModal
          open={Boolean(cropSession)}
          imageSrc={cropSession.src}
          fileName={cropSession.fileName}
          preset={cropSession.preset}
          allowUseOriginal={Boolean(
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
            if (target.kind === "replace-logo") await applyReplaceLogoFile(file, target.id);
            else if (target.kind === "new-logo") applyNewLogoFile(file);
            else if (target.kind === "solution") await applySolutionImageFile(file, target.id);
            else if (target.kind === "blog") await applyBlogImageFile(file, target.id);
          }}
          onConfirm={async (croppedFile) => {
            const target = cropSession.target;
            if (target.kind === "replace-logo") await applyReplaceLogoFile(croppedFile, target.id);
            else if (target.kind === "new-logo") applyNewLogoFile(croppedFile);
            else if (target.kind === "solution") await applySolutionImageFile(croppedFile, target.id);
            else if (target.kind === "blog") await applyBlogImageFile(croppedFile, target.id);
            closeCropSession();
          }}
        />
      )}

      {/* Live Preview Modal */}
      <PagePreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Home Page Preview"
        livePath="/"
      >
        <div className="divide-y divide-[#1e2949] text-white">
          {/* Trusted By Strip */}
          <section className="bg-[#0b1028] px-6 py-7">
            <p className="text-center text-xs font-bold text-[#f7f6ff]">
              Trusted by Industry Leaders
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              {leaders
                .filter((l) => l.showOnHome)
                .map((l) => (
                  <LogoThumb key={l.id} row={l} large />
                ))}
            </div>
          </section>

          {/* Our Solutions */}
          <section className="px-6 py-10">
            <p className="text-[10px] font-semibold uppercase tracking-[1.6px] text-[#f25cdb]">
              OUR SOLUTIONS
            </p>
            <h3 className="mt-1.5 text-xl font-bold">Immersive Enterprise Training</h3>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {solutions
                .filter((s) => s.isActive)
                .map((s) => (
                  <div
                    key={s.id}
                    className="overflow-hidden rounded-2xl border border-[#2b3656] bg-[#0f162e]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.imageUrl} alt={s.title} className="h-32 w-full object-cover" />
                    <div className="p-4">
                      <span className="text-[10px] font-semibold text-[#22d3ee]">
                        {s.badgeText}
                      </span>
                      <h4 className="mt-1 text-sm font-bold text-white">{s.title}</h4>
                      <p className="mt-1 text-xs leading-relaxed text-[#94a3b8]">
                        {s.description}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          </section>

          {/* Testimonials */}
          <section className="px-6 py-10">
            <p className="text-[10px] font-semibold uppercase tracking-[1.6px] text-[#f25cdb]">
              TESTIMONIALS
            </p>
            <h3 className="mt-1.5 text-xl font-bold">What Enterprise Teams Say</h3>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {testimonials.slice(0, 3).map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl border border-[#2b3656] bg-[#0f162e] p-4"
                >
                  <p className="text-xs leading-relaxed text-[#e2e8f0]">“{t.quoteText}”</p>
                  <p className="mt-3 text-xs font-bold text-white">{t.authorName}</p>
                  <p className="text-[11px] text-[#22d3ee]">{t.roleOrCompany}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Interactive FAQs */}
          <section className="px-6 py-10">
            <p className="text-[10px] font-semibold uppercase tracking-[1.6px] text-[#f25cdb]">
              FREQUENTLY ASKED QUESTIONS
            </p>
            <h3 className="mt-1.5 text-xl font-bold">Common Questions</h3>
            <div className="mt-5 space-y-2.5">
              {faqs.map((f, i) => {
                const isOpen = openFaq === i;
                return (
                  <div
                    key={i}
                    className="rounded-xl border border-[#1e2949] bg-[#0b1129] px-4 py-3"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : i)}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 text-left text-xs font-semibold text-white"
                    >
                      <span>{f.q}</span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 shrink-0 text-[#22d3ee] transition-transform",
                          isOpen && "rotate-180",
                        )}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-2 text-xs leading-relaxed text-[#94a3b8]">{f.a}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Insights Preview */}
          <section className="bg-[#0b1028]/70 px-6 py-8">
            <p className="text-[10px] font-semibold uppercase tracking-[1.6px] text-[#f25cdb]">
              INSIGHTS &amp; RESOURCES
            </p>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold">Featured Articles</h3>
              <span className="rounded-full border border-[#22d3ee]/40 bg-[#22d3ee]/10 px-3 py-0.5 text-[11px] text-[#22d3ee]">
                Order:{" "}
                {blogSort === "by_industry"
                  ? `By Industry (${blogIndustryFilter})`
                  : blogSort === "by_date"
                    ? "Latest First"
                    : "Custom Order"}
              </span>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {blogs.slice(0, 3).map((b) => (
                <div
                  key={b.id}
                  className="relative flex min-h-[150px] flex-col justify-between overflow-hidden rounded-xl border border-[#2b3656] p-4"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={b.imageUrl}
                    alt=""
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#06091a]/55 via-[#06091a]/75 to-[#06091a]/95" />
                  <div className="relative">
                    <p className="text-[10px] font-semibold uppercase text-[#bfa5f6]">
                      {b.industry}
                    </p>
                    <p className="mt-1.5 text-xs font-semibold text-white">{b.title}</p>
                  </div>
                  <span className="relative mt-3 text-[11px] font-semibold text-[#58dcff]">
                    Read insight ↗
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </PagePreviewModal>
    </div>
  );
}
