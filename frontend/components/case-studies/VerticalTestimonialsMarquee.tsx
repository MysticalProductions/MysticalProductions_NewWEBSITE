"use client";

import { Marquee } from "@frontend/components/ui/marquee";

export interface CaseStudyQuote {
  id: string;
  columnSlot: number;
  authorName: string;
  handleLabel: string;
  quoteText: string;
}

export function VerticalTestimonialsMarquee({ items }: { items: CaseStudyQuote[] }) {
  const col1 = items.filter((i) => i.columnSlot === 1);
  const col2 = items.filter((i) => i.columnSlot === 2);

  const renderCard = (item: CaseStudyQuote) => (
    <figure key={item.id} className="rounded-xl border border-[#1e2949] bg-[#0b1129] p-3.5">
      <div>
        <figcaption className="text-[12px] font-semibold leading-tight text-white">
          {item.authorName}
        </figcaption>
        <p className="mt-0.5 text-[10px] text-[#94a3b8]">{item.handleLabel}</p>
      </div>
      <blockquote className="mt-2 text-[11px] leading-relaxed text-[#cbd5e1]">
        {item.quoteText}
      </blockquote>
    </figure>
  );

  return (
    <div className="relative grid h-[290px] grid-cols-2 gap-2.5 overflow-hidden">
      <Marquee vertical pauseOnHover className="p-0 [--duration:24s] [--gap:0.65rem]">
        {(col1.length ? col1 : items).map(renderCard)}
      </Marquee>
      <Marquee vertical reverse pauseOnHover className="p-0 [--duration:28s] [--gap:0.65rem]">
        {(col2.length ? col2 : items).map(renderCard)}
      </Marquee>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#0f162e] to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0f162e] to-transparent" />
    </div>
  );
}
