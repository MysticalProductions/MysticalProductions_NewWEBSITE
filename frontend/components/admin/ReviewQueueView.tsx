"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import type { AdminRoleView, ChangeRequestItem } from "./AdminState";
import { cn } from "@frontend/lib/utils";

type FilterTab = "pending" | "approved" | "rejected";

export function ReviewQueueView({
  roleView,
  requests,
  onApprove,
  onReject,
  onApproveAll,
}: {
  roleView: AdminRoleView;
  requests: ChangeRequestItem[];
  onApprove: (id: string, comment: string) => void;
  onReject: (id: string, comment: string) => void;
  onApproveAll: () => void;
  onSubmitDraft: (
    draft: Pick<ChangeRequestItem, "section" | "action" | "title" | "summary">,
  ) => void;
}) {
  const [tab, setTab] = useState<FilterTab>("pending");
  const [comments, setComments] = useState<Record<string, string>>({});
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const pendingCount = requests.filter((r) => r.status === "pending").length;
  const approvedCount = requests.filter((r) => r.status === "approved").length;
  const rejectedCount = requests.filter((r) => r.status === "rejected").length;
  const visible = requests.filter((r) => r.status === tab);

  const tabs: { id: FilterTab; label: string; count: number }[] = [
    { id: "pending", label: "Pending", count: pendingCount },
    { id: "approved", label: "Approved", count: approvedCount },
    { id: "rejected", label: "Rejected", count: rejectedCount },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            {roleView === "admin" ? "Approvals" : "My Drafts"}
          </h1>
          <p className="mt-1 text-sm text-[#94a3b8]">
            {roleView === "admin"
              ? "Review and publish edits submitted by your team."
              : "Track the status of your submitted edits."}
          </p>
        </div>

        {roleView === "admin" && pendingCount > 0 && (
          <button
            type="button"
            onClick={onApproveAll}
            className="btn-primary cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold text-white"
          >
            Approve All ({pendingCount})
          </button>
        )}
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-[#1e2949] pb-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition",
              tab === t.id
                ? "bg-[#131d41] text-white"
                : "text-[#94a3b8] hover:bg-[#0f162e] hover:text-white",
            )}
          >
            {t.label}
            <span className="rounded-full bg-[#060a1b] px-2 py-0.5 text-[11px] text-[#cbd5e1]">
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {/* List */}
      {visible.length === 0 ? (
        <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-10 text-center">
          <p className="text-sm font-medium text-white">No {tab} items</p>
          <p className="mt-1 text-xs text-[#94a3b8]">
            {tab === "pending"
              ? "You're all caught up — nothing waiting for review."
              : `No ${tab} drafts to show yet.`}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((req) => (
            <div
              key={req.id}
              className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#94a3b8]">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-[#131d41] px-2.5 py-0.5 font-medium text-[#22d3ee]">
                    {req.section}
                  </span>
                  <span>{req.action}</span>
                </div>
                <span>
                  {req.submittedBy} · {req.submittedAt}
                </span>
              </div>

              <h3 className="mt-2.5 text-[15px] font-semibold text-white">{req.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#94a3b8]">{req.summary}</p>

              {req.changes && req.changes.length > 0 && (
                <ul className="mt-3 space-y-2 text-xs">
                  {(expandedIds[req.id] ? req.changes : req.changes.slice(0, 5)).map((c, idx) => {
                    const hasImage = Boolean(c.beforeImageUrl || c.afterImageUrl);
                    return (
                      <li
                        key={`${req.id}-${c.label}-${idx}`}
                        className="rounded-lg bg-[#060a1b] px-3 py-2"
                      >
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className="font-medium text-[#cbd5e1]">{c.label}:</span>
                          {c.before !== undefined && (
                            <>
                              <span className="text-[#94a3b8] line-through">{c.before}</span>
                              <span className="text-[#64748b]">→</span>
                            </>
                          )}
                          <span className="font-medium text-[#34d399]">{c.after}</span>
                        </div>

                        {hasImage && (
                          <div className="mt-2.5 flex flex-wrap items-center gap-3">
                            {c.beforeImageUrl && (
                              <div className="space-y-1">
                                <span className="block text-[10px] uppercase tracking-wider text-[#64748b]">
                                  Previous
                                </span>
                                <a
                                  href={c.beforeImageUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="block overflow-hidden rounded-lg border border-[#1e2949] bg-[#0b1129] opacity-75 transition hover:opacity-100"
                                >
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={c.beforeImageUrl}
                                    alt={c.before || "Previous image"}
                                    className="h-16 w-28 object-cover"
                                  />
                                </a>
                              </div>
                            )}

                            {c.beforeImageUrl && c.afterImageUrl && (
                              <span className="text-sm text-[#64748b]">→</span>
                            )}

                            {c.afterImageUrl && (
                              <div className="space-y-1">
                                <span className="block text-[10px] uppercase tracking-wider text-[#34d399]">
                                  {c.beforeImageUrl ? "New Image" : "Added Image"}
                                </span>
                                <a
                                  href={c.afterImageUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="block overflow-hidden rounded-lg border border-[#34d399]/50 bg-[#0b1129] transition hover:border-[#22d3ee]"
                                >
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={c.afterImageUrl}
                                    alt={c.after || "New image"}
                                    className="h-16 w-28 object-cover"
                                  />
                                </a>
                              </div>
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                  {req.changes.length > 5 && (
                    <li className="px-1">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedIds((prev) => ({ ...prev, [req.id]: !prev[req.id] }))
                        }
                        className="cursor-pointer text-[11px] font-medium text-[#22d3ee] hover:underline"
                      >
                        {expandedIds[req.id]
                          ? "Show fewer fields"
                          : `+${req.changes.length - 5} more field${req.changes.length - 5 === 1 ? "" : "s"}`}
                      </button>
                    </li>
                  )}
                </ul>
              )}

              {req.reviewComment && req.status !== "pending" && (
                <p className="mt-3 rounded-lg bg-[#060a1b] px-3 py-2 text-xs text-[#cbd5e1]">
                  Note: {req.reviewComment}
                </p>
              )}

              {req.status === "pending" && roleView === "admin" && (
                <div className="mt-4 flex flex-col gap-2.5 border-t border-[#1e2949] pt-4 sm:flex-row sm:items-center">
                  <input
                    type="text"
                    value={comments[req.id] ?? ""}
                    onChange={(e) =>
                      setComments((prev) => ({ ...prev, [req.id]: e.target.value }))
                    }
                    placeholder="Add a note (optional)..."
                    className="h-9 flex-1 rounded-xl border border-[#1e2949] bg-[#060a1b] px-3.5 text-xs text-white placeholder:text-[#64748b] focus:border-[#22d3ee] focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onReject(req.id, comments[req.id] || "Needs revision")}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#f43f5e]/40 bg-[#f43f5e]/10 px-3.5 py-2 text-xs font-medium text-[#fda4af] transition hover:bg-[#f43f5e]/20"
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => onApprove(req.id, comments[req.id] || "Approved")}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#10b981] px-4 py-2 text-xs font-semibold text-[#052e16] transition hover:brightness-110"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
