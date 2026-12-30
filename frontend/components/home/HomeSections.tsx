"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, ChevronDown, Plus } from "lucide-react";
import { Marquee } from "@frontend/components/ui/marquee";
import type { PublicCaseStudy, PublicFaq, PublicTestimonial } from "@backend/queries/content";
import { cn } from "@frontend/lib/utils";

export function ExpandingCaseStudies({ studies }: { studies: PublicCaseStudy[] }) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  return (
    <div
      className="mt-8 flex flex-col gap-4 lg:h-[380px] lg:flex-row"
      onMouseLeave={() => setActiveIdx(null)}
    >
      {studies.map((cs, idx) => {
        const isExpanded = activeIdx === idx;
        return (
          <Link
            key={cs.id}
            href={`/case-studies/${cs.slug}`}
            onMouseEnter={() => setActiveIdx(idx)}
            onFocus={() => setActiveIdx(idx)}
            className={cn(
              "group relative flex min-h-[300px] min-w-0 flex-col justify-between overflow-hidden rounded-2xl border p-6 transition-[flex-grow,border-color] duration-500 ease-out lg:min-h-0",
              isExpanded
                ? "border-[#58dcff] lg:flex-[2.2]"
                : "border-[#2b3656] hover:border-[#58dcff]/70 lg:flex-1",
            )}
          >
            <Image
              src={cs.coverImageUrl || "/images/case-studies/tata-power.png"}
              alt={cs.heading}
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
            <div
              className={cn(
                "absolute inset-0 transition-opacity duration-500",
                isExpanded
                  ? "bg-gradient-to-t from-[#060a1b]/95 via-[#060a1b]/55 to-[#060a1b]/20"
                  : "bg-gradient-to-t from-[#060a1b]/92 via-[#060a1b]/45 to-[#060a1b]/20",
              )}
            />

            <div className="relative z-10 flex items-center justify-between">
              <span className="text-xs font-semibold font-mono text-[#cbd5e1]">0{idx + 1}</span>
              <span className="flex h-7 w-7 items-center justify-center text-white">
                {isExpanded ? (
                  <ArrowUpRight className="h-4 w-4 text-[#58dcff]" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
              </span>
            </div>

            <div className="relative z-10 min-w-0">
              <p className="truncate text-[10px] font-semibold uppercase tracking-[1.4px] text-[#58dcff]">
                {cs.industryName}
              </p>
              <h3 className="mt-1.5 line-clamp-2 text-lg font-bold leading-snug text-white lg:min-h-[50px]">
                {cs.heading}
              </h3>

              {/* Desktop smooth reveal with fixed inner width so text never reflows mid-animation */}
              <div
                className={cn(
                  "hidden transition-[grid-template-rows,opacity] duration-400 ease-out lg:grid",
                  isExpanded
                    ? "mt-3 grid-rows-[1fr] opacity-100"
                    : "mt-0 grid-rows-[0fr] opacity-0",
                )}
              >
                <div className="overflow-hidden">
                  <div className="w-[400px] space-y-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#bfa5f6]">
                      {cs.clientName} · {cs.metaTimeline}
                    </p>
                    <p className="line-clamp-2 text-sm leading-relaxed text-[#cbd5e1]">
                      {cs.summary}
                    </p>
                    <p className="truncate text-xs text-[#94a3b8]">Impact · {cs.cardTags}</p>
                    <span className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-[#58dcff] px-4 py-2 text-xs font-bold text-[#060a1b]">
                      View case study{" "}
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </div>

              {!isExpanded && (
                <p className="mt-2 hidden truncate text-xs text-[#94a3b8] lg:block">
                  Hover to explore ↗
                </p>
              )}

              {/* Mobile / Tablet always-visible summary & CTA */}
              <p className="mt-2 line-clamp-2 text-xs text-[#cbd5e1] lg:hidden">{cs.summary}</p>
              <span className="mt-3 inline-flex items-center gap-1 rounded-lg bg-[#58dcff] px-3.5 py-1.5 text-xs font-bold text-[#060a1b] lg:hidden">
                View case study{" "}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

export function TestimonialsMarquee({ items }: { items: PublicTestimonial[] }) {
  const half = Math.ceil(items.length / 2);
  const firstRow = items.slice(0, half);
  const secondRow = items.slice(half);

  const renderCard = (item: PublicTestimonial) => (
    <figure
      key={item.id}
      className="glass-card w-[280px] shrink-0 rounded-2xl p-4 transition-colors hover:border-[#314170] sm:w-[340px] sm:p-5"
    >
      <p className="text-[10px] font-semibold uppercase tracking-[1.4px] text-[#22d3ee]">
        {item.roleOrCompany}
      </p>
      <blockquote className="mt-2.5 text-sm leading-relaxed text-white">
        “{item.quoteText}”
      </blockquote>
      <figcaption className="mt-3 text-xs text-[#94a3b8]">{item.authorName}</figcaption>
    </figure>
  );

  return (
    <div className="relative flex w-full flex-col gap-4 overflow-hidden">
      <Marquee pauseOnHover className="[--duration:34s]">
        {firstRow.map(renderCard)}
      </Marquee>
      <Marquee reverse pauseOnHover className="[--duration:38s]">
        {(secondRow.length ? secondRow : firstRow).map(renderCard)}
      </Marquee>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#060a1b] to-transparent sm:w-24" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#060a1b] to-transparent sm:w-24" />
    </div>
  );
}

export function FaqAccordion({ items }: { items: PublicFaq[] }) {
  const defaultIdx = items.findIndex((f) => f.isDefaultOpen);
  const [openId, setOpenId] = useState<string | null>(
    defaultIdx >= 0 ? items[defaultIdx].id : items[0]?.id ?? null,
  );

  return (
    <div className="space-y-3">
      {items.map((faq) => {
        const isOpen = openId === faq.id;
        return (
          <div
            key={faq.id}
            className={cn(
              "glass-card overflow-hidden rounded-xl transition-colors duration-300",
              isOpen && "border-[#314170]",
            )}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : faq.id)}
              className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-4 text-left text-sm font-semibold text-white transition-colors hover:text-[#22d3ee]"
            >
              <span>{faq.faqQuestion}</span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 shrink-0 text-[#94a3b8] transition-transform duration-300 ease-out",
                  isOpen && "rotate-180 text-[#22d3ee]",
                )}
              />
            </button>
            <div
              className={cn(
                "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="overflow-hidden">
                <div className="border-t border-[#1e2949] px-6 py-4 text-sm leading-relaxed text-[#cbd5e1]">
                  {faq.faqAnswer}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
