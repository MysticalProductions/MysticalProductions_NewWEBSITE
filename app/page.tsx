import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Cpu,
  Glasses,
  Layers,
  Shield,
} from "lucide-react";
import pageData from "./home.data.json";
import { getHomePageData } from "@backend/queries/content";
import { PreFooterCta } from "@frontend/components/layout/SharedSections";
import { TrustedByLeaders } from "@frontend/components/layout/TrustedByLeaders";
import { Marquee } from "@frontend/components/ui/marquee";
import { SmoothScrollLink } from "@frontend/components/ui/SmoothScrollLink";
import {
  ExpandingCaseStudies,
  FaqAccordion,
  TestimonialsMarquee,
} from "@frontend/components/home/HomeSections";

const CAPABILITY_ICONS = {
  cpu: Cpu,
  glasses: Glasses,
  shield: Shield,
} as const;

export default async function HomePage() {
  const { leaders, solutions, industries, caseStudies, testimonials, faqs, blogs, blogViewAllUrl } =
    await getHomePageData();
  const { hero, sections, preFooterCta } = pageData;
  const viewAllBlogsHref = blogViewAllUrl || sections.blogs.ctaHref;
  const isExternalBlogsHref =
    viewAllBlogsHref.startsWith("http://") || viewAllBlogsHref.startsWith("https://");
  const industryIcons: Record<string, string> = sections.industries.icons;

  return (
    <div className="bg-[#060a1b]">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#1e2949] bg-[#060a1f]">
        <Image
          src={hero.bgImage}
          alt={hero.bgAlt}
          fill
          priority
          unoptimized
          sizes="100vw"
          className="scale-105 -translate-x-4 object-cover object-[65%_center] sm:-translate-x-8"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#060a1f]/95 via-[#060a1f]/75 to-[#060a1f]/45 lg:from-[#060a1f]/90 lg:via-[#060a1f]/45 lg:to-transparent" />
        <div className="relative mx-auto max-w-[1280px] px-4 pb-10 pt-24 sm:px-6 sm:pt-28 lg:px-14 lg:pt-[112px]">
          <div className="max-w-lg">
            <p className="text-[11px] font-medium uppercase tracking-[1.47px] text-[#f8cdf5] sm:text-[12px]">
              {hero.eyebrow}
            </p>
            <h1 className="mt-3 text-4xl font-semibold leading-[0.98] tracking-[-1.8px] text-white sm:mt-4 sm:text-5xl sm:tracking-[-2.2px] lg:text-[65px] lg:tracking-[-2.5px]">
              {hero.headlineLine1}
              <br />
              {hero.headlineLine2}
              <br />
              <span className="bg-gradient-to-r from-[#ff2ecf] to-[#8439ff] bg-clip-text text-5xl font-bold italic leading-[1.1] tracking-[-2px] text-transparent sm:text-6xl lg:text-[80px] lg:tracking-[-3px]">
                {hero.headlineHighlight}
              </span>
            </h1>
            <p className="mt-4 max-w-md text-[14.5px] leading-[22px] text-[#f0edf9] sm:mt-5 sm:text-[16px] sm:leading-[23px]">
              {hero.description}
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:flex-wrap sm:gap-4">
              <SmoothScrollLink
                targetId="our-solutions"
                durationMs={950}
                className="group inline-flex h-[49px] w-full items-center justify-center gap-3 rounded-full border border-[#ffc0f1]/90 bg-gradient-to-r from-[#ff35bf] to-[#562aff] px-7 text-[14.5px] font-semibold text-white shadow-[0_8px_24px_rgba(224,28,153,0.4)] transition hover:brightness-110 sm:w-auto"
              >
                {hero.primaryCta.label}{" "}
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </SmoothScrollLink>
              <Link
                href={hero.secondaryCta.href}
                className="inline-flex h-[49px] w-full items-center justify-center rounded-full border border-white/90 bg-[#090d26]/60 px-7 text-[14.5px] font-medium text-white backdrop-blur transition hover:border-[#22d3ee] sm:w-auto"
              >
                {hero.secondaryCta.label}
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-4 text-white sm:mt-12 sm:gap-6">
              {hero.stats.map((stat, idx) => (
                <div key={stat.label} className="flex items-center gap-4 sm:gap-6">
                  {idx > 0 && <div className="hidden h-9 w-px bg-[#b6afd7]/60 sm:block" />}
                  <div className="flex items-center gap-3">
                    {stat.icon === "layers" && <Layers className="h-6 w-6 text-[#22d3ee]" />}
                    {stat.icon === "building" && <Building2 className="h-6 w-6 text-[#e11d9a]" />}
                    {stat.icon === "check" && <CheckCircle2 className="h-6 w-6 text-[#7c3aed]" />}
                    <div>
                      <p className="text-[18px] font-semibold leading-none">{stat.value}</p>
                      <p className="mt-0.5 text-[11px] text-[#cbd5e1]">{stat.label}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-14 hidden gap-4 rounded-2xl border border-[#8264ca]/40 bg-[#090f2b]/85 p-5 backdrop-blur-md md:grid md:grid-cols-3">
            {hero.capabilities.map((cap) => {
              const Icon = CAPABILITY_ICONS[cap.icon as keyof typeof CAPABILITY_ICONS] ?? Shield;
              const capHref =
                cap.title.toLowerCase().includes("safety") ? "/hse-training" : "/xr-technology";
              return (
                <Link
                  key={cap.title}
                  href={capHref}
                  className="group flex items-center gap-3.5 rounded-xl p-1.5 transition hover:bg-white/[0.04]"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#7c3aed]/60 bg-[#141c42] transition group-hover:border-[#22d3ee]">
                    <Icon className="h-5 w-5 text-[#22d3ee]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white transition group-hover:text-[#22d3ee]">
                      {cap.title}
                    </p>
                    <p className="text-xs text-[#94a3b8]">{cap.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <TrustedByLeaders companies={leaders} />

      <div className="relative overflow-hidden">
        <div className="relative z-10">
          {/* Our Solutions */}
          <section id="our-solutions" className="scroll-mt-24 py-10 sm:py-14 lg:py-16">
            <div className="mx-auto max-w-[1280px] px-6 lg:px-14">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[#f25cdb]">
                  {sections.solutions.eyebrow}
                </p>
                <h2 className="mt-2 text-2xl font-bold leading-tight text-white sm:text-3xl">
                  {sections.solutions.title}
                </h2>
              </div>
              <div className="mt-8 grid gap-6 md:grid-cols-3">
                {solutions.map((s) => (
                  <Link
                    key={s.id}
                    href={s.ctaLink === "/products" ? "/xr-technology" : s.ctaLink}
                    className="group overflow-hidden rounded-2xl border border-[#2b3656] bg-[#0f162e] transition hover:border-[#22d3ee]"
                  >
                    <div className="relative h-48 w-full overflow-hidden">
                      <Image
                        src={s.imageUrl || "/images/home/sol-hse.png"}
                        alt={s.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0f162e] via-transparent to-transparent" />
                    </div>
                    <div className="flex items-start justify-between gap-3 p-5">
                      <div>
                        <h3 className="text-lg font-bold text-white group-hover:text-[#22d3ee]">
                          {s.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#94a3b8]">{s.description}</p>
                      </div>
                      <ArrowRight className="mt-1.5 h-5 w-5 shrink-0 text-[#22d3ee] transition-transform duration-200 group-hover:translate-x-1" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* Industries We Serve */}
          <section className="py-6 sm:py-8 lg:py-10">
            <div className="mx-auto flex max-w-[1280px] flex-col items-start gap-3 px-6 lg:flex-row lg:gap-6 lg:px-10">
              <div className="shrink-0 lg:w-[245px] lg:pt-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[#f25cdb]">
                  {sections.industries.eyebrow}
                </p>
                <h2 className="mt-2 text-2xl font-bold leading-tight text-white sm:text-3xl">
                  {sections.industries.titleLines.map((line, i) => (
                    <span key={line}>
                      {i > 0 && (
                        <>
                          <span className="lg:hidden"> </span>
                          <br className="hidden lg:inline" />
                        </>
                      )}
                      {line}
                    </span>
                  ))}
                </h2>
              </div>

              {/* Mobile single-direction Marquee */}
              <div className="relative -mx-6 w-[calc(100%+3rem)] overflow-hidden lg:hidden">
                <Marquee pauseOnHover className="py-2 [--duration:26s] [--gap:0px]">
                  {industries.map((ind) => {
                    const iconSrc = industryIcons[ind.slug] || "/images/industries/icon-power.svg";
                    return (
                      <Link
                        key={ind.id}
                        href={`/industries/${ind.slug}`}
                        className="group relative -mr-[36px] h-[220px] w-[225px] shrink-0 transition-transform duration-300 hover:-translate-y-1.5"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={ind.slantedImageUrl || "/images/industries/power.png"}
                          alt={ind.name}
                          className="pointer-events-none absolute inset-0 h-full w-full object-contain"
                        />
                        <div className="absolute left-[22px] top-[138px] flex w-[149px] flex-col items-center gap-1.5 text-center">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={iconSrc} alt="" className="h-[22px] w-[22px] object-contain" />
                          <p className="text-[13.8px] font-bold leading-[15.5px] text-[#f7f6ff] group-hover:text-[#22d3ee]">
                            {ind.name}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </Marquee>
                <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#060a1b] to-transparent" />
                <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#060a1b] to-transparent" />
              </div>

              {/* Desktop 5-card slanted strip */}
              <div className="hidden w-full flex-1 lg:flex">
                {industries.map((ind, idx) => {
                  const iconSrc = industryIcons[ind.slug] || "/images/industries/icon-power.svg";
                  return (
                    <Link
                      key={ind.id}
                      href={`/industries/${ind.slug}`}
                      className={`group relative h-[220px] w-[225px] shrink-0 transition-transform duration-300 hover:-translate-y-1.5 ${idx < industries.length - 1 ? "-mr-[49px]" : ""
                        }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={ind.slantedImageUrl || "/images/industries/power.png"}
                        alt={ind.name}
                        className="pointer-events-none absolute inset-0 h-full w-full object-contain"
                      />
                      <div className="absolute left-[22px] top-[138px] flex w-[149px] flex-col items-center gap-1.5 text-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={iconSrc} alt="" className="h-[22px] w-[22px] object-contain" />
                        <p className="text-[13.8px] font-bold leading-[15.5px] text-[#f7f6ff] group-hover:text-[#22d3ee]">
                          {ind.name}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Case Studies — Hover-to-Expand */}
          <section className="py-10 sm:py-14 lg:py-16">
            <div className="mx-auto max-w-[1280px] px-6 lg:px-14">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[#f25cdb]">
                    {sections.caseStudies.eyebrow}
                  </p>
                  <h2 className="mt-2 text-2xl font-bold leading-tight text-white sm:text-3xl">{sections.caseStudies.title}</h2>
                </div>
                <Link
                  href={sections.caseStudies.helperHref}
                  className="text-xs font-medium text-[#94a3b8] hover:text-[#58dcff]"
                >
                  {sections.caseStudies.helperLabel}
                </Link>
              </div>
              <ExpandingCaseStudies studies={caseStudies} />
            </div>
          </section>

          {/* Testimonials — MagicUI Marquee */}
          <section className="border-y border-[#1e2949] bg-[#080d25]/50 py-10 sm:py-14 lg:py-16">
            <div className="mx-auto max-w-[1280px] px-6 lg:px-14">
              <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[#f25cdb]">
                {sections.testimonials.eyebrow}
              </p>
              <h2 className="mt-2 text-2xl font-bold leading-tight text-white sm:text-3xl">{sections.testimonials.title}</h2>
            </div>
            <div className="mt-8">
              <TestimonialsMarquee items={testimonials} />
            </div>
          </section>

          {/* FAQs */}
          <section className="py-10 sm:py-14 lg:py-16">
            <div className="mx-auto max-w-[1280px] px-6 lg:px-14">
              <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[#f25cdb]">
                {sections.faqs.eyebrow}
              </p>
              <h2 className="mt-2 text-2xl font-bold leading-tight text-white sm:text-3xl">{sections.faqs.title}</h2>
              <div className="mt-8">
                <FaqAccordion items={faqs} />
              </div>
            </div>
          </section>

          {/* Insights & Resources */}
          <section className="border-t border-[#1e2949] bg-[#0b1028]/65 py-10 sm:py-14">
            <div className="mx-auto max-w-[1280px] px-6 lg:px-14">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-[#f25cdb]">
                    {sections.blogs.eyebrow}
                  </p>
                  <h2 className="mt-2 text-2xl font-bold leading-tight text-white sm:text-3xl">{sections.blogs.title}</h2>
                </div>
                {isExternalBlogsHref ? (
                  <a
                    href={viewAllBlogsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1 text-xs font-semibold text-[#58dcff] transition-colors hover:text-white"
                  >
                    {sections.blogs.ctaLabel.replace(/\s*→$/, "")}{" "}
                    <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                      →
                    </span>
                  </a>
                ) : (
                  <Link
                    href={viewAllBlogsHref}
                    className="group inline-flex items-center gap-1 text-xs font-semibold text-[#58dcff] transition-colors hover:text-white"
                  >
                    {sections.blogs.ctaLabel.replace(/\s*→$/, "")}{" "}
                    <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                      →
                    </span>
                  </Link>
                )}
              </div>
              <div className="mt-7 grid gap-5 md:grid-cols-3">
                {blogs.map((b) => (
                  <Link
                    key={b.id}
                    href={b.redirectUrl}
                    className="group relative flex min-h-[240px] flex-col justify-between overflow-hidden rounded-[13px] border border-[#2b3656] p-6 transition hover:border-[#58dcff]"
                  >
                    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
                      {b.cropClass ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={b.imageUrl || "/images/home/figma-sheet.png"}
                          alt=""
                          className={`absolute max-w-none ${b.cropClass}`}
                        />
                      ) : (
                        <Image
                          src={b.imageUrl || "/images/home/sol-hse.png"}
                          alt=""
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-b from-[#06091a]/55 via-[#06091a]/75 to-[#06091a]/95" />
                    </div>
                    <div className="relative space-y-3">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#bfa5f6]">
                        {b.industry}
                      </p>
                      <h3 className="text-[19px] font-semibold leading-snug text-[#f7f6ff]">
                        {b.title}
                      </h3>
                      {b.summary && (
                        <p className="text-[13px] leading-relaxed text-[#b8c1d8]">{b.summary}</p>
                      )}
                    </div>
                    <span className="relative mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#58dcff]">
                      Read insight{" "}
                      <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                        ↗
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          <PreFooterCta {...preFooterCta} />
        </div>
      </div>
    </div>
  );
}
