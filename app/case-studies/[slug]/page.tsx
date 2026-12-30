import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  getCaseStudiesList,
  getCaseStudyDetail,
  normalizeTechStack,
} from "@backend/queries/content";

const HIGHLIGHT_IMAGES = [
  "/images/case-studies/cs-loto.png",
  "/images/industries/card-power.png",
  "/images/hse/video-preview.png",
  "/images/hse/hero-viewport.png",
];

export async function generateStaticParams() {
  const list = await getCaseStudiesList();
  return list.map((s) => ({ slug: s.slug }));
}

export default function CaseStudyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#060a1b]" />}>
      <CaseStudyDetailContent params={params} />
    </Suspense>
  );
}

async function CaseStudyDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getCaseStudyDetail(slug);
  if (!data) notFound();

  const { study, highlights } = data;

  return (
    <div className="bg-[#060a1b]">
      {/* Full-Bleed Cinematic Case Study Hero */}
      <section className="relative overflow-hidden border-b border-[#1e2949] bg-[#060a1f]">
        {study.heroVideoUrl ? (
          <video
            src={study.heroVideoUrl}
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <Image
            src={study.coverImageUrl || "/images/case-studies/cs-loto.png"}
            alt={study.heading}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#060a1f]/95 via-[#060a1f]/82 to-[#060a1f]/35 lg:from-[#060a1f]/94 lg:via-[#060a1f]/70 lg:to-[#060a1f]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060a1b] via-transparent to-[#060a1f]/40" />

        <div className="relative z-10 mx-auto max-w-[1280px] px-4 pb-14 pt-28 sm:px-6 sm:pt-32 lg:px-14 lg:pb-20 lg:pt-36">
          <div className="max-w-2xl">
            <p className="text-xs text-[#cbd5e1]">
              <Link href="/" className="hover:text-white">Home</Link> /{" "}
              <Link href="/case-studies" className="hover:text-white">Case Studies</Link> /{" "}
              <span className="text-[#22d3ee]">{study.clientName}</span>
            </p>
            <span className="mt-4 inline-block rounded-full border border-[#314170] bg-[#080d25]/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#22d3ee] backdrop-blur">
              {study.eyebrowBadge}
            </span>
            <h1 className="mt-3 text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
              {study.heading}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#e2e8f0]">{study.summary}</p>

            {/* Inline Metadata Strip */}
            <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-[#314170]/70 bg-[#080d25]/80 p-4 backdrop-blur sm:grid-cols-4">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-wider text-[#22d3ee]">
                  Industry
                </p>
                <p className="mt-1 text-xs font-semibold text-white">{study.industryName}</p>
              </div>
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-wider text-[#22d3ee]">
                  Platform
                </p>
                <p className="mt-1 text-xs font-semibold text-white">{study.metaPlatform}</p>
              </div>
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-wider text-[#22d3ee]">
                  Timeline
                </p>
                <p className="mt-1 text-xs font-semibold text-white">{study.metaTimeline}</p>
              </div>
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-wider text-[#22d3ee]">
                  Region
                </p>
                <p className="mt-1 text-xs font-semibold text-white">{study.metaRegion}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/contact-us"
                className="btn-primary group inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-white"
              >
                {study.ctaButtonLabel}{" "}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <Link
                href="/case-studies"
                className="group inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-[#090d26]/65 px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-white backdrop-blur transition hover:border-[#22d3ee]"
              >
                <span className="inline-block transition-transform duration-200 group-hover:-translate-x-1">
                  ←
                </span>{" "}
                View More Case Studies
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Architecture Container */}
      <div className="mx-auto max-w-[1280px] space-y-6 px-4 py-10 sm:px-6 lg:px-14 lg:py-12">

        {/* Body with LetterGlitch Background */}
        <div className="relative -mx-4 overflow-hidden px-4 py-6 sm:-mx-6 sm:px-6 lg:-mx-14 lg:px-14">
          <div className="relative z-10 space-y-6">
        {/* Project Overview Card */}
        <section className="glass-card grid gap-6 rounded-2xl p-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <h2 className="text-lg font-bold text-[#22d3ee]">Project Overview</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#cbd5e1]">{study.overviewBody}</p>
          </div>
          <div className="grid grid-cols-2 gap-4 rounded-xl border border-[#1e2949] bg-[#080d25] p-4 lg:col-span-5">
            <div>
              <p className="text-[10px] text-[#94a3b8]">The Client</p>
              <p className="mt-0.5 text-xs font-semibold text-white">{study.clientName}</p>
            </div>
            <div>
              <p className="text-[10px] text-[#94a3b8]">Target Workforce</p>
              <p className="mt-0.5 text-xs font-semibold text-white">{study.targetWorkforce}</p>
            </div>
            <div>
              <p className="text-[10px] text-[#94a3b8]">Project Type</p>
              <p className="mt-0.5 text-xs font-semibold text-white">{study.projectType}</p>
            </div>
            <div>
              <p className="text-[10px] text-[#94a3b8]">Year</p>
              <p className="mt-0.5 text-xs font-semibold text-white">{study.projectYear}</p>
            </div>
          </div>
        </section>

        {/* The Challenge vs Our Solution */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-6 sm:p-7">
            <h3 className="text-[13px] font-bold uppercase tracking-[1px] text-[#ec4899]">
              THE CHALLENGE
            </h3>
            <ul className="mt-5 space-y-3.5 text-[13px] leading-relaxed text-[#cbd5e1]">
              {study.challengesJson.map((c) => (
                <li key={c} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#f43f5e]/50 bg-[#f43f5e]/20 text-[11px] font-bold text-[#f43f5e]">
                    !
                  </span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-6 sm:p-7">
            <h3 className="text-[13px] font-bold uppercase tracking-[1px] text-[#22d3ee]">
              OUR SOLUTION
            </h3>
            <ul className="mt-5 space-y-3.5 text-[13px] leading-relaxed text-[#cbd5e1]">
              {study.solutionsJson.map((s) => (
                <li key={s} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#22c55e]/50 bg-[#22c55e]/20 text-[11px] font-bold text-[#22c55e]">
                    ✓
                  </span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Project Highlights — 4-Column Photo Cards */}
        <section className="glass-card rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white">Project Highlights</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {highlights.map((h, idx) => (
              <div
                key={h.id}
                className="group relative flex h-44 flex-col justify-end overflow-hidden rounded-xl border border-[#1e2949] bg-[#080d25] transition hover:border-[#22d3ee]/70"
              >
                <Image
                  src={h.imageUrl || HIGHLIGHT_IMAGES[idx % HIGHLIGHT_IMAGES.length]}
                  alt={h.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060a1b]/95 via-[#060a1b]/45 to-transparent" />
                <div className="relative z-10 p-4">
                  <h3 className="text-sm font-bold leading-snug text-white drop-shadow-sm">
                    {h.title}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom 2-Column Row: Technologies Used + Ready to Deploy CTA */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-base font-bold text-[#22d3ee]">Technologies Used</h3>
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-2">
              {normalizeTechStack(study.techStackJson).map((t) => (
                <div
                  key={t.name}
                  className="flex items-center gap-3 rounded-xl border border-[#1e2949] bg-[#080d25] px-3 py-2.5"
                >
                  {t.imageUrl ? (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white/95 p-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={t.imageUrl}
                        alt={t.name}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  ) : (
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#16234d] text-[10px] font-bold text-[#22d3ee]">
                      {t.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                  <span className="truncate text-xs font-medium text-white">{t.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card flex flex-col justify-center rounded-2xl border-[#314170] p-6 sm:p-8">
            <span className="w-fit rounded-full border border-[#314170] bg-[#080d25] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#22d3ee]">
              READY TO DEPLOY
            </span>
            <h3 className="mt-4 text-2xl font-bold leading-snug text-white">{study.ctaTitle}</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#94a3b8]">{study.ctaSubtitle}</p>
            <Link
              href="/contact-us"
              className="btn-primary group mt-6 inline-flex w-fit items-center gap-1.5 rounded-full px-6 py-3 text-xs font-semibold text-white"
            >
              Get Free Consultation{" "}
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </section>
          </div>
        </div>
      </div>
    </div>
  );
}
