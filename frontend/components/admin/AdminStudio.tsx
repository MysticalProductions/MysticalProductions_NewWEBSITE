"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  Cpu,
  Factory,
  Home,
  ImageIcon,
  Inbox,
  Info,
  Loader2,
  LogOut,
  Menu,
  RefreshCw,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import {
  INITIAL_CHANGE_REQUESTS,
  type AdminRoleView,
  type AdminSection,
  type ChangeRequestItem,
} from "./AdminState";
import { ReviewQueueView } from "./ReviewQueueView";
import { HomeCmsView } from "./HomeCmsView";
import { HseCmsView } from "./HseCmsView";
import { HseIndustriesView } from "./HseIndustriesView";
import { CaseStudiesCmsView } from "./CaseStudiesCmsView";
import { MediaLibraryView } from "./MediaLibraryView";
import { UsersView } from "./UsersView";
import { DemoRequestsView } from "./DemoRequestsView";
import { AboutCmsView } from "./AboutCmsView";
import { XrCmsView } from "./XrCmsView";
import {
  approveRequestApi,
  fetchChangeRequests,
  fetchCurrentUser,
  rejectRequestApi,
  type ApiChangeRequest,
  type AuthSessionUser,
  type ResolvedMediaInfo,
} from "@frontend/lib/admin-api";
import { cn } from "@frontend/lib/utils";

const TABLE_LABELS: Record<string, string> = {
  industry_leaders: "Client Logos",
  our_solutions: "Our Solutions",
  homepage_featured_case_studies: "Home Featured Case Studies",
  home_testimonials: "Testimonials",
  home_faqs: "FAQs",
  blogs: "Blogs",
  homepage_blog_settings: "Blog Settings",
  hse_high_consequence_drills: "Safety Drills",
  hse_featured_case_studies: "VR Safety Case Studies",
  hse_modules: "VR Safety Modules",
  main_industry_page: "Home Industries Strip",
  industries: "Industries",
  industry_training_portfolio: "Industry Modules",
  industry_featured_case_studies: "Industry Case Studies",
  industry_compliance_steps: "Compliance Steps",
  industry_compliance_demo_card: "Compliance Demo Card",
  case_studies: "Case Studies",
  case_study_highlights: "Case Study Highlights",
  page_kpis: "Page Hero & KPIs",
  about_page: "About & Contact Page",
  xr_page: "XR Technologies Page",
};

const IGNORED_DIFF_KEYS = new Set([
  "updatedAt",
  "createdAt",
  "createdBy",
  "__v",
  "_id",
  "id",
  "sortOrder",
  "isActive",
  "showOnAll",
]);

const OBJECT_ID_RE = /^[a-f\d]{24}$/i;

function isMediaFieldKey(key: string): boolean {
  const lower = key.toLowerCase();
  return (
    lower === "imageid" ||
    lower.endsWith("imageid") ||
    lower.endsWith("videoid") ||
    lower.endsWith("imageurl")
  );
}

function resolveMediaDisplay(
  value: unknown,
  key: string,
  resolvedMedia?: Record<string, ResolvedMediaInfo>,
): { text: string; imageUrl: string | null } {
  if (value === null || value === undefined || value === "") {
    return { text: "No image", imageUrl: null };
  }
  const str = String(value);
  const media = resolvedMedia?.[str];
  if (media) {
    return {
      text: media.title || "Selected media",
      imageUrl: media.imageUrl ?? null,
    };
  }
  if (str.startsWith("http://") || str.startsWith("https://") || str.startsWith("/")) {
    return { text: str.split("/").pop() || str, imageUrl: str };
  }
  return { text: formatDiffValue(value, key), imageUrl: null };
}

function formatFieldLabel(key: string): string {
  return key
    .replace(/Json$/i, "")
    .replace(/Id$/i, "")
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^./, (c) => c.toUpperCase());
}

function formatDiffValue(value: unknown, key = ""): string {
  if (value === null || value === undefined || value === "") return "Empty";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "string") {
    if (OBJECT_ID_RE.test(value) || key.toLowerCase().endsWith("id")) {
      return "Updated media";
    }
    return value.length > 70 ? `${value.slice(0, 70)}…` : value;
  }
  if (typeof value === "number") return String(value);
  if (Array.isArray(value)) {
    if (value.length === 0) return "None";
    if (typeof value[0] === "string") {
      const joined = value.join(", ");
      return joined.length > 70 ? `${joined.slice(0, 70)}…` : joined;
    }
    return `${value.length} items`;
  }
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const label =
      (typeof obj.title === "string" && obj.title) ||
      (typeof obj.label === "string" && obj.label) ||
      (typeof obj.name === "string" && obj.name);
    if (label) return label;
    return "Updated details";
  }
  return String(value);
}

function diffArrayItems(
  key: string,
  beforeArr: unknown[],
  afterArr: unknown[],
): ChangeRequestItem["changes"] {
  const out: NonNullable<ChangeRequestItem["changes"]> = [];
  const max = Math.max(beforeArr.length, afterArr.length);
  const baseLabel = key.toLowerCase().includes("kpi") ? "KPI" : formatFieldLabel(key);

  for (let i = 0; i < max; i++) {
    const b = beforeArr[i] as Record<string, unknown> | undefined;
    const a = afterArr[i] as Record<string, unknown> | undefined;
    if (JSON.stringify(b) === JSON.stringify(a)) continue;

    if (a && typeof a === "object" && "value" in a && "label" in a) {
      const bText = b ? `${b.value ?? ""} (${b.label ?? ""})`.trim() : "Empty";
      const aText = `${a.value ?? ""} (${a.label ?? ""})`.trim();
      out.push({ label: `${baseLabel} ${i + 1}`, before: bText, after: aText });
    } else if (a && typeof a === "object" && "title" in a) {
      out.push({
        label: `${baseLabel} ${i + 1}`,
        before: b && typeof b.title === "string" ? b.title : undefined,
        after: String(a.title),
      });
    } else {
      out.push({
        label: `${baseLabel} ${i + 1}`,
        before: b !== undefined ? formatDiffValue(b, key) : undefined,
        after: a !== undefined ? formatDiffValue(a, key) : "Removed",
      });
    }
  }
  return out;
}

function diffNestedDataJson(
  beforeObj: Record<string, unknown> | null,
  afterObj: Record<string, unknown>,
  prefix = "",
): NonNullable<ChangeRequestItem["changes"]> {
  const out: NonNullable<ChangeRequestItem["changes"]> = [];
  const keys = Array.from(
    new Set([...Object.keys(beforeObj ?? {}), ...Object.keys(afterObj)]),
  );

  for (const key of keys) {
    if (IGNORED_DIFF_KEYS.has(key)) continue;
    const bVal = beforeObj ? beforeObj[key] : undefined;
    const aVal = afterObj[key];
    if ((bVal ?? null) === null && (aVal ?? null) === null) continue;
    if (JSON.stringify(bVal) === JSON.stringify(aVal)) continue;

    const label = prefix ? `${prefix} · ${formatFieldLabel(key)}` : formatFieldLabel(key);

    if (isMediaFieldKey(key)) {
      const bMedia = resolveMediaDisplay(bVal, key);
      const aMedia = resolveMediaDisplay(aVal, key);
      out.push({
        label,
        before: beforeObj ? bMedia.text : undefined,
        after: aMedia.text,
        beforeImageUrl: beforeObj ? bMedia.imageUrl : null,
        afterImageUrl: aMedia.imageUrl,
      });
    } else if (Array.isArray(aVal) || Array.isArray(bVal)) {
      const bArr = Array.isArray(bVal) ? bVal : [];
      const aArr = Array.isArray(aVal) ? aVal : [];
      const max = Math.max(bArr.length, aArr.length);
      for (let i = 0; i < max; i++) {
        const bItem = bArr[i];
        const aItem = aArr[i];
        if (JSON.stringify(bItem) === JSON.stringify(aItem)) continue;
        const itemName =
          (aItem &&
            typeof aItem === "object" &&
            (((aItem as Record<string, unknown>).name as string) ||
              ((aItem as Record<string, unknown>).title as string) ||
              ((aItem as Record<string, unknown>).label as string))) ||
          `#${i + 1}`;
        const itemPrefix = `${label} (${itemName})`;
        if (
          aItem &&
          typeof aItem === "object" &&
          !Array.isArray(aItem) &&
          (!bItem || (typeof bItem === "object" && !Array.isArray(bItem)))
        ) {
          out.push(
            ...diffNestedDataJson(
              (bItem as Record<string, unknown> | undefined) ?? null,
              aItem as Record<string, unknown>,
              itemPrefix,
            ),
          );
        } else {
          out.push({
            label: itemPrefix,
            before: bItem !== undefined ? formatDiffValue(bItem, key) : undefined,
            after: aItem !== undefined ? formatDiffValue(aItem, key) : "Removed",
          });
        }
      }
    } else if (
      aVal &&
      typeof aVal === "object" &&
      (!bVal || (typeof bVal === "object" && !Array.isArray(bVal)))
    ) {
      out.push(
        ...diffNestedDataJson(
          (bVal as Record<string, unknown> | undefined) ?? null,
          aVal as Record<string, unknown>,
          label,
        ),
      );
    } else {
      out.push({
        label,
        before: beforeObj ? formatDiffValue(bVal, key) : undefined,
        after: formatDiffValue(aVal, key),
      });
    }
  }
  return out;
}

function mapApiRequest(r: ApiChangeRequest): ChangeRequestItem {
  const sectionMap: Record<string, ChangeRequestItem["section"]> = {
    case_studies: "Case Studies",
    case_study_highlights: "Case Studies",
    industries: "Industries",
    main_industry_page: "Industries",
    industry_compliance_demo_card: "Industries",
    industry_compliance_steps: "Industries",
    industry_training_portfolio: "Industries",
    hse_modules: "VR Safety Training",
    hse_high_consequence_drills: "VR Safety Training",
    page_kpis: "VR Safety Training",
    about_page: "About & Contact",
    xr_page: "XR Technologies",
  };
  const section = sectionMap[r.targetTable] ?? "Home Page";
  const actionMap = { create: "New", update: "Edit", delete: "Delete" } as const;
  const statusMap = {
    pending_review: "pending",
    approved_pushed: "approved",
    rejected: "rejected",
  } as const;
  const draft = r.draftSaved ?? {};
  const prev = r.previousRecord ?? null;
  const tableLabel = TABLE_LABELS[r.targetTable] ?? r.targetTable;

  let titleVal =
    (draft.name as string) ||
    (prev?.name as string) ||
    (draft.title as string) ||
    (prev?.title as string) ||
    (draft.heading as string) ||
    (prev?.heading as string) ||
    (draft.companyName as string) ||
    (prev?.companyName as string) ||
    (draft.cardTitle as string) ||
    (prev?.cardTitle as string) ||
    (draft.faqQuestion as string) ||
    (prev?.faqQuestion as string) ||
    (draft.heroTitle as string) ||
    (prev?.heroTitle as string) ||
    tableLabel;

  let summary = "";
  const changes: NonNullable<ChangeRequestItem["changes"]> = [];

  if (
    (r.targetTable === "about_page" || r.targetTable === "xr_page") &&
    draft.dataJson &&
    typeof draft.dataJson === "object"
  ) {
    const prevJson =
      prev?.dataJson && typeof prev.dataJson === "object"
        ? (prev.dataJson as Record<string, unknown>)
        : null;
    const nextJson = draft.dataJson as Record<string, unknown>;
    changes.push(...diffNestedDataJson(prevJson, nextJson));

    // Show media/image changes first
    changes.sort((a, b) => {
      const aHasImg = a.afterImageUrl || a.beforeImageUrl ? 0 : 1;
      const bHasImg = b.afterImageUrl || b.beforeImageUrl ? 0 : 1;
      return aHasImg - bHasImg;
    });

    if (r.targetTable === "about_page") {
      const changedSections = Array.from(
        new Set(changes.map((c) => c.label.split(" · ")[0]?.trim()).filter(Boolean)),
      );
      const onlyContactOrOffice =
        changedSections.length > 0 &&
        changedSections.every((s) => s === "Contact" || s === "Office");
      titleVal = onlyContactOrOffice ? "Contact & Office Updates" : "About & Contact Page";
    }

    summary =
      changes.length > 0
        ? `Updated ${changes.map((c) => c.label).slice(0, 3).join(", ")}${changes.length > 3 ? ` +${changes.length - 3} more` : ""}`
        : `Updated ${tableLabel}`;
  } else if (r.targetTable === "industry_leaders" && r.action === "create") {
    const pages: string[] = [];
    if (draft.showOnHome) pages.push("Home");
    if (draft.showOnHse) pages.push("VR Safety");
    if (draft.showOnIndustries) pages.push("Industries");
    if (draft.showOnCaseStudies) pages.push("Case Studies");
    if (draft.showOnXrTechnology) pages.push("XR Tech");
    summary = pages.length
      ? `New logo "${titleVal}" — show on ${pages.join(", ")}`
      : `New client logo "${titleVal}"`;
    if (draft.logoImageId) {
      const afterMedia = resolveMediaDisplay(draft.logoImageId, "logoImageId", r.resolvedMedia);
      changes.push({
        label: "Logo Image",
        after: afterMedia.text,
        afterImageUrl: afterMedia.imageUrl,
      });
    }
  } else if (r.action === "delete") {
    summary = `Delete "${titleVal}" from ${tableLabel}`;
  } else {
    for (const [key, nextVal] of Object.entries(draft)) {
      if (IGNORED_DIFF_KEYS.has(key)) continue;
      if (r.action === "create" && (nextVal === false || nextVal === null || nextVal === "")) {
        continue;
      }

      if (r.action === "update" && prev) {
        const beforeVal = prev[key];
        if ((beforeVal ?? null) === null && (nextVal ?? null) === null) continue;
        if (JSON.stringify(beforeVal) === JSON.stringify(nextVal)) continue;

        if (isMediaFieldKey(key)) {
          const beforeMedia = resolveMediaDisplay(beforeVal, key, r.resolvedMedia);
          const afterMedia = resolveMediaDisplay(nextVal, key, r.resolvedMedia);
          changes.push({
            label: formatFieldLabel(key),
            before: beforeMedia.text,
            after: afterMedia.text,
            beforeImageUrl: beforeMedia.imageUrl,
            afterImageUrl: afterMedia.imageUrl,
          });
        } else if (Array.isArray(beforeVal) && Array.isArray(nextVal)) {
          changes.push(...(diffArrayItems(key, beforeVal, nextVal) ?? []));
        } else {
          changes.push({
            label: formatFieldLabel(key),
            before: formatDiffValue(beforeVal, key),
            after: formatDiffValue(nextVal, key),
          });
        }
      } else if (isMediaFieldKey(key)) {
        if (nextVal !== null && nextVal !== undefined && nextVal !== "") {
          const afterMedia = resolveMediaDisplay(nextVal, key, r.resolvedMedia);
          changes.push({
            label: formatFieldLabel(key),
            after: afterMedia.text,
            afterImageUrl: afterMedia.imageUrl,
          });
        }
      } else if (!OBJECT_ID_RE.test(String(nextVal ?? ""))) {
        changes.push({
          label: formatFieldLabel(key),
          after: formatDiffValue(nextVal, key),
        });
      }
    }

    // Show media/image changes first so reviewers immediately see what image was added/changed
    changes.sort((a, b) => {
      const aHasImg = a.afterImageUrl || a.beforeImageUrl ? 0 : 1;
      const bHasImg = b.afterImageUrl || b.beforeImageUrl ? 0 : 1;
      return aHasImg - bHasImg;
    });

    summary =
      r.action === "create"
        ? `Added new item in ${tableLabel}`
        : changes.length > 0
          ? `Updated ${changes.map((c) => c.label).slice(0, 3).join(", ")}${changes.length > 3 ? ` +${changes.length - 3} more` : ""}`
          : `Updated item in ${tableLabel}`;
  }

  return {
    id: r.id,
    section,
    action: actionMap[r.action] ?? "Edit",
    status: statusMap[r.status] ?? "pending",
    title: String(titleVal),
    summary,
    submittedBy: r.submittedByName || "Editor",
    submittedAt: r.submittedAt ? new Date(r.submittedAt).toLocaleString() : "Recently",
    reviewComment: r.reviewComment ?? undefined,
    changes,
  };
}

export function AdminStudio() {
  const router = useRouter();
  const [section, setSection] = useState<AdminSection>("approvals");
  const [sessionUser, setSessionUser] = useState<AuthSessionUser | null>(null);
  const [roleView, setRoleView] = useState<AdminRoleView>("admin");
  const [requests, setRequests] = useState<ChangeRequestItem[]>([]);
  const [liveMode, setLiveMode] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  }, []);

  const refreshRequests = useCallback(async () => {
    const liveReqs = await fetchChangeRequests();
    if (liveReqs) {
      setRequests(liveReqs.map(mapApiRequest));
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const u = await fetchCurrentUser();
        if (!active) return;
        if (u) {
          setSessionUser(u);
          setRoleView(u.role);
          setLiveMode(true);
          await refreshRequests();
        } else {
          setRequests(INITIAL_CHANGE_REQUESTS);
        }
      } finally {
        if (active) setInitializing(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [refreshRequests]);

  const pendingCount = requests.filter((r) => r.status === "pending").length;

  const handleApprove = async (id: string, comment: string) => {
    try {
      if (liveMode) {
        await approveRequestApi(id, comment);
        await refreshRequests();
      } else {
        setRequests((prev) =>
          prev.map((r) =>
            r.id === id ? { ...r, status: "approved", reviewComment: comment } : r,
          ),
        );
      }
      notify("Change approved and published");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to approve");
    }
  };

  const handleReject = async (id: string, comment: string) => {
    try {
      if (liveMode) {
        await rejectRequestApi(id, comment);
        await refreshRequests();
      } else {
        setRequests((prev) =>
          prev.map((r) =>
            r.id === id ? { ...r, status: "rejected", reviewComment: comment } : r,
          ),
        );
      }
      notify("Draft sent back with feedback");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to reject");
    }
  };

  const handleApproveAll = async () => {
    const pending = requests.filter((r) => r.status === "pending");
    if (liveMode) {
      for (const req of pending) {
        await approveRequestApi(req.id, "Approved").catch(() => {});
      }
      await refreshRequests();
    } else {
      setRequests((prev) =>
        prev.map((r) =>
          r.status === "pending" ? { ...r, status: "approved", reviewComment: "Approved" } : r,
        ),
      );
    }
    notify("All pending changes approved");
  };

  const handleSubmitDraft = (
    draft: Pick<ChangeRequestItem, "section" | "action" | "title" | "summary">,
  ) => {
    if (liveMode) {
      refreshRequests();
    } else {
      const item: ChangeRequestItem = {
        id: `cr-${Date.now()}`,
        ...draft,
        status: "pending",
        submittedBy: sessionUser?.name || (roleView === "editor" ? "Editor" : "Admin"),
        submittedAt: "Just now",
      };
      setRequests((prev) => [item, ...prev]);
    }
    notify(
      roleView === "editor" ? "Draft submitted for Admin approval" : "Changes published live",
    );
  };

  const displayName = sessionUser?.name || (roleView === "admin" ? "Admin" : "Editor");
  const displayInitials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  const navItems: {
    id: AdminSection;
    label: string;
    icon: typeof Home;
    badge?: number;
  }[] = [
    {
      id: "approvals",
      label: roleView === "admin" ? "Approvals" : "My Drafts",
      icon: CheckCircle2,
      badge: pendingCount > 0 ? pendingCount : undefined,
    },
    { id: "home", label: "Home Page", icon: Home },
    { id: "hse", label: "VR Safety Training", icon: ShieldCheck },
    { id: "industries", label: "Industries", icon: Factory },
    { id: "xr-tech", label: "XR Technologies", icon: Cpu },
    { id: "case-studies", label: "Case Studies", icon: Briefcase },
    { id: "about", label: "About Page", icon: Info },
    { id: "demo-requests", label: "Demo Requests", icon: Inbox },
    { id: "media", label: "Media", icon: ImageIcon },
    ...(roleView === "admin"
      ? [{ id: "users" as AdminSection, label: "Users", icon: Users }]
      : []),
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <Link href="/" className="flex items-center gap-2.5 px-2 py-1">
          <Image src="/images/mp-logo.png" alt="Mystical Productions" width={28} height={28} />
          <p className="text-sm font-semibold text-white">Mystical Admin</p>
        </Link>

        <nav className="mt-7 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSection(item.id);
                  setSidebarOpen(false);
                }}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-medium transition",
                  active
                    ? "bg-[#131d41] text-white"
                    : "text-[#94a3b8] hover:bg-[#0f162e] hover:text-white",
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={cn("h-4 w-4", active ? "text-[#22d3ee]" : "text-[#64748b]")}
                  />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span className="rounded-full bg-[#f59e0b]/20 px-2 py-0.5 text-[11px] font-semibold text-[#fbbf24]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <a
            href="https://www.freeconvert.com/png-to-webp"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setSidebarOpen(false)}
            className="group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-medium text-[#94a3b8] transition hover:bg-[#0f162e] hover:text-white"
          >
            <span className="flex items-center gap-3">
              <RefreshCw className="h-4 w-4 text-[#64748b] transition group-hover:text-[#22d3ee]" />
              Image Converter
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#64748b] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#22d3ee]" />
          </a>
        </nav>
      </div>

      <div className="space-y-3 border-t border-[#1e2949] pt-4">
        {/* Role Switcher only shown in local preview (when logged in, real DB role applies) */}
        {!liveMode && (
          <div className="grid grid-cols-2 rounded-xl border border-[#1e2949] bg-[#060a1b] p-1">
            {(["admin", "editor"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setRoleView(r);
                  if (r === "editor" && section === "users") setSection("approvals");
                  notify(r === "admin" ? "Switched to Admin mode" : "Switched to Editor mode");
                }}
                className={cn(
                  "cursor-pointer rounded-lg py-1.5 text-xs font-medium capitalize transition",
                  roleView === r
                    ? "bg-[#131d41] text-white"
                    : "text-[#64748b] hover:text-[#cbd5e1]",
                )}
              >
                {r}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2.5 px-1">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#131d41] text-xs font-semibold text-[#22d3ee]">
            {displayInitials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-white">{displayName}</p>
            {roleView !== "admin" && (
              <p className="truncate text-[11px] text-[#64748b]">Editor</p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-xs text-[#94a3b8] transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Website
          </Link>
          <button
            type="button"
            onClick={async () => {
              await fetch("/api/admin/auth/logout", { method: "POST" }).catch(() => {});
              router.push("/admin/login");
              router.refresh();
            }}
            className="flex cursor-pointer items-center gap-1.5 rounded-xl px-2 py-1.5 text-xs text-[#94a3b8] transition hover:text-[#fda4af]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  if (initializing) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#060a1b] text-white">
        <div className="flex items-center gap-2.5">
          <Image src="/images/mp-logo.png" alt="Mystical Productions" width={32} height={32} />
          <span className="text-base font-semibold tracking-tight">Mystical Admin</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#94a3b8]">
          <Loader2 className="h-4 w-4 animate-spin text-[#22d3ee]" />
          <span>Loading workspace...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#060a1b] text-white">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[232px] shrink-0 border-r border-[#1e2949] bg-[#070b1e] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm lg:hidden"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="h-full w-[250px] overflow-y-auto border-r border-[#1e2949] bg-[#070b1e]"
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Header */}
        <div className="flex items-center justify-between border-b border-[#1e2949] bg-[#070b1e] px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2">
            <Image src="/images/mp-logo.png" alt="Mystical" width={24} height={24} />
            <span className="text-sm font-semibold">Mystical Admin</span>
          </div>
          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setSidebarOpen((p) => !p)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#1e2949] bg-[#0f162e]"
          >
            {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        <div className="mx-auto w-full max-w-[980px] flex-1 px-5 py-7 sm:px-8 sm:py-9">
          {roleView === "editor" && (
            <div className="mb-6 rounded-xl border border-[#f59e0b]/30 bg-[#f59e0b]/10 px-4 py-2.5 text-xs text-[#fbbf24]">
              Editor mode active — changes you make are saved as drafts for Admin review.
            </div>
          )}

          {section === "approvals" && (
            <ReviewQueueView
              roleView={roleView}
              requests={requests}
              onApprove={handleApprove}
              onReject={handleReject}
              onApproveAll={handleApproveAll}
              onSubmitDraft={handleSubmitDraft}
            />
          )}
          {section === "home" && (
            <HomeCmsView roleView={roleView} onNotify={notify} onSubmitDraft={handleSubmitDraft} />
          )}
          {section === "hse" && (
            <HseCmsView roleView={roleView} onNotify={notify} onSubmitDraft={handleSubmitDraft} />
          )}
          {section === "industries" && (
            <HseIndustriesView
              roleView={roleView}
              onNotify={notify}
              onSubmitDraft={handleSubmitDraft}
            />
          )}
          {section === "case-studies" && (
            <CaseStudiesCmsView
              roleView={roleView}
              onNotify={notify}
              onSubmitDraft={handleSubmitDraft}
            />
          )}
          {section === "xr-tech" && (
            <XrCmsView roleView={roleView} onNotify={notify} onSubmitDraft={handleSubmitDraft} />
          )}
          {section === "about" && (
            <AboutCmsView roleView={roleView} onNotify={notify} onSubmitDraft={handleSubmitDraft} />
          )}
          {section === "demo-requests" && <DemoRequestsView onNotify={notify} />}
          {section === "media" && <MediaLibraryView onNotify={notify} />}
          {section === "users" && roleView === "admin" && <UsersView onNotify={notify} />}
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-[#22d3ee]/40 bg-[#0b1129] px-4 py-2.5 text-xs font-medium text-[#22d3ee] shadow-xl">
          ✓ {toast}
        </div>
      )}
    </div>
  );
}
