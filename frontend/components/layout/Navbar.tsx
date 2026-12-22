"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { getIndustryIcon } from "@frontend/lib/industry-icons";
import { cn } from "@frontend/lib/utils";

export interface NavIndustryItem {
  slug: string;
  name: string;
  cardSubtitle: string;
  navIcon?: string;
}

const NAV_LINKS = [
  { label: "VR Safety Training", href: "/hse-training" },
  { label: "Industries", href: "/industries", hasDropdown: true },
  { label: "XR Technologies", href: "/xr-technology" },
  { label: "Case Studies", href: "/case-studies" },
  { label: "About", href: "/about" },
  { label: "Contact Us", href: "/contact-us" },
];

export function Navbar({
  industries = [],
  previewMode = false,
  previewPath,
}: {
  industries?: NavIndustryItem[];
  previewMode?: boolean;
  previewPath?: string;
}) {
  const pathname = usePathname();
  const activePath = previewMode ? (previewPath ?? "/") : pathname;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileIndustriesOpen, setMobileIndustriesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (previewMode) return;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [previewMode]);

  if (!previewMode && pathname.startsWith("/admin")) return null;

  return (
    <header
      className={cn(
        previewMode
          ? "pointer-events-none sticky top-0 z-20 border-b border-[#1e2949]/80 bg-[#080d25]/95 backdrop-blur-md select-none"
          : "fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300",
        !previewMode &&
          (scrolled || mobileOpen
            ? "border-[#1e2949]/70 bg-[#080d25]/80 backdrop-blur-md"
            : "border-transparent bg-transparent"),
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 sm:px-6 md:h-20 lg:px-14">
        <Link
          href="/"
          onClick={(e) => {
            setMobileOpen(false);
            if (pathname === "/") {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
          className="flex items-center gap-2.5 sm:gap-3"
        >
          <Image
            src="/images/mp-logo.png"
            alt="Mystical Productions"
            width={36}
            height={36}
            priority
            className="h-8 w-8 sm:h-9 sm:w-9"
          />
          <div className="flex flex-col leading-none">
            <span className="text-[14px] font-bold tracking-[0.6px] text-white sm:text-[15px]">
              MYSTICAL
            </span>
            <span className="mt-0.5 text-[8px] font-semibold tracking-[2.2px] text-[#e2e8f0] sm:text-[9px] sm:tracking-[2.34px]">
              PRODUCTIONS
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((item) => {
            const active = activePath === item.href || activePath.startsWith(`${item.href}/`);

            if (item.hasDropdown && industries.length > 0) {
              return (
                <div key={item.href} className="group relative py-2">
                  <button
                    type="button"
                    className={cn(
                      "relative inline-flex cursor-pointer items-center gap-1 py-1 text-sm drop-shadow-[0_1px_6px_rgba(4,7,22,0.9)] transition-colors",
                      active
                        ? "font-bold text-[#22d3ee]"
                        : "font-semibold text-white/85 group-hover:text-white",
                    )}
                  >
                    {item.label}
                    <ChevronDown className="h-3.5 w-3.5 transition-transform duration-200 group-hover:rotate-180" />
                    <span
                      aria-hidden
                      className={cn(
                        "pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left rounded-full bg-[#22d3ee] transition-transform duration-300 ease-out",
                        active
                          ? "scale-x-100 shadow-[0_0_8px_rgba(34,211,238,0.65)]"
                          : "scale-x-0 group-hover:scale-x-100",
                      )}
                    />
                  </button>

                  {/* Hover Dropdown */}
                  <div className="pointer-events-none invisible absolute left-1/2 top-full z-50 w-[260px] -translate-x-1/2 translate-y-2 pt-2 opacity-0 transition-all duration-200 ease-out group-hover:pointer-events-auto group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                    <div className="flex flex-col gap-0.5 overflow-hidden rounded-2xl border border-[#314170] bg-[#0b1129]/95 p-2 shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-xl">
                      {industries.map((ind) => {
                        const isCurrent = pathname === `/industries/${ind.slug}`;
                        const Icon = getIndustryIcon(ind.navIcon, ind.slug);
                        return (
                          <Link
                            key={ind.slug}
                            href={`/industries/${ind.slug}`}
                            className={cn(
                              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium transition-colors",
                              isCurrent
                                ? "bg-[#152047] text-[#22d3ee]"
                                : "text-[#e2e8f0] hover:bg-[#131d41] hover:text-white",
                            )}
                          >
                            <Icon className="h-4 w-4 shrink-0 text-[#22d3ee]" />
                            <span>{ind.name}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative py-1 text-sm drop-shadow-[0_1px_6px_rgba(4,7,22,0.9)] transition-colors",
                  active
                    ? "font-bold text-[#22d3ee]"
                    : "font-semibold text-white/85 hover:text-white",
                )}
              >
                {item.label}
                <span
                  aria-hidden
                  className={cn(
                    "pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left rounded-full bg-[#22d3ee] transition-transform duration-300 ease-out",
                    active
                      ? "scale-x-100 shadow-[0_0_8px_rgba(34,211,238,0.65)]"
                      : "scale-x-0 group-hover:scale-x-100",
                  )}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/contact-us"
            className="btn-primary hidden rounded-full px-5 py-2.5 text-[13px] font-semibold text-white transition sm:inline-flex"
          >
            Book a Demo
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#1e2949] bg-[#0f162e] text-white transition hover:border-[#22d3ee] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <div
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-out md:hidden",
          mobileOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <nav className="flex max-h-[80vh] flex-col gap-1 overflow-y-auto border-t border-[#1e2949] bg-[#080d25] px-4 py-4">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);

              if (item.hasDropdown && industries.length > 0) {
                return (
                  <div key={item.href} className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => setMobileIndustriesOpen((p) => !p)}
                      className="flex w-full cursor-pointer items-center justify-between rounded-xl px-4 py-2.5 text-left hover:bg-[#0f162e]"
                    >
                      <span
                        className={cn(
                          "text-sm font-medium",
                          active ? "font-bold text-[#22d3ee]" : "text-[#cbd5e1]",
                        )}
                      >
                        {item.label}
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 text-[#94a3b8] transition-transform duration-200",
                          mobileIndustriesOpen && "rotate-180 text-[#22d3ee]",
                        )}
                      />
                    </button>
                    <div
                      className={cn(
                        "grid transition-[grid-template-rows,opacity] duration-200 ease-out",
                        mobileIndustriesOpen
                          ? "grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0",
                      )}
                    >
                      <div className="overflow-hidden">
                        <div className="ml-4 flex flex-col gap-0.5 border-l border-[#1e2949] py-1 pl-3">
                          {industries.map((ind) => {
                            const Icon = getIndustryIcon(ind.navIcon, ind.slug);
                            return (
                              <Link
                                key={ind.slug}
                                href={`/industries/${ind.slug}`}
                                onClick={() => setMobileOpen(false)}
                                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-[#cbd5e1] hover:bg-[#0f162e] hover:text-[#22d3ee]"
                              >
                                <Icon className="h-3.5 w-3.5 shrink-0 text-[#22d3ee]" />
                                <span>{ind.name}</span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                    active
                      ? "bg-[#0f162e] font-bold text-[#22d3ee]"
                      : "text-[#cbd5e1] hover:bg-[#0f162e] hover:text-white",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/contact-us"
              onClick={() => setMobileOpen(false)}
              className="btn-primary mt-3 flex w-full items-center justify-center rounded-full px-5 py-3 text-sm font-semibold text-white"
            >
              Book a Demo
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
