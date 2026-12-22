import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Cpu, Glasses, HardDrive, ShieldCheck } from "lucide-react";
import { getXrPageData } from "@backend/queries/xr";
import { PreFooterCta } from "@frontend/components/layout/SharedSections";
import { XrCapabilitiesGrid } from "@frontend/components/xr/XrCapabilitiesGrid";

export const metadata: Metadata = {
  title: "XR Technologies — VR, AR, Mixed Reality & AI Solutions | Mystical Productions",
  description:
    "Explore Mystical Productions' end-to-end XR capabilities: VR Development, AR Development, MR Development, AI Tools Development, 3D Educational Experiences, and Mobile & Web Development.",
};

const PILLAR_ICONS = [Cpu, Glasses, ShieldCheck, HardDrive];

export default async function XrTechnologyPage() {
  const data = await getXrPageData();

  return (
    <div className="bg-[#060a1b] text-white">
      {/* Full-bleed Hero */}
      <section className="relative overflow-hidden border-b border-[#1e2949]">
        <Image
          src={data.hero.imageUrl || "/images/xr/hero-xr-tech.jpg"}
          alt={data.hero.headline}
          fill
          priority
          className="object-cover object-center opacity-70"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(6,10,27,0.96) 0%, rgba(6,10,27,0.82) 55%, rgba(6,10,27,0.45) 100%)",
          }}
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#060a1b] to-transparent" />

        <div className="relative z-10 mx-auto max-w-[1280px] px-4 pb-16 pt-28 sm:px-6 sm:pb-20 sm:pt-36 lg:px-14">
          <p className="text-[11px] font-semibold uppercase tracking-[1.8px] text-[#22d3ee]">
            {data.hero.eyebrow}
          </p>
          <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-[1.1] tracking-[-0.02em] text-white sm:text-5xl lg:text-[54px]">
            {data.hero.headline}
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#cbd5e1] sm:text-base">
            {data.hero.description}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <Link
              href="/contact-us"
              className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#ff35bf] to-[#562aff] px-6 py-3 text-xs font-bold uppercase tracking-[0.8px] text-white shadow-[0_8px_24px_rgba(224,28,153,0.35)] transition hover:brightness-110"
            >
              Book a Tech Walkthrough{" "}
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <Link
              href="/case-studies"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#090d26]/70 px-6 py-3 text-xs font-semibold uppercase tracking-[0.8px] text-white backdrop-blur transition hover:border-[#22d3ee] hover:text-[#22d3ee]"
            >
              View Deployments
            </Link>
          </div>
        </div>
      </section>

      {/* Core XR Capabilities Grid — Clickable Cards */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-14">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[#22d3ee]">
              {data.capabilitiesHeader.eyebrow}
            </p>
            <h2 className="mt-1.5 text-2xl font-bold leading-tight text-white sm:text-4xl">
              {data.capabilitiesHeader.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#94a3b8]">
              {data.capabilitiesHeader.subtitle}
            </p>
          </div>

          <XrCapabilitiesGrid items={data.capabilities} />
        </div>
      </section>

      {/* Enterprise Technology Stack Strip */}
      <section className="border-y border-[#1e2949] bg-[#080d25]/60 py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-14">
          <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[#22d3ee]">
            {data.ecosystemHeader.eyebrow}
          </p>
          <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            {data.ecosystemHeader.title}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.pillars.map((item, idx) => {
              const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#1e2949] bg-[#0b1129] p-5"
                >
                  <Icon className="h-5 w-5 text-[#22d3ee]" />
                  <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-[#94a3b8]">
                    {item.label}
                  </p>
                  <p className="mt-1.5 text-sm font-semibold text-white">{item.value}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <PreFooterCta
        eyebrow="START YOUR XR JOURNEY"
        title="Need a Custom AR, VR, or 3D Solution?"
        subtitle="Talk to our XR engineering team to scope hardware, deployment architecture, and pilot timelines for your organization."
        primaryLabel="Book a Demo"
        primaryHref="/contact-us"
        secondaryLabel="Explore VR Safety Training"
        secondaryHref="/hse-training"
      />
    </div>
  );
}
