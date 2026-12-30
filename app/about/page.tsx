import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Cog,
  Diamond,
  Glasses,
  Heart,
  Layers,
  Rocket,
  Target,
  User,
  Users,
  Zap,
} from "lucide-react";
import { getAboutPageData } from "@backend/queries/about";
import { ContactEnquirySection } from "@frontend/components/sections/ContactEnquirySection";

export const metadata: Metadata = {
  title: "About Mystical Productions — Turning Ideas Into Real-World Impact",
  description:
    "Mystical Productions is an immersive technology solutions company delivering AR, VR, XR, AI and 3D experiences since 2020.",
};

const STAT_ICONS = [
  { icon: Rocket, color: "text-[#e11d9a]" },
  { icon: Layers, color: "text-[#a855f7]" },
  { icon: Users, color: "text-[#a855f7]" },
  { icon: Award, color: "text-[#e11d9a]" },
];

const WHY_STYLES = [
  { icon: Glasses, border: "border-[#22d3ee]/40 hover:border-[#22d3ee]", iconColor: "text-[#22d3ee]" },
  { icon: Cog, border: "border-[#a855f7]/40 hover:border-[#a855f7]", iconColor: "text-[#e11d9a]" },
  { icon: Users, border: "border-[#22d3ee]/40 hover:border-[#22d3ee]", iconColor: "text-[#22d3ee]" },
  { icon: Zap, border: "border-[#a855f7]/40 hover:border-[#a855f7]", iconColor: "text-[#22d3ee]" },
];

export default async function AboutPage() {
  const data = await getAboutPageData();

  return (
    <div className="bg-[#060a1b] text-white">
      {/* 1. Full-Bleed Hero */}
      <section className="relative overflow-hidden">
        <Image
          src={data.story.heroImageUrl || "/images/about/hero-about-team.jpg"}
          alt={data.story.headline}
          fill
          priority
          className="object-cover object-right opacity-85"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(6,10,27,0.96) 0%, rgba(6,10,27,0.78) 50%, rgba(6,10,27,0.25) 100%)",
          }}
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#060a1b] to-transparent" />

        <div className="relative z-10 mx-auto max-w-[1280px] px-4 pb-12 pt-28 sm:px-6 sm:pb-14 sm:pt-36 lg:px-14">
          <p className="text-[11px] font-semibold uppercase tracking-[1.8px] text-[#22d3ee]">
            {data.story.eyebrow}
          </p>
          <h1 className="mt-3 max-w-2xl text-3xl font-bold leading-[1.1] tracking-[-0.02em] text-white sm:text-5xl lg:text-[52px]">
            {data.story.headline}
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#cbd5e1] sm:text-base">
            {data.story.description}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <Link
              href="/case-studies"
              className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#ff35bf] to-[#562aff] px-6 py-2.5 text-xs font-bold text-white shadow-[0_8px_24px_rgba(224,28,153,0.35)] transition hover:brightness-110"
            >
              Our Work
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <Link
              href="/contact-us"
              data-direct-nav="true"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#090d26]/70 px-6 py-2.5 text-xs font-semibold text-white backdrop-blur transition hover:border-[#22d3ee] hover:text-[#22d3ee]"
            >
              Get in Touch
            </Link>
          </div>
        </div>
      </section>

      {/* 4-Stat Glass Bar */}
      <section className="relative z-20 -mt-2 pb-12">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-14">
          <div className="grid grid-cols-2 gap-4 rounded-2xl border border-[#7c3aed]/35 bg-[#0b1129]/90 px-5 py-5 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-md lg:grid-cols-4 lg:divide-x lg:divide-white/10">
            {data.stats.slice(0, 4).map((stat, idx) => {
              const style = STAT_ICONS[idx % STAT_ICONS.length];
              const Icon = style.icon;
              return (
                <div
                  key={stat.id}
                  className="flex items-center gap-3.5 lg:justify-center lg:px-4"
                >
                  <Icon className={`h-7 w-7 shrink-0 ${style.color}`} />
                  <div>
                    <p className="text-base font-bold leading-tight text-white sm:text-lg">
                      {stat.value}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#94a3b8]">{stat.label}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. OUR JOURNEY — 2-Column Split */}
      <section className="border-b border-[#1e2949] py-12 sm:py-16">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-14">
          {/* Left Visual */}
          <div className="lg:col-span-6">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#22d3ee]/40 bg-[#0b1129] shadow-[0_16px_44px_rgba(0,0,0,0.5)]">
              <Image
                src={data.journey.imageUrl || "/images/xr/cap-vr.jpg"}
                alt={data.journey.headline}
                fill
                className="object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060a1b]/50 via-transparent to-transparent" />
            </div>
          </div>

          {/* Right Vision / Mission / Values */}
          <div className="lg:col-span-6">
            <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[#e11d9a]">
              {data.journey.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-bold leading-tight text-white sm:text-4xl">
              {data.journey.headline}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#cbd5e1]">
              {data.journey.description}
            </p>

            <div className="mt-6 space-y-4">
              {[
                { icon: Target, title: "Our Vision", text: data.journey.vision, color: "text-[#22d3ee]" },
                { icon: Diamond, title: "Our Mission", text: data.journey.mission, color: "text-[#38bdf8]" },
                { icon: Heart, title: "Our Values", text: data.journey.values, color: "text-[#e11d9a]" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="grid grid-cols-1 gap-2 border-t border-white/10 pt-4 sm:grid-cols-12 sm:items-center"
                  >
                    <div className="flex items-center gap-2.5 sm:col-span-4">
                      <Icon className={`h-5 w-5 shrink-0 ${item.color}`} />
                      <span className="text-sm font-bold text-white">{item.title}</span>
                    </div>
                    <p className="text-xs leading-relaxed text-[#94a3b8] sm:col-span-8">
                      {item.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 3. WHY WORK WITH US — 4-Card Row */}
      <section className="border-b border-[#1e2949] py-14 sm:py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-14">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[#22d3ee]">
              {data.whyUs.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-bold leading-tight text-white sm:text-3xl">
              {data.whyUs.headline}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#94a3b8]">
              {data.whyUs.description}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {data.whyUs.cards.map((card, idx) => {
              const style = WHY_STYLES[idx % WHY_STYLES.length];
              const Icon = style.icon;
              return (
                <div
                  key={card.id}
                  className={`rounded-2xl border bg-[#0b1129] p-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_16px_36px_rgba(34,211,238,0.14)] ${style.border}`}
                >
                  <Icon className={`h-6 w-6 ${style.iconColor}`} />
                  <h3 className="mt-3.5 text-base font-bold text-white">{card.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#94a3b8]">{card.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      {/* 4. OUR MENTORS (Left Intro + Right Cards) */}
      <section
        id="mentors"
        className="scroll-mt-24 border-b border-[#1e2949] bg-[#080d25]/50 py-14 sm:py-16"
      >
        <div className="mx-auto grid max-w-[1280px] gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-14">
          <div className="lg:col-span-4">
            <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[#22d3ee]">
              {data.mentors.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-bold leading-tight text-white sm:text-3xl">
              {data.mentors.headline}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#94a3b8]">
              {data.mentors.description}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-5 lg:col-span-8 lg:justify-start">
            {data.mentors.items.map((mentor) => {
              const cardInner = (
                <>
                  <div className="relative flex h-52 w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#3b2777]/65 via-[#1c1a4e]/85 to-[#0b1129]">
                    {mentor.imageUrl ? (
                      <Image
                        src={mentor.imageUrl}
                        alt={mentor.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 290px"
                        className="object-cover object-top transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#e11d9a]/40 bg-[#e11d9a]/10 text-[#e11d9a]">
                        <User className="h-9 w-9" />
                      </div>
                    )}
                    {mentor.linkedinUrl && (
                      <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-0.5 rounded-full border border-[#22d3ee]/40 bg-[#060a1b]/80 px-2 py-0.5 text-[10px] font-medium text-[#22d3ee] backdrop-blur">
                        in <ArrowUpRight className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                  <div className="px-5 pb-5 pt-3 text-center">
                    <h3 className="text-base font-bold text-white">{mentor.name}</h3>
                    <p className="mt-0.5 text-[11px] font-semibold text-[#e11d9a]">
                      {mentor.role}
                    </p>
                    {mentor.description && (
                      <p className="mt-2 text-[11px] leading-relaxed text-[#94a3b8]">
                        {mentor.description}
                      </p>
                    )}
                  </div>
                </>
              );

              return mentor.linkedinUrl ? (
                <a
                  key={mentor.id}
                  href={mentor.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block w-full overflow-hidden rounded-2xl border border-[#7c3aed]/40 bg-[#0b1129] transition-all duration-300 hover:-translate-y-2 hover:border-[#22d3ee] hover:shadow-[0_18px_40px_rgba(34,211,238,0.18)] sm:w-[290px]"
                >
                  {cardInner}
                </a>
              ) : (
                <div
                  key={mentor.id}
                  className="group w-full overflow-hidden rounded-2xl border border-[#7c3aed]/40 bg-[#0b1129] transition-all duration-300 hover:-translate-y-2 hover:border-[#22d3ee]/70 hover:shadow-[0_18px_40px_rgba(34,211,238,0.14)] sm:w-[290px]"
                >
                  {cardInner}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. OUR TEAM (3 Founders — Left Intro + Right Cards) */}
      <section className="border-b border-[#1e2949] py-14 sm:py-16">
        <div className="mx-auto grid max-w-[1280px] gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-14">
          <div className="lg:col-span-4">
            <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[#e11d9a]">
              {data.leadership.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-bold leading-tight text-white sm:text-3xl">
              {data.leadership.headline}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#94a3b8]">
              {data.leadership.description}
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-3 lg:col-span-8">
            {data.leadership.founders.slice(0, 3).map((founder) => {
              const cardInner = (
                <>
                  <div className="relative flex h-52 w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#3b2777]/65 via-[#1c1a4e]/85 to-[#0b1129]">
                    {founder.imageUrl ? (
                      <Image
                        src={founder.imageUrl}
                        alt={founder.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 260px"
                        className="object-cover object-top transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#22d3ee]/40 bg-[#22d3ee]/10 text-[#22d3ee]">
                        <User className="h-9 w-9" />
                      </div>
                    )}
                    {founder.linkedinUrl && (
                      <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-0.5 rounded-full border border-[#22d3ee]/40 bg-[#060a1b]/80 px-2 py-0.5 text-[10px] font-medium text-[#22d3ee] backdrop-blur">
                        in <ArrowUpRight className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                  <div className="px-4 pb-5 pt-3 text-center">
                    <h3 className="text-base font-bold text-white">{founder.name}</h3>
                    <p className="mt-0.5 text-[11px] font-semibold text-[#22d3ee]">
                      {founder.role}
                    </p>
                    {founder.description && (
                      <p className="mt-2 text-[11px] leading-relaxed text-[#94a3b8]">
                        {founder.description}
                      </p>
                    )}
                  </div>
                </>
              );

              return founder.linkedinUrl ? (
                <a
                  key={founder.id}
                  href={founder.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block overflow-hidden rounded-2xl border border-[#7c3aed]/40 bg-[#0b1129] transition-all duration-300 hover:-translate-y-2 hover:border-[#22d3ee] hover:shadow-[0_18px_40px_rgba(34,211,238,0.18)]"
                >
                  {cardInner}
                </a>
              ) : (
                <div
                  key={founder.id}
                  className="group overflow-hidden rounded-2xl border border-[#7c3aed]/40 bg-[#0b1129] transition-all duration-300 hover:-translate-y-2 hover:border-[#22d3ee]/70 hover:shadow-[0_18px_40px_rgba(34,211,238,0.14)]"
                >
                  {cardInner}
                </div>
              );
            })}
          </div>
        </div>
      </section>



      {/* 6. Credentials & Work */}
      <section className="border-b border-[#1e2949] py-14 sm:py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-14">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[#e11d9a]">
              {data.credentials.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-bold leading-tight text-white sm:text-3xl">
              {data.credentials.headline}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#94a3b8]">
              {data.credentials.description}
            </p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {data.credentials.cards.map((card) => (
              <Link
                key={card.id}
                href={card.href || "#"}
                className="group flex flex-col justify-between rounded-2xl border border-[#2b3656] bg-[#0b1129] p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#22d3ee] hover:shadow-[0_16px_36px_rgba(34,211,238,0.14)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-white group-hover:text-[#22d3ee]">
                      {card.title}
                    </h3>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#22d3ee] transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#94a3b8]">
                    {card.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Contact Form + Office / Location */}
      <ContactEnquirySection contact={data.contact} office={data.office} />
    </div>
  );
}
