import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Bot, Factory, ShieldAlert } from "lucide-react";
import pageData from "./data.json";
import { getHsePageData, getPageConfig } from "@backend/queries/content";
import { ModulesCatalog } from "@frontend/components/hse/ModulesCatalog";
import { PreFooterCta } from "@frontend/components/layout/SharedSections";
import { TrustedByLeaders } from "@frontend/components/layout/TrustedByLeaders";
import { SmoothScrollLink } from "@frontend/components/ui/SmoothScrollLink";

const WHY_ICONS = {
  shield: ShieldAlert,
  bot: Bot,
  factory: Factory,
} as const;

const WHY_TONES = {
  cyan: "text-[#22d3ee] border-[#22d3ee]/30 bg-[#22d3ee]/10",
  magenta: "text-[#e11d9a] border-[#e11d9a]/30 bg-[#e11d9a]/10",
  sky: "text-[#38bdf8] border-[#38bdf8]/30 bg-[#38bdf8]/10",
} as const;

export default async function HseTrainingPage() {
  const {
    hero: defaultHero,
    overviewKpis: fallbackKpis,
    drillsSection,
    whySection,
    preFooterCta,
  } = pageData;
  const [{ leaders, modules }, { kpis: overviewKpis, hero: liveHero }] = await Promise.all([
    getHsePageData(),
    getPageConfig(
      "hse",
      fallbackKpis.map((k) => ({ value: k.value, label: k.label, subtext: k.sub })),
      {
        title: defaultHero.title,
        subtitle: defaultHero.subtitle,
        description: defaultHero.description,
        mediaType: "image",
        mediaUrl: defaultHero.viewport.image,
      },
    ),
  ]);
  const hero = {
    ...defaultHero,
    title: liveHero.title,
    subtitle: liveHero.subtitle,
    description: liveHero.description,
    mediaType: liveHero.mediaType,
    mediaUrl: liveHero.mediaUrl || defaultHero.viewport.image,
  };

  return (
    <div className="bg-[#060a1b]">
      {/* Full-Bleed Cinematic Hero */}
      <section className="relative overflow-hidden border-b border-[#1e2949] bg-[#060a1f]">
        {hero.mediaType === "video" && hero.mediaUrl ? (
          <video
            src={hero.mediaUrl}
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <Image
            src={hero.mediaUrl}
            alt={hero.viewport.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#060a1f]/95 via-[#060a1f]/80 to-[#060a1f]/35 lg:from-[#060a1f]/92 lg:via-[#060a1f]/65 lg:to-[#060a1f]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060a1b] via-transparent to-[#060a1f]/40" />

        <div className="relative z-10 mx-auto max-w-[1280px] px-6 pb-16 pt-28 sm:pt-32 lg:px-14 lg:pb-24 lg:pt-36">
          <div className="max-w-2xl">
            <p className="text-xs text-[#cbd5e1]">
              <Link href="/" className="hover:text-white">Home</Link> /{" "}
              <span className="text-[#22d3ee]">{hero.breadcrumb}</span>
            </p>
            <h1 className="mt-4 text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
              {hero.title}
            </h1>
            <p className="mt-3 text-base font-medium text-[#22d3ee]">{hero.subtitle}</p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#e2e8f0]">
              {hero.description}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={hero.primaryCta.href}
                className="btn-primary group inline-flex items-center gap-1.5 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-wide text-white"
              >
                {hero.primaryCta.label}{" "}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <SmoothScrollLink
                targetId="modules"
                durationMs={950}
                className="inline-flex items-center rounded-full border border-white/30 bg-[#090d26]/65 px-6 py-3 text-xs font-semibold uppercase tracking-wide text-white backdrop-blur transition hover:border-[#22d3ee]"
              >
                {hero.secondaryCta.label}
              </SmoothScrollLink>
            </div>
            <p className="mt-5 text-[11px] text-[#cbd5e1]">
              {hero.highlights.map((h) => `• ${h}`).join("   ")}
            </p>
          </div>
        </div>
      </section>

      <TrustedByLeaders companies={leaders} />

      <div className="relative overflow-hidden">
        <div className="relative z-10">
          {/* Overview KPIs */}
          <section className="border-b border-[#1e2949] py-8 sm:py-10">
            <div className="mx-auto grid max-w-[1280px] grid-cols-2 gap-x-4 gap-y-6 px-4 sm:gap-6 sm:px-6 lg:grid-cols-4 lg:px-14">
              {overviewKpis.map((k) => (
                <div key={k.label} className="border-l-2 border-[#314170] pl-3.5 sm:pl-5">
                  <p className="text-2xl font-bold text-white sm:text-3xl">{k.value}</p>
                  <p className="mt-1 text-xs font-semibold text-[#22d3ee]">{k.label}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#94a3b8] sm:text-xs">{k.subtext}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Unified High-Consequence Safety Modules Catalog (Single Scrollable Section) */}
          <section id="modules" className="scroll-mt-24 border-y border-[#1e2949] bg-[#080d25]/40 py-16">
            <div className="mx-auto max-w-[1280px] px-6 lg:px-14">
              <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[#e11d9a]">
                {drillsSection.eyebrow}
              </p>
              <h2 className="mt-2 text-2xl font-bold leading-tight text-white sm:text-3xl">
                {drillsSection.title}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#94a3b8]">{drillsSection.subtitle}</p>
              <div className="mt-8">
                <ModulesCatalog modules={modules} />
              </div>
            </div>
          </section>

          {/* Why Mystical HSE */}
          <section className="py-16">
            <div className="mx-auto max-w-[1280px] px-6 lg:px-14">
              <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[#22d3ee]">
                {whySection.eyebrow}
              </p>
              <h2 className="mt-2 text-2xl font-bold leading-tight text-white sm:text-3xl">{whySection.title}</h2>
              <p className="mt-2 max-w-2xl text-sm text-[#94a3b8]">{whySection.subtitle}</p>
              <div className="mt-8 grid gap-6 md:grid-cols-3">
                {whySection.cards.map((card) => {
                  const Icon = WHY_ICONS[card.icon as keyof typeof WHY_ICONS] ?? ShieldAlert;
                  const tone = WHY_TONES[card.tone as keyof typeof WHY_TONES] ?? WHY_TONES.cyan;
                  return (
                    <div key={card.title} className="glass-card rounded-2xl p-6">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${tone}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="mt-4 text-lg font-bold text-white">{card.title}</h3>
                      <p className="mt-2 text-sm text-[#94a3b8]">{card.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <PreFooterCta {...preFooterCta} />
        </div>
      </div>
    </div>
  );
}
