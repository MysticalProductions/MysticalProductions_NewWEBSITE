import Image from "next/image";
import type { Metadata } from "next";
import { getAboutPageData } from "@backend/queries/about";
import { ContactEnquirySection } from "@frontend/components/sections/ContactEnquirySection";

export const metadata: Metadata = {
  title: "Get in Touch | Contact Mystical Productions Gurugram",
  description:
    "Have a project in mind? Talk to our XR experts at Mystical Productions in Gurugram and discover how AR, VR, and 3D technologies can elevate your enterprise.",
};

export default async function ContactUsPage() {
  const data = await getAboutPageData();
  const { office, contact } = data;

  return (
    <div className="bg-[#060a1b] text-white">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#1e2949]">
        <Image
          src="/images/hse/hero-vr-loto.png"
          alt="Contact Mystical Productions"
          fill
          priority
          className="object-cover object-center opacity-40"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(6,10,27,0.96) 0%, rgba(6,10,27,0.84) 58%, rgba(6,10,27,0.5) 100%)",
          }}
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#060a1b] to-transparent" />

        <div className="relative z-10 mx-auto max-w-[1280px] px-4 pb-14 pt-28 sm:px-6 sm:pb-16 sm:pt-36 lg:px-14">
          <p className="text-[11px] font-semibold uppercase tracking-[1.8px] text-[#22d3ee]">
            GET IN TOUCH · MYSTICAL PRODUCTIONS
          </p>
          <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-[1.1] tracking-[-0.02em] text-white sm:text-5xl lg:text-[54px]">
            Get in Touch With Our Team.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#cbd5e1] sm:text-base">
            Have a project in mind? Talk to our experts and discover how immersive AR, VR, XR, and
            3D technologies can elevate your brand and workforce training. We usually respond within
            24 hours.
          </p>
        </div>
      </section>

      {/* Enquiry Form + Office Card + Embedded Map */}
      <ContactEnquirySection contact={contact} office={office} />
    </div>
  );
}
