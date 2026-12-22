import {
  Building2,
  Cog,
  Cpu,
  Droplet,
  Factory,
  Flame,
  FlaskConical,
  HardHat,
  HeartPulse,
  Plane,
  Shield,
  Ship,
  Truck,
  Zap,
  type LucideIcon,
} from "lucide-react";

export interface IndustryIconOption {
  key: string;
  label: string;
  icon: LucideIcon;
}

export const INDUSTRY_ICON_OPTIONS: IndustryIconOption[] = [
  { key: "zap", label: "Power", icon: Zap },
  { key: "droplet", label: "Oil & Gas", icon: Droplet },
  { key: "cog", label: "Manufacturing", icon: Cog },
  { key: "building", label: "Infrastructure", icon: Building2 },
  { key: "shield", label: "Defense", icon: Shield },
  { key: "flask", label: "Pharma", icon: FlaskConical },
  { key: "factory", label: "Industrial", icon: Factory },
  { key: "hard-hat", label: "Mining / Safety", icon: HardHat },
  { key: "plane", label: "Aviation", icon: Plane },
  { key: "ship", label: "Maritime", icon: Ship },
  { key: "truck", label: "Logistics", icon: Truck },
  { key: "heart-pulse", label: "Healthcare", icon: HeartPulse },
  { key: "flame", label: "Energy / Fire", icon: Flame },
  { key: "cpu", label: "Tech / XR", icon: Cpu },
];

const ICON_BY_KEY: Record<string, LucideIcon> = Object.fromEntries(
  INDUSTRY_ICON_OPTIONS.map((opt) => [opt.key, opt.icon]),
);

const DEFAULT_KEY_BY_SLUG: Record<string, string> = {
  "power-and-utilities": "zap",
  "oil-and-gas": "droplet",
  manufacturing: "cog",
  "infrastructure-and-construction": "building",
  "government-and-defense": "shield",
  "pharma-and-chemicals": "flask",
};

export function getDefaultIndustryIconKey(slug: string): string {
  return DEFAULT_KEY_BY_SLUG[slug] ?? "building";
}

export function getIndustryIcon(iconKey?: string | null, slug?: string): LucideIcon {
  if (iconKey && ICON_BY_KEY[iconKey]) {
    return ICON_BY_KEY[iconKey];
  }
  if (slug && DEFAULT_KEY_BY_SLUG[slug]) {
    return ICON_BY_KEY[DEFAULT_KEY_BY_SLUG[slug]] ?? Building2;
  }
  return Building2;
}
