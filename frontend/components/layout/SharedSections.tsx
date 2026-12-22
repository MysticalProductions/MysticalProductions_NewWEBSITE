import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

export function PreFooterCta({
  eyebrow,
  title,
  subtitle,
  primaryLabel,
  primaryHref = "/contact-us",
  secondaryLabel,
  secondaryHref = "/case-studies",
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  primaryLabel: string;
  primaryHref?: string;
  secondaryLabel: string;
  secondaryHref?: string;
}) {
  return (
    <section className="py-8">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-14">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[18px] border border-[#7c3aed]/60 bg-[#0e1634] p-6 sm:px-7 sm:py-8 lg:flex-row lg:items-center lg:px-9">
          <div className="max-w-xl">
            <span className="inline-block rounded-full border border-[#22d3ee]/40 bg-[#1f244d] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#22d3ee]">
              {eyebrow}
            </span>
            <h2 className="mt-2.5 text-2xl font-bold leading-tight text-white sm:text-3xl">{title}</h2>
            <p className="mt-2 text-[13px] text-[#abbddb]">{subtitle}</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              href={primaryHref}
              className="btn-primary group inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-3 text-xs font-bold uppercase tracking-wide text-[#f9faff]"
            >
              {primaryLabel}{" "}
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <Link
              href={secondaryHref}
              className="group inline-flex items-center justify-center gap-1.5 rounded-full border border-[#2e3d6b] bg-[#131d41] px-5 py-3 text-xs font-bold uppercase tracking-wide text-[#f9faff] transition hover:border-[#22d3ee]"
            >
              {secondaryLabel}{" "}
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
