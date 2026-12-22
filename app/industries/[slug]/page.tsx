import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { getIndustriesList, getIndustryDetail } from "@backend/queries/content";

const MODULE_FALLBACK_IMAGES = [
  "/images/hse/drill-loto.png",
  "/images/hse/drill-confined.png",
  "/images/hse/drill-height.png",
  "/images/industries/card-power.png",
];

export async function generateStaticParams() {
  const list = await getIndustriesList();
  return list.map((i) => ({ slug: i.slug }));
}

export default function IndustryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#060a1b]" />}>
      <IndustryDetailContent params={params} />
    </Suspense>
  );
}

async function IndustryDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getIndustryDetail(slug);
  if (!data) notFound();

  const { industry, modules, caseStudies, steps, demoCard } = data;

  return (
    <div className="bg-[#060a1b]">
      {/* Full-Bleed Cinematic Sector Hero */}
      <section className="relative overflow-hidden border-b border-[#1e2949] bg-[#060a1f]">
        {industry.imageUrl && /\.(mp4|webm|mov)(\?|$)/i.test(industry.imageUrl) ? (
          <video
            src={industry.imageUrl}
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <Image
            src={industry.imageUrl || "/images/industries/card-power.png"}
            alt={industry.name}
            fill
            priority
            fetchPriority="high"
            sizes="100vw"
            className="object-cover object-center"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#060a1f]/95 via-[#060a1f]/80 to-[#060a1f]/35 lg:from-[#060a1f]/92 lg:via-[#060a1f]/65 lg:to-[#060a1f]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060a1b] via-transparent to-[#060a1f]/40" />

        <div className="relative z-10 mx-auto max-w-[1280px] px-4 pb-16 pt-28 sm:px-6 sm:pt-32 lg:px-14 lg:pb-24 lg:pt-36">
          <div className="max-w-2xl">
            <p className="text-xs text-[#cbd5e1]">
              <Link href="/" className="hover:text-white">Home</Link> /{" "}
              <span>Industries</span> /{" "}
              <span className="text-[#22d3ee]">{industry.name}</span>
            </p>
            <span className="mt-4 inline-block rounded-full border border-[#314170] bg-[#080d25]/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#22d3ee] backdrop-blur">
              {industry.heroBadge}
            </span>
            <h1 className="mt-3 text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
              {industry.heroTitle}
            </h1>
            <p className="mt-3 text-base font-medium text-[#22d3ee]">{industry.heroSubtitle}</p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#e2e8f0]">
              {industry.heroBody}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/contact-us"
                className="btn-primary group inline-flex items-center gap-1.5 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-wide text-white"
              >
                {industry.heroCtaLabel}{" "}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="relative overflow-hidden">
        <div className="relative z-10">
          {/* Sector KPIs */}
          <section className="border-y border-[#1e2949] bg-[#080d25]/40 py-8 sm:py-10">
        <div className="mx-auto grid max-w-[1280px] grid-cols-2 gap-x-4 gap-y-6 px-4 sm:gap-6 sm:px-6 lg:grid-cols-4 lg:px-14">
          {industry.kpisJson.map((k) => (
            <div key={k.label} className="border-l-2 border-[#314170] pl-3.5 sm:pl-5">
              <p className="text-2xl font-bold text-white sm:text-3xl">{k.value}</p>
              <p className="mt-1 text-xs font-semibold text-[#22d3ee]">{k.label}</p>
              {k.subtext && <p className="mt-1 text-[11px] leading-relaxed text-[#94a3b8] sm:text-xs">{k.subtext}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* Sector Training Portfolio — 4-Column Photo Cards */}
      <section className="py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-14">
          <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[#e11d9a]">
            SECTOR TRAINING PORTFOLIO
          </p>
          <h2 className="mt-2 text-2xl font-bold leading-tight text-white sm:text-3xl">
            Critical {industry.name} VR Modules
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {modules.map((m, idx) => (
              <div
                key={m.id}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#2b3656] bg-[#0f162e] transition hover:border-[#22d3ee]"
              >
                <div>
                  <div className="relative h-36 w-full overflow-hidden">
                    <Image
                      src={m.imageUrl || MODULE_FALLBACK_IMAGES[idx % MODULE_FALLBACK_IMAGES.length]}
                      alt={m.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0f162e] via-transparent to-[#060a1b]/30" />
                    <span className="absolute left-3 top-3 rounded-full border border-[#314170] bg-[#080d25]/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#22d3ee]">
                      {m.badgeTag}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="text-base font-bold text-white">{m.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#94a3b8]">{m.shortDesc}</p>
                  </div>
                </div>
                <div className="mx-4 flex items-center justify-between gap-2 border-t border-[#1e2949] py-3 text-[11px]">
                  <span className="font-medium text-[#22d3ee]">{m.durationMins} min</span>
                  <span className="rounded-full border border-[#314170]/80 bg-[#080d25] px-2.5 py-0.5 text-[10px] font-medium text-[#cbd5e1]">
                    {m.trainingMode}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Proven Sector Deployments (Case Studies) */}
      <section className="border-t border-[#1e2949] bg-[#080d25]/40 py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[#22d3ee]">
                {industry.name.toUpperCase()} CASE STUDIES
              </p>
              <h2 className="mt-2 text-2xl font-bold leading-tight text-white sm:text-3xl">
                Proven {industry.name} Deployments
              </h2>
            </div>
            <Link
              href="/case-studies"
              className="group inline-flex items-center gap-1 text-xs font-semibold text-[#22d3ee] transition-colors hover:text-white"
            >
              All Deployments{" "}
              <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {caseStudies.map((cs) => (
              <Link
                key={cs.id}
                href={`/case-studies/${cs.slug}`}
                className="group overflow-hidden rounded-2xl border border-[#2b3656] bg-[#0f162e] transition hover:border-[#22d3ee]"
              >
                <div className="relative h-52 w-full overflow-hidden">
                  <Image
                    src={cs.coverImageUrl || "/images/case-studies/cs-loto.png"}
                    alt={cs.heading}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0f162e] via-transparent to-transparent" />
                  <span className="absolute left-4 top-4 rounded-full border border-[#314170] bg-[#080d25]/90 px-2.5 py-1 text-[10px] font-semibold uppercase text-[#22d3ee]">
                    {cs.eyebrowBadge}
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-white group-hover:text-[#22d3ee]">
                    {cs.heading}
                  </h3>
                  <p className="mt-2 text-sm text-[#94a3b8]">{cs.summary}</p>
                  <p className="mt-4 text-xs font-semibold text-[#22d3ee]">{cs.cardTags}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Implementation & Compliance + Pilot Blueprint (Unified Container) */}
      <section className="py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-14">
          <div className="grid gap-8 rounded-2xl border border-[#2b3656] bg-[#0b1129] p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[#22d3ee]">
                IMPLEMENTATION &amp; COMPLIANCE
              </p>
              <h2 className="mt-2 text-2xl font-bold leading-tight text-white sm:text-3xl">
                How We Deploy for {industry.name}
              </h2>
              <div className="mt-6 space-y-4">
                {steps.map((s) => (
                  <div key={s.id}>
                    <p className="text-xs font-bold text-[#22d3ee]">
                      {s.stepNumber} {s.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#cbd5e1]">{s.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card flex flex-col justify-between rounded-2xl border-[#314170] p-6 sm:p-7 lg:col-span-5">
              <div>
                <span className="rounded-full border border-[#314170] bg-[#080d25] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#e11d9a]">
                  {demoCard.badgeText}
                </span>
                <h3 className="mt-4 text-xl font-bold text-white">{demoCard.cardTitle}</h3>
                <p className="mt-2 text-xs font-medium text-[#22d3ee]">{demoCard.highlightTags}</p>
                <ul className="mt-5 space-y-2.5 text-xs text-[#cbd5e1]">
                  {demoCard.bulletPoints.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#22d3ee]" /> {pt}
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/contact-us"
                className="btn-primary group mt-6 inline-flex w-fit items-center gap-1.5 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-wide text-white"
              >
                {demoCard.ctaLabel}{" "}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
        </div>
      </div>
    </div>
  );
}
