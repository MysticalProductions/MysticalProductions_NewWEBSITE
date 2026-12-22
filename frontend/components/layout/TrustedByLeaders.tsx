import Image from "next/image";
import { Marquee } from "@frontend/components/ui/marquee";

const FIGMA_LEADER_CROPS = [
  { name: "TATA Power", crop: "h-[1582.09%] left-[-247.2%] top-[-34.33%] w-[987.58%]" },
  { name: "Adani", crop: "h-[1582.09%] left-[-370.59%] top-[-34.33%] w-[1039.22%]" },
  { name: "GAIL", crop: "h-[1582.09%] left-[-540%] top-[-34.33%] w-[1177.78%]" },
  { name: "Emcure", crop: "h-[1582.09%] left-[-562.58%] top-[-34.33%] w-[1025.81%]" },
  { name: "Indian Army", crop: "h-[1582.09%] left-[-784.09%] top-[-34.33%] w-[1204.55%]" },
  { name: "Chhattisgarh Government", crop: "h-[1582.09%] left-[-635.14%] top-[-34.33%] w-[859.46%]" },
];

const FIGMA_CROP_BY_NAME: Record<string, string> = Object.fromEntries(
  FIGMA_LEADER_CROPS.map((item) => [item.name.trim().toLowerCase(), item.crop]),
);

export interface TrustedLeaderItem {
  id: string;
  companyName: string;
  logoUrl?: string | null;
}

export function TrustedByLeaders({ companies }: { companies: TrustedLeaderItem[] }) {
  if (!companies || companies.length === 0) return null;

  const useDesktopMarquee = companies.length > 6;

  const renderTiles = (mode: "mobile" | "desktop-grid" | "desktop-marquee") =>
    companies.map((c) => {
      const figmaCrop = !c.logoUrl
        ? FIGMA_CROP_BY_NAME[c.companyName.trim().toLowerCase()]
        : undefined;

      const tileSizeClass =
        mode === "mobile"
          ? "h-[58px] w-[132px] shrink-0"
          : mode === "desktop-marquee"
            ? "h-[70px] w-[168px] shrink-0"
            : "h-[70px]";

      if (figmaCrop) {
        return (
          <div
            key={c.id}
            title={c.companyName}
            className={`relative overflow-hidden rounded-[11px] bg-white ${tileSizeClass}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/home/figma-sheet.png"
              alt={c.companyName}
              className={`pointer-events-none absolute max-w-none ${figmaCrop}`}
            />
          </div>
        );
      }

      return (
        <div
          key={c.id}
          title={c.companyName}
          className={`flex items-center justify-center overflow-hidden rounded-[11px] bg-white px-3 ${tileSizeClass}`}
        >
          {c.logoUrl ? (
            <Image
              src={c.logoUrl}
              alt={c.companyName}
              width={140}
              height={48}
              sizes="140px"
              className="max-h-12 w-auto object-contain"
            />
          ) : (
            <span className="text-center text-xs font-bold text-[#080d25]">{c.companyName}</span>
          )}
        </div>
      );
    });

  const desktopCols =
    companies.length <= 1
      ? "lg:grid-cols-1"
      : companies.length === 2
        ? "lg:grid-cols-2"
        : companies.length === 3
          ? "lg:grid-cols-3"
          : companies.length === 4
            ? "lg:grid-cols-4"
            : companies.length === 5
              ? "lg:grid-cols-5"
              : "lg:grid-cols-6";

  return (
    <section className="border-y border-[#1e2949] bg-[#0b1028] py-5">
      <div className="mx-auto flex max-w-[1280px] flex-col items-center gap-4 px-4 sm:px-6 lg:flex-row lg:gap-5 lg:px-10">
        <p className="text-center text-[15px] font-bold leading-5 text-[#f7f6ff] lg:w-[140px] lg:shrink-0 lg:text-left">
          Trusted by
          <br />
          Industry Leaders
        </p>
        <div className="hidden h-10 w-px shrink-0 bg-[#bfa5f6]/55 lg:block" />

        {/* Mobile single-direction marquee */}
        <div className="relative w-full overflow-hidden lg:hidden">
          <Marquee pauseOnHover className="p-0 [--duration:22s] [--gap:0.75rem]">
            {renderTiles("mobile")}
          </Marquee>
          <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#0b1028] to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#0b1028] to-transparent" />
        </div>

        {/* Desktop: static grid for <= 6 logos, auto-marquee when > 6 logos */}
        {useDesktopMarquee ? (
          <div className="relative hidden min-w-0 flex-1 overflow-hidden lg:block">
            <Marquee pauseOnHover className="p-0 [--duration:26s] [--gap:0.75rem]">
              {renderTiles("desktop-marquee")}
            </Marquee>
            <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-[#0b1028] to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-[#0b1028] to-transparent" />
          </div>
        ) : (
          <div className={`hidden w-full flex-1 gap-2 lg:grid ${desktopCols}`}>
            {renderTiles("desktop-grid")}
          </div>
        )}
      </div>
    </section>
  );
}
