"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, RotateCcw } from "lucide-react";
import type { PublicHseModule } from "@backend/queries/content";
import { cn } from "@frontend/lib/utils";

const CATEGORY_IMAGES: Record<string, string> = {
  "Work at Height": "/images/hse/drill-height.png",
  "LOTO & Electrical": "/images/hse/drill-loto.png",
  "Confined Space": "/images/hse/drill-confined.png",
  "Fire & Chemical": "/images/hse/drill-fire.png",
  Lifting: "/images/industries/card-infra.png",
  "Arc Flash": "/images/industries/card-power.png",
};

function Dropdown<T extends string>({
  label,
  value,
  options,
  onChange,
  accent = "cyan",
}: {
  label: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (val: T) => void;
  accent?: "cyan" | "magenta";
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const activeOpt = options.find((o) => o.id === value) ?? options[0];
  const isModified = value !== options[0]?.id;

  return (
    <div ref={ref} className="relative flex items-center gap-2.5">
      <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-[#94a3b8]">
        {label}:
      </span>
      <div className="relative w-full min-w-[195px] sm:w-[215px]">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((p) => !p)}
          className={cn(
            "flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border bg-[#0f162e] px-3.5 py-2 text-left text-xs font-medium transition",
            open || isModified
              ? accent === "cyan"
                ? "border-[#22d3ee] text-white"
                : "border-[#e11d9a] text-white"
              : "border-[#1e2949] text-[#cbd5e1] hover:border-[#314170] hover:text-white",
          )}
        >
          <span className="truncate">{activeOpt?.label}</span>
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
              const selected = opt.id === value;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange(opt.id);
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
                  <span className="truncate">{opt.label}</span>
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

export function ModulesCatalog({ modules }: { modules: PublicHseModule[] }) {
  const categoryOptions = useMemo(() => {
    const cats = Array.from(new Set(modules.map((m) => m.category)));
    return [
      { id: "all", label: `All Modules (${modules.length})` },
      ...cats.map((c) => ({ id: c, label: c })),
    ];
  }, [modules]);

  const [category, setCategory] = useState("all");

  const filtered = useMemo(
    () => (category === "all" ? modules : modules.filter((m) => m.category === category)),
    [modules, category],
  );

  return (
    <div>
      {/* Category Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#1e2949] bg-[#0b1129] p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
          <Dropdown
            label="Category"
            value={category}
            options={categoryOptions}
            onChange={setCategory}
            accent="cyan"
          />
          {category !== "all" && (
            <button
              type="button"
              onClick={() => setCategory("all")}
              className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-lg border border-[#314170] bg-[#0f162e] px-3 py-2 text-xs font-medium text-[#cbd5e1] transition hover:border-[#22d3ee] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>
        <p className="text-xs text-[#94a3b8]">Scroll inside to explore all modules ↓</p>
      </div>

      {/* Fixed-Height Internal Vertical Scroller so page length never grows */}
      <div className="relative mt-6 rounded-2xl border border-[#1e2949] bg-[#070c20]/60 p-4 sm:p-5">
        <div className="max-h-[650px] overflow-y-auto pr-1.5 [scrollbar-color:#314170_#070c20] [scrollbar-width:thin]">
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((m) => (
              <Link
                key={m.id}
                href="/contact-us"
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#2b3656] bg-[#0f162e] transition hover:border-[#22d3ee]"
              >
                <div>
                  <div className="relative h-40 w-full overflow-hidden">
                    <Image
                      src={
                        m.imageUrl || CATEGORY_IMAGES[m.category] || "/images/hse/hero-viewport.png"
                      }
                      alt={m.title}
                      fill
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0f162e] via-transparent to-[#060a1b]/30" />
                    <span className="absolute left-3.5 top-3.5 rounded-full border border-[#314170] bg-[#080d25]/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#22d3ee]">
                      {m.badgeTag}
                    </span>
                  </div>
                  <div className="p-5 pb-4">
                    <h3 className="text-base font-bold text-white group-hover:text-[#22d3ee]">
                      {m.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#94a3b8]">{m.shortDesc}</p>
                  </div>
                </div>
                <div className="mx-5 flex items-center justify-between border-t border-[#1e2949] py-3.5 text-[11px]">
                  <span className="text-[#22d3ee]">
                    {m.durationMins} min · {m.trainingMode}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#e11d9a]">
                    Book Demo{" "}
                    <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                      →
                    </span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
