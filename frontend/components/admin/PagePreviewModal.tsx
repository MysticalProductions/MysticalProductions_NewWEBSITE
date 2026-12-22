"use client";

import Link from "next/link";
import { useEffect, type ReactNode } from "react";
import { ExternalLink, Monitor, X } from "lucide-react";
import { Navbar } from "@frontend/components/layout/Navbar";
import { Footer } from "@frontend/components/layout/Footer";

export function PagePreviewModal({
  open,
  onClose,
  title,
  livePath,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  livePath: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#314170] bg-[#070b1e] shadow-2xl"
      >
        {/* Preview Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1e2949] bg-[#0b1129] px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="rounded-full border border-[#f59e0b]/40 bg-[#f59e0b]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#fbbf24]">
              Draft Preview
            </span>
            <span className="truncate text-xs font-semibold text-white">{title}</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-lg border border-[#1e2949] bg-[#060a1b] px-2.5 py-1.5 text-[11px] font-medium text-[#22d3ee] sm:inline-flex">
              <Monitor className="h-3.5 w-3.5" />
              Desktop View
            </span>

            <Link
              href={livePath}
              target="_blank"
              className="hidden items-center gap-1 rounded-lg border border-[#1e2949] bg-[#060a1b] px-2.5 py-1.5 text-[11px] font-medium text-[#cbd5e1] transition hover:border-[#22d3ee] hover:text-white sm:inline-flex"
            >
              Live Page
              <ExternalLink className="h-3 w-3" />
            </Link>

            <button
              type="button"
              aria-label="Close preview"
              onClick={onClose}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#060a1b] text-[#cbd5e1] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Simulated URL Strip */}
        <div className="border-b border-[#1e2949] bg-[#060a1b] px-4 py-2 text-center">
          <span className="inline-block rounded-full border border-[#1e2949] bg-[#0b1129] px-4 py-0.5 text-[11px] text-[#94a3b8]">
            mysticalproductions.com{livePath}
          </span>
        </div>

        {/* Scrollable Full-Page Desktop Preview Canvas (with Header & Footer) */}
        <div className="flex-1 overflow-y-auto bg-[#040714] p-4 sm:p-6">
          <div className="mx-auto flex w-full flex-col overflow-hidden rounded-2xl border border-[#1e2949] bg-[#060a1b] shadow-2xl">
            <Navbar previewMode previewPath={livePath} />
            <div className="flex-1">{children}</div>
            <Footer previewMode />
          </div>
        </div>
      </div>
    </div>
  );
}
