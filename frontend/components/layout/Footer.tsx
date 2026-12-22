"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Marquee } from "@frontend/components/ui/marquee";

const SUPPORTERS = [
  { name: "DPIIT Startup India", src: "/images/logos/dpiit.webp" },
  { name: "MeitY Startup Hub", src: "/images/logos/meity.webp" },
  { name: "KIET TBI", src: "/images/logos/kiet-tbi.webp" },
  { name: "Google", src: "/images/logos/google.webp" },
  { name: "AWS", src: "/images/logos/aws.webp" },
];

const SOCIALS = [
  {
    name: "LinkedIn",
    src: "/images/footer/linkedin.svg",
    href: "https://www.linkedin.com/company/mysticalproductions/home/",
  },
  {
    name: "YouTube",
    src: "/images/footer/youtube.svg",
    href: "https://www.youtube.com/@mysticalproductions5",
  },
  {
    name: "Instagram",
    src: "/images/footer/instagram.svg",
    href: "https://www.instagram.com/mysticalproductions_/",
  },
  {
    name: "X",
    src: "/images/footer/x.svg",
    href: "https://x.com/MysticalLtd",
  },
  {
    name: "Facebook",
    src: "/images/footer/facebook.svg",
    href: "https://www.facebook.com/mysticalproductionspvtltd",
  },
];

const DEFAULT_FOOTER_INDUSTRIES = [
  { slug: "power-and-utilities", name: "Power & Utilities" },
  { slug: "oil-and-gas", name: "Oil & Gas" },
  { slug: "manufacturing", name: "Manufacturing" },
  { slug: "infrastructure-and-construction", name: "Infrastructure & Construction" },
  { slug: "government-and-defense", name: "Government & Defense" },
  { slug: "pharma-and-chemicals", name: "Pharma & Chemicals" },
];

export function Footer({
  previewMode = false,
  industries,
}: {
  previewMode?: boolean;
  industries?: { slug: string; name: string }[];
}) {
  const pathname = usePathname();
  if (!previewMode && pathname.startsWith("/admin")) return null;
  const footerIndustries =
    industries && industries.length > 0 ? industries : DEFAULT_FOOTER_INDUSTRIES;

  return (
    <div className={previewMode ? "pointer-events-none mt-auto select-none" : "mt-auto"}>
      {/* MP / Strategic Support */}
      <section className="border-t border-[#1e2949] bg-[#060a1b] py-10 sm:py-14">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-6 px-4 sm:gap-8 sm:px-6 lg:flex-row lg:items-center lg:px-14">
          <div className="max-w-[410px]">
            <p className="text-[12px] font-semibold uppercase tracking-[1.2px] text-[#e11d9a]">
              STRATEGIC SUPPORT
            </p>
            <h2 className="mt-2 text-2xl font-bold leading-tight text-white sm:mt-2.5 sm:text-3xl">
              Backed by Industry-Leading Organizations
            </h2>
            <p className="mt-2.5 text-[14px] leading-[22px] text-[#94a3b8]">
              Our work is recognized and supported by respected institutions, innovation ecosystems,
              and global technology leaders.
            </p>
          </div>
          {/* Mobile single-direction marquee */}
          <div className="relative w-full overflow-hidden lg:hidden">
            <Marquee pauseOnHover className="p-0 [--duration:20s] [--gap:0.75rem]">
              {SUPPORTERS.map((s) => (
                <div
                  key={s.name}
                  className="flex h-14 w-[116px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white px-2 py-1.5"
                >
                  <Image
                    src={s.src}
                    alt={s.name}
                    width={100}
                    height={44}
                    className="h-full w-full object-contain"
                  />
                </div>
              ))}
            </Marquee>
            <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#060a1b] to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#060a1b] to-transparent" />
          </div>

          {/* Desktop static row */}
          <div className="hidden gap-2.5 lg:flex">
            {SUPPORTERS.map((s) => (
              <div
                key={s.name}
                className="flex h-16 w-[112px] items-center justify-center overflow-hidden rounded-xl bg-white px-2 py-1.5"
              >
                <Image
                  src={s.src}
                  alt={s.name}
                  width={96}
                  height={52}
                  className="h-full w-full object-contain"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MP / Footer */}
      <footer className="bg-[#050817]">
        {/* Gradient Atmosphere & Wave */}
        <div className="relative h-[44px] w-full overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/footer/wave.svg"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>

        <div className="mx-auto flex max-w-[1280px] flex-col gap-8 px-4 py-8 sm:gap-9 sm:px-6 lg:px-[52px]">
          {/* Footer Navigation Row */}
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[230px_1fr_256px] lg:gap-10">
            {/* Brand & Socials */}
            <div className="flex w-full flex-col gap-3.5">
              <Link
                href="/"
                onClick={(e) => {
                  if (pathname === "/") {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
                className="flex items-center gap-3"
              >
                <Image src="/images/mp-logo.png" alt="Mystical Productions" width={40} height={40} />
                <div className="flex flex-col leading-none">
                  <span className="text-[17px] font-bold tracking-[0.68px] text-white">
                    MYSTICAL
                  </span>
                  <span className="mt-0.5 text-[10px] font-medium tracking-[2.6px] text-[#cbd5e1]">
                    PRODUCTIONS
                  </span>
                </div>
              </Link>
              <p className="max-w-sm text-[13px] leading-[20px] text-[#94a3b8]">
                Enterprise XR training and immersive learning solutions for a safer, smarter and
                more skilled workforce.
                <br />
                Gurugram, India.
              </p>
              <div className="flex items-center gap-2.5">
                {SOCIALS.map((soc) => (
                  <a
                    key={soc.name}
                    href={soc.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={soc.name}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#1e2949] bg-[#0f162e] transition hover:border-[#22d3ee] sm:h-8 sm:w-8"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={soc.src} alt="" className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>

            {/* 4 Link Columns: 2x2 grid on mobile, even 4-column grid on desktop */}
            <div className="grid w-full grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4 lg:gap-x-7">
              {/* Solutions */}
              <div className="flex flex-col gap-2.5">
                <p className="text-[14px] font-semibold text-white">Solutions</p>
                <Link
                  href="/hse-training"
                  className="inline-block text-[13px] leading-snug text-[#94a3b8] transition-all duration-200 hover:translate-x-1 hover:text-white"
                >
                  VR Safety Training
                </Link>
                <Link
                  href="/hse-training#modules"
                  className="inline-block text-[13px] leading-snug text-[#94a3b8] transition-all duration-200 hover:translate-x-1 hover:text-white"
                >
                  Industrial Simulators
                </Link>
                <Link
                  href="/hse-training"
                  className="inline-block text-[13px] leading-snug text-[#94a3b8] transition-all duration-200 hover:translate-x-1 hover:text-white"
                >
                  Emergency Response
                </Link>
                <Link
                  href="/xr-technology"
                  className="inline-block text-[13px] leading-snug text-[#94a3b8] transition-all duration-200 hover:translate-x-1 hover:text-white"
                >
                  AI-Enabled Training
                </Link>
              </div>

              {/* Industries */}
              <div className="flex flex-col gap-2.5">
                <p className="text-[14px] font-semibold text-white">Industries</p>
                {footerIndustries.map((ind) => (
                  <Link
                    key={ind.slug}
                    href={`/industries/${ind.slug}`}
                    className="inline-block text-[13px] leading-snug text-[#94a3b8] transition-all duration-200 hover:translate-x-1 hover:text-white"
                  >
                    {ind.name}
                  </Link>
                ))}
              </div>

              {/* Resources */}
              <div className="flex flex-col gap-2.5">
                <p className="text-[14px] font-semibold text-white">Resources</p>
                <Link
                  href="/case-studies"
                  className="inline-block text-[13px] leading-snug text-[#94a3b8] transition-all duration-200 hover:translate-x-1 hover:text-white"
                >
                  Case Studies
                </Link>
                <Link
                  href="/"
                  className="whitespace-nowrap inline-block text-[13px] leading-snug text-[#94a3b8] transition-all duration-200 hover:translate-x-1 hover:text-white"
                >
                  Blogs &amp; Insights
                </Link>
                <Link
                  href="/"
                  className="inline-block text-[13px] leading-snug text-[#94a3b8] transition-all duration-200 hover:translate-x-1 hover:text-white"
                >
                  FAQs
                </Link>
              </div>

              {/* Company */}
              <div className="flex flex-col gap-2.5">
                <p className="text-[14px] font-semibold text-white">Company</p>
                <Link
                  href="/about"
                  className="whitespace-nowrap inline-block text-[13px] leading-snug text-[#94a3b8] transition-all duration-200 hover:translate-x-1 hover:text-white"
                >
                  About Us
                </Link>
                <Link
                  href="/case-studies"
                  className="whitespace-nowrap inline-block text-[13px] leading-snug text-[#94a3b8] transition-all duration-200 hover:translate-x-1 hover:text-white"
                >
                  Our Clients
                </Link>
                <Link
                  href="/about"
                  className="inline-block text-[13px] leading-snug text-[#94a3b8] transition-all duration-200 hover:translate-x-1 hover:text-white"
                >
                  Careers
                </Link>
                <Link
                  href="/contact-us"
                  data-direct-nav="true"
                  className="whitespace-nowrap inline-block text-[13px] leading-snug text-[#94a3b8] transition-all duration-200 hover:translate-x-1 hover:text-white"
                >
                  Contact Us
                </Link>
              </div>
            </div>

            {/* Stay Updated Card */}
            <div className="flex w-full flex-col gap-3.5 rounded-[14px] border border-[#314170] bg-[#0f162e] p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#1f3885]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/footer/mail.svg" alt="" className="h-[18px] w-[18px]" />
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-[14px] font-semibold text-white">Stay Updated</p>
                  <p className="text-[12px] leading-[18px] text-[#94a3b8]">
                    Get insights on XR training, industry trends and new case studies.
                  </p>
                </div>
              </div>
              <form
                onSubmit={(e) => e.preventDefault()}
                className="flex h-[42px] w-full items-center justify-between rounded-[10px] border border-[#314170] bg-[#050817] py-1 pl-3.5 pr-1"
              >
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="w-full bg-transparent text-[12px] text-white placeholder:text-[#94a3b8] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-lg bg-gradient-to-r from-[#e11d9a] to-[#7c3aed] transition hover:brightness-110"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/footer/submit.svg" alt="" className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>

          {/* Service Commitments */}
          <div className="flex flex-col items-center justify-between gap-4 border-y border-[#1e2949] py-[18px] sm:flex-row">
            <div className="flex flex-1 items-center justify-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/footer/trust.svg" alt="" className="h-[22px] w-[22px]" />
              <p className="text-[13px] font-medium text-[#cbd5e1]">Trusted by Industry Leaders</p>
            </div>
            <div className="hidden h-6 w-px bg-[#1e2949] sm:block" />
            <div className="flex flex-1 items-center justify-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/footer/xr.svg" alt="" className="h-[22px] w-[22px]" />
              <p className="text-[13px] font-medium text-[#cbd5e1]">End-to-End XR Solutions</p>
            </div>
            <div className="hidden h-6 w-px bg-[#1e2949] sm:block" />
            <div className="flex flex-1 items-center justify-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/footer/support.svg" alt="" className="h-[22px] w-[22px]" />
              <p className="text-[13px] font-medium text-[#cbd5e1]">
                Enterprise Support &amp; Scalability
              </p>
            </div>
          </div>

          {/* Legal Row */}
          <div className="flex flex-col items-center justify-between gap-2 text-[12px] text-[#94a3b8] sm:flex-row">
            <p>© 2026 Mystical Productions. All rights reserved.</p>
            <p className="whitespace-pre">Privacy Policy   |   Terms of Use </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
