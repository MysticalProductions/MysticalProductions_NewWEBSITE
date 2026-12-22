"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Mail,
  RefreshCw,
  Save,
  Trash2,
} from "lucide-react";
import { cn } from "@frontend/lib/utils";

interface DemoRequestRecord {
  id: string;
  fullName: string;
  email: string;
  company: string;
  industry: string;
  interest: string;
  preferredDate: string;
  timeWindow: string;
  details: string;
  status: "new" | "contacted" | "scheduled" | "archived";
  notifiedEmail: string;
  emailSent: boolean;
  emailError: string;
  createdAt: string;
}

const STATUS_STYLES: Record<DemoRequestRecord["status"], string> = {
  new: "border-[#22d3ee]/40 bg-[#22d3ee]/10 text-[#22d3ee]",
  contacted: "border-[#f59e0b]/40 bg-[#f59e0b]/10 text-[#fbbf24]",
  scheduled: "border-[#10b981]/40 bg-[#10b981]/10 text-[#34d399]",
  archived: "border-white/15 bg-white/5 text-[#94a3b8]",
};

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function DemoRequestsView({ onNotify }: { onNotify: (msg: string) => void }) {
  const [items, setItems] = useState<DemoRequestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"all" | DemoRequestRecord["status"]>("all");

  const [notificationEmail, setNotificationEmail] = useState("");
  const [savedEmail, setSavedEmail] = useState("");
  const [emailProviderConfigured, setEmailProviderConfigured] = useState(false);
  const [savingEmail, setSavingEmail] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [leadsRes, settingsRes] = await Promise.all([
        fetch("/api/admin/demo-requests", { cache: "no-store" }),
        fetch("/api/admin/demo-settings", { cache: "no-store" }),
      ]);
      if (leadsRes.ok) {
        const json = await leadsRes.json();
        setItems(json?.data?.items ?? []);
      }
      if (settingsRes.ok) {
        const json = await settingsRes.json();
        const email = json?.data?.notificationEmail ?? "";
        setNotificationEmail(email);
        setSavedEmail(email);
        setEmailProviderConfigured(Boolean(json?.data?.emailProviderConfigured));
      }
    } catch {
      onNotify("Failed to load demo requests");
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSaveEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingEmail(true);
    try {
      const res = await fetch("/api/admin/demo-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationEmail: notificationEmail.trim() }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json?.error || "Failed to save notification email");
      }
      const nextEmail = json?.data?.notificationEmail ?? notificationEmail.trim();
      setSavedEmail(nextEmail);
      setNotificationEmail(nextEmail);
      setEmailProviderConfigured(Boolean(json?.data?.emailProviderConfigured));
      onNotify(
        nextEmail
          ? `Demo alerts will now be sent to ${nextEmail}`
          : "Notification email cleared",
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to save email");
    } finally {
      setSavingEmail(false);
    }
  };

  const handleStatusChange = async (id: string, status: DemoRequestRecord["status"]) => {
    try {
      const res = await fetch(`/api/admin/demo-requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      setItems((prev) => prev.map((it) => (it.id === id ? { ...it, status } : it)));
      onNotify(`Marked as ${status}`);
    } catch {
      onNotify("Failed to update status");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this demo request permanently?")) return;
    try {
      const res = await fetch(`/api/admin/demo-requests/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setItems((prev) => prev.filter((it) => it.id !== id));
      onNotify("Demo request deleted");
    } catch {
      onNotify("Failed to delete demo request");
    }
  };

  const emailDirty = notificationEmail.trim() !== savedEmail;
  const filtered =
    statusFilter === "all" ? items : items.filter((item) => item.status === statusFilter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Demo Requests</h1>
          <p className="mt-1 text-sm text-[#94a3b8]">
            Manage Book a Demo submissions and configure alert notifications.
          </p>
        </div>
        <button
          type="button"
          onClick={loadAll}
          disabled={loading}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#1e2949] bg-[#0f162e] px-3.5 py-2 text-xs font-medium text-[#cbd5e1] transition hover:border-[#22d3ee] hover:text-white disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Compact Notification Email Card */}
      <form
        onSubmit={handleSaveEmail}
        className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#22d3ee]/10 text-[#22d3ee]">
              <Mail className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">Notification Email</h2>
              <p className="text-[11px] text-[#94a3b8]">
                Receive instant alerts with submitted email &amp; industry on every demo request.
              </p>
            </div>
          </div>

          {emailProviderConfigured ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10b981]/35 bg-[#10b981]/10 px-3 py-1 text-[11px] font-medium text-[#34d399]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Email Delivery Active
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f59e0b]/35 bg-[#f59e0b]/10 px-3 py-1 text-[11px] font-medium text-[#fbbf24]">
              <AlertTriangle className="h-3.5 w-3.5" />
              SMTP / Resend Needed
            </span>
          )}
        </div>

        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <input
            type="email"
            value={notificationEmail}
            onChange={(e) => setNotificationEmail(e.target.value)}
            placeholder="sales@mysticalproductions.co.in"
            className="h-10 flex-1 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-sm text-white placeholder:text-[#64748b] focus:border-[#22d3ee] focus:outline-none"
          />
          <button
            type="submit"
            disabled={savingEmail || !emailDirty}
            className={cn(
              "inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl px-5 text-xs font-semibold transition",
              emailDirty
                ? "btn-primary text-white"
                : "cursor-default border border-[#1e2949] bg-[#0f162e] text-[#64748b]",
            )}
          >
            <Save className="h-3.5 w-3.5" />
            {savingEmail ? "Saving..." : emailDirty ? "Save Email" : "Saved"}
          </button>
        </div>

        {!emailProviderConfigured && (
          <p className="mt-2.5 text-[11px] text-[#94a3b8]">
            Add <code className="rounded bg-white/5 px-1.5 py-0.5 text-[#22d3ee]">RESEND_API_KEY</code>{" "}
            or SMTP env vars to enable live email delivery.
          </p>
        )}
      </form>

      {/* Filter Tabs (Matches Approvals style) */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-[#1e2949] pb-3">
        {(["all", "new", "contacted", "scheduled", "archived"] as const).map((tab) => {
          const count =
            tab === "all" ? items.length : items.filter((i) => i.status === tab).length;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium capitalize transition",
                statusFilter === tab
                  ? "bg-[#131d41] text-white"
                  : "text-[#94a3b8] hover:bg-[#0f162e] hover:text-white",
              )}
            >
              <span>{tab}</span>
              <span className="rounded-full bg-[#060a1b] px-2 py-0.5 text-[11px] text-[#cbd5e1]">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Leads: Mobile Cards + Desktop Table */}
      {loading ? (
        <div className="flex items-center justify-center gap-2.5 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-14 text-xs text-[#94a3b8]">
          <Loader2 className="h-4 w-4 animate-spin text-[#22d3ee]" />
          <span>Loading demo requests...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-10 text-center">
          <p className="text-sm font-medium text-white">No demo requests</p>
          <p className="mt-1 text-xs text-[#94a3b8]">
            Submissions from the Book a Demo modal and Contact Us form will appear here.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Card Layout */}
          <div className="space-y-3 md:hidden">
            {filtered.map((lead) => {
              const initials = lead.fullName
                .split(" ")
                .filter(Boolean)
                .slice(0, 2)
                .map((p) => p[0]?.toUpperCase() ?? "")
                .join("");

              return (
                <div
                  key={lead.id}
                  className="space-y-3 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#131d41] text-xs font-semibold text-[#22d3ee]">
                        {initials || "?"}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">{lead.fullName}</p>
                        <a
                          href={`mailto:${lead.email}`}
                          className="block truncate text-xs text-[#22d3ee]"
                        >
                          {lead.email}
                        </a>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label="Delete demo request"
                      onClick={() => handleDelete(lead.id)}
                      className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#060a1b] p-3 text-xs">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[#64748b]">Company</p>
                      <p className="mt-0.5 truncate font-medium text-white">{lead.company}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[#64748b]">Industry</p>
                      <p className="mt-0.5 truncate capitalize text-[#cbd5e1]">{lead.industry}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-block rounded-md border border-[#7c3aed]/35 bg-[#7c3aed]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#c4b5fd]">
                      {lead.interest}
                    </span>
                    {lead.emailSent ? (
                      <span className="text-[11px] text-[#34d399]">✓ Alert sent</span>
                    ) : (
                      <span className="text-[11px] text-[#fbbf24]">⚠ Not emailed</span>
                    )}
                  </div>

                  {lead.details && (
                    <p className="rounded-lg bg-[#060a1b] px-3 py-2 text-xs leading-relaxed text-[#cbd5e1]">
                      {lead.details}
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-2 border-t border-[#1e2949] pt-3">
                    <span className="text-[11px] text-[#94a3b8]">{formatDate(lead.createdAt)}</span>
                    <div className="relative inline-flex items-center">
                      <select
                        aria-label="Lead status"
                        value={lead.status}
                        onChange={(e) =>
                          handleStatusChange(
                            lead.id,
                            e.target.value as DemoRequestRecord["status"],
                          )
                        }
                        className={cn(
                          "h-8 cursor-pointer appearance-none rounded-lg border pl-3 pr-7 text-[11px] font-medium focus:outline-none",
                          STATUS_STYLES[lead.status],
                        )}
                      >
                        <option value="new" className="bg-[#0b1129] text-white">
                          New
                        </option>
                        <option value="contacted" className="bg-[#0b1129] text-white">
                          Contacted
                        </option>
                        <option value="scheduled" className="bg-[#0b1129] text-white">
                          Scheduled
                        </option>
                        <option value="archived" className="bg-[#0b1129] text-white">
                          Archived
                        </option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 opacity-80" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table Layout */}
          <div className="hidden overflow-hidden rounded-2xl border border-[#1e2949] bg-[#0b1129] md:block">
            <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#1e2949] bg-[#070b1e] text-[10.5px] font-semibold uppercase tracking-wider text-[#94a3b8]">
                  <th className="px-4 py-3.5">Lead</th>
                  <th className="px-4 py-3.5">Company &amp; Industry</th>
                  <th className="px-4 py-3.5">Interest &amp; Note</th>
                  <th className="px-4 py-3.5">Submitted</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e2949]/80">
                {filtered.map((lead) => {
                  const initials = lead.fullName
                    .split(" ")
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((p) => p[0]?.toUpperCase() ?? "")
                    .join("");

                  return (
                    <tr key={lead.id} className="transition hover:bg-white/[0.025]">
                      <td className="px-4 py-4 align-middle">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#131d41] text-[11px] font-semibold text-[#22d3ee]">
                            {initials || "?"}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-white">{lead.fullName}</p>
                            <a
                              href={`mailto:${lead.email}`}
                              className="block truncate text-[11px] text-[#22d3ee] hover:underline"
                            >
                              {lead.email}
                            </a>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 align-middle">
                        <p className="font-medium text-white">{lead.company}</p>
                        <p className="mt-0.5 text-[11px] capitalize text-[#94a3b8]">
                          {lead.industry}
                        </p>
                      </td>
                      <td className="max-w-[230px] px-4 py-4 align-middle">
                        <span className="inline-block rounded-md border border-[#7c3aed]/35 bg-[#7c3aed]/15 px-2 py-0.5 text-[10.5px] font-medium text-[#c4b5fd]">
                          {lead.interest}
                        </span>
                        {lead.details && (
                          <p
                            title={lead.details}
                            className="mt-1 line-clamp-2 text-[11px] text-[#94a3b8]"
                          >
                            {lead.details}
                          </p>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 align-middle">
                        <p className="text-[11px] text-[#cbd5e1]">{formatDate(lead.createdAt)}</p>
                        {lead.emailSent ? (
                          <p
                            title={`Alert sent to ${lead.notifiedEmail}`}
                            className="mt-0.5 text-[10.5px] text-[#34d399]"
                          >
                            ✓ Alert sent
                          </p>
                        ) : (
                          <p
                            title={lead.emailError || "Email not sent"}
                            className="mt-0.5 cursor-help text-[10.5px] text-[#fbbf24]"
                          >
                            ⚠ Not emailed
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-4 align-middle">
                        <div className="relative inline-flex items-center">
                          <select
                            aria-label="Lead status"
                            value={lead.status}
                            onChange={(e) =>
                              handleStatusChange(
                                lead.id,
                                e.target.value as DemoRequestRecord["status"],
                              )
                            }
                            className={cn(
                              "h-8 cursor-pointer appearance-none rounded-lg border pl-3 pr-7 text-[11px] font-medium focus:outline-none",
                              STATUS_STYLES[lead.status],
                            )}
                          >
                            <option value="new" className="bg-[#0b1129] text-white">
                              New
                            </option>
                            <option value="contacted" className="bg-[#0b1129] text-white">
                              Contacted
                            </option>
                            <option value="scheduled" className="bg-[#0b1129] text-white">
                              Scheduled
                            </option>
                            <option value="archived" className="bg-[#0b1129] text-white">
                              Archived
                            </option>
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 opacity-80" />
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right align-middle">
                        <button
                          type="button"
                          aria-label="Delete demo request"
                          onClick={() => handleDelete(lead.id)}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-300 transition hover:bg-rose-500/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          </div>
        </>
      )}
    </div>
  );
}
