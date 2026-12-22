"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, ChevronDown, RotateCcw } from "lucide-react";
import type { PublicCaseStudy } from "@backend/queries/content";
import { cn } from "@frontend/lib/utils";

function FilterDropdown({
  label,
  value,
  options,
  onChange,
  accent = "cyan",
  formatOption,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (val: string) => void;
  accent?: "cyan" | "magenta";
  formatOption?: (val: string) => string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const isFiltered = value !== options[0];
  const display = formatOption ? formatOption(value) : value;

  return (
    <div ref={ref} className="relative flex items-center gap-2.5">
      <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-[#94a3b8]">
        {label}:
      </span>
      <div className="relative w-full min-w-[200px] sm:w-[220px]">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((p) => !p)}
          className={cn(
            "flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border bg-[#0f162e] px-3.5 py-2 text-left text-xs font-medium transition",
            open || isFiltered
              ? accent === "cyan"
                ? "border-[#22d3ee] text-white shadow-[0_0_0_1px_rgba(34,211,238,0.2)]"
                : "border-[#e11d9a] text-white shadow-[0_0_0_1px_rgba(225,29,154,0.2)]"
              : "border-[#1e2949] text-[#cbd5e1] hover:border-[#314170] hover:text-white",
          )}
        >
          <span className="truncate">{display}</span>
          <ChevronDown
            className={cn(
              "h-4 w-4 shrink-0 transition-transform duration-200",
              open && "rotate-180",
              accent === "cyan" ? "text-[#22d3ee]" : "text-[#e11d9a]",
            )}
          />
        </button>

        {open && (
          <div
            role="listbox"
            className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-xl border border-[#314170] bg-[#0b1129]/95 p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.65)] backdrop-blur-xl"
          >
            {options.map((opt) => {
              const selected = opt === value;
              const optLabel = formatOption ? formatOption(opt) : opt;
              return (
                <button
                  key={opt}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange(opt);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors",
                    selected
                      ? accent === "cyan"
                        ? "bg-[#152047] text-[#22d3ee]"
                        : "bg-[#24133a] text-[#ff6bd6]"
                      : "text-[#e2e8f0] hover:bg-[#131d41] hover:text-white",
                  )}
                >
                  <span className="truncate">{optLabel}</span>
                  {selected && <Check className="h-3.5 w-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function CaseStudiesGrid({ studies }: { studies: PublicCaseStudy[] }) {
  const industries = ["All Industries", ...Array.from(new Set(studies.map((s) => s.industryName)))];
  const modules = ["All Modules", ...Array.from(new Set(studies.map((s) => s.moduleTag)))];

  const [industry, setIndustry] = useState("All Industries");
  const [moduleTag, setModuleTag] = useState("All Modules");

  const filtered = studies.filter((s) => {
    const matchInd = industry === "All Industries" || s.industryName === industry;
    const matchMod = moduleTag === "All Modules" || s.moduleTag === moduleTag;
    return matchInd && matchMod;
  });

  const hasActiveFilter = industry !== "All Industries" || moduleTag !== "All Modules";

  return (
    <div>
      <div className="flex flex-col gap-3 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5">
          <FilterDropdown
            label="Industry"
            value={industry}
            options={industries}
            onChange={setIndustry}
            accent="cyan"
            formatOption={(val) =>
              val === "All Industries" ? `All Industries (${studies.length})` : val
            }
          />
          <FilterDropdown
            label="Module"
            value={moduleTag}
            options={modules}
            onChange={setModuleTag}
            accent="magenta"
          />
          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => {
                setIndustry("All Industries");
                setModuleTag("All Modules");
              }}
              className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-lg border border-[#314170] bg-[#0f162e] px-3 py-2 text-xs font-medium text-[#cbd5e1] transition hover:border-[#22d3ee] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>

        <p className="text-xs text-[#94a3b8]">Scroll inside to explore all case studies ↓</p>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-[#1e2949] bg-[#0b1129]/80 p-10 text-center">
          <p className="text-sm font-medium text-white">No case studies match this combination.</p>
          <button
            type="button"
            onClick={() => {
              setIndustry("All Industries");
              setModuleTag("All Modules");
            }}
            className="mt-3 cursor-pointer text-xs font-semibold text-[#22d3ee] hover:underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="relative mt-6 rounded-2xl border border-[#1e2949] bg-[#070c20]/60 p-4 sm:p-5">
          <div className="max-h-[840px] overflow-y-auto pr-1.5 [scrollbar-color:#314170_#070c20] [scrollbar-width:thin]">
            <div className="grid gap-6 md:grid-cols-2">
              {filtered.map((cs) => (
                <Link
                  key={cs.id}
                  href={`/case-studies/${cs.slug}`}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#2b3656] bg-[#0f162e] transition hover:border-[#22d3ee]"
                >
                  <div>
                    <div className="relative h-56 w-full overflow-hidden">
                      <Image
                        src={cs.coverImageUrl || "/images/case-studies/cs-loto.png"}
                        alt={cs.heading}
                        fill
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0f162e] via-transparent to-[#060a1b]/30" />
                      <span className="absolute left-4 top-4 inline-block rounded-full border border-[#314170] bg-[#080d25]/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#22d3ee]">
                        {cs.eyebrowBadge}
                      </span>
                    </div>
                    <div className="p-6 pb-4">
                      <h3 className="text-xl font-bold text-white group-hover:text-[#22d3ee]">
                        {cs.heading}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#94a3b8]">{cs.summary}</p>
                    </div>
                  </div>
                  <div className="mx-6 flex items-center justify-between border-t border-[#1e2949] py-4 text-xs">
                    <span className="text-[#22d3ee]">{cs.cardTags}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#e11d9a]">
                      Read Case Study{" "}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
