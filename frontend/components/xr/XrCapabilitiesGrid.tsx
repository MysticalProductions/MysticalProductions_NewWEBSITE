"use client";

import Image from "next/image";
import {
  BarChart3,
  BookOpen,
  Box,
  CheckSquare,
  Cloud,
  Code2,
  Glasses,
  Languages,
  Layers,
  Mic,
  ShieldCheck,
  Smartphone,
  Target,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { XrCapabilityItem } from "@backend/db/xr-defaults";
import { useBookDemo } from "@frontend/components/ui/BookDemoModal";

const ACCENT_STYLES = {
  cyan: {
    border: "border-[#22d3ee]/45 hover:border-[#22d3ee]",
    glow: "hover:shadow-[0_18px_42px_rgba(34,211,238,0.18)]",
    iconColor: "text-[#22d3ee]",
  },
  magenta: {
    border: "border-[#e11d9a]/45 hover:border-[#e11d9a]",
    glow: "hover:shadow-[0_18px_42px_rgba(225,29,154,0.18)]",
    iconColor: "text-[#e11d9a]",
  },
  purple: {
    border: "border-[#a855f7]/45 hover:border-[#a855f7]",
    glow: "hover:shadow-[0_18px_42px_rgba(168,85,247,0.18)]",
    iconColor: "text-[#a855f7]",
  },
} as const;

const CARD_FEATURE_ICONS: [LucideIcon, LucideIcon, LucideIcon][] = [
  [Glasses, Users, ShieldCheck],
  [Box, Layers, Target],
  [BarChart3, CheckSquare, Box],
  [Mic, BarChart3, Languages],
  [BookOpen, Box, Users],
  [Smartphone, Code2, Cloud],
];

export function XrCapabilitiesGrid({ items }: { items: XrCapabilityItem[] }) {
  const { openModal } = useBookDemo();

  return (
    <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {items.map((card, cardIdx) => {
        const style = ACCENT_STYLES[card.accent] ?? ACCENT_STYLES.cyan;
        const icons = CARD_FEATURE_ICONS[cardIdx % CARD_FEATURE_ICONS.length];

        return (
          <button
            key={card.id}
            type="button"
            onClick={() => openModal({ interest: card.interestPreset || "VR Safety Training" })}
            className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border bg-[#0b1129] text-left transition-all duration-300 hover:-translate-y-2 ${style.border} ${style.glow}`}
          >
            {/* Top Visual Image */}
            <div className="relative h-52 w-full overflow-hidden bg-[#060a1b]">
              <Image
                src={card.imageUrl || "/images/xr/cap-vr.jpg"}
                alt={card.title}
                fill
                className="object-cover transition duration-500 group-hover:scale-105"
              />
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(6,10,27,0.08) 0%, rgba(11,17,41,0.45) 55%, rgba(11,17,41,0.98) 100%)",
                }}
              />
            </div>

            {/* Card Content */}
            <div className="relative z-10 -mt-10 flex flex-1 flex-col justify-between px-5 pb-5">
              <div>
                <h3 className="text-xl font-bold text-white transition group-hover:text-[#22d3ee]">
                  {card.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#cbd5e1]">{card.description}</p>
              </div>

              {/* 3 Bottom Feature Columns */}
              <div className="mt-5 grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 pt-3.5">
                {card.features.slice(0, 3).map((label, idx) => {
                  const Icon = icons[idx] ?? Box;
                  return (
                    <div
                      key={`${card.id}-feat-${idx}`}
                      className={`flex items-center gap-1.5 ${
                        idx === 0 ? "pr-2" : idx === 1 ? "px-2" : "pl-2"
                      }`}
                    >
                      <Icon className={`h-4 w-4 shrink-0 ${style.iconColor}`} />
                      <span className="text-[10.5px] font-medium leading-tight text-[#e2e8f0]">
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
