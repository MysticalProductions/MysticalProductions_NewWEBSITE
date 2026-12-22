"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle2, Mail, MapPin, Phone } from "lucide-react";
import type { AboutPageData } from "@backend/db/about-defaults";

export function ContactEnquirySection({
  contact,
  office,
}: {
  contact: AboutPageData["contact"];
  office: AboutPageData["office"];
}) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [companyIndustry, setCompanyIndustry] = useState("");
  const [requirements, setRequirements] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !companyIndustry.trim() || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/demo-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          company: companyIndustry.trim(),
          industry: companyIndustry.trim(),
          interest: "General Project Enquiry",
          details: requirements.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json?.error || "Could not send enquiry. Please try again.");
      }
      setFullName("");
      setEmail("");
      setCompanyIndustry("");
      setRequirements("");
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send enquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="scroll-mt-24 py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-14">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Left: Contact Form */}
          <div className="rounded-2xl border border-[#2b3656] bg-[#0b1129] p-6 sm:p-8 lg:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[#22d3ee]">
              {contact.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-bold leading-tight text-white sm:text-3xl">
              {contact.headline}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#94a3b8]">{contact.description}</p>

            {submitted ? (
              <div className="mt-6 rounded-2xl border border-[#10b981]/40 bg-[#10b981]/10 p-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#10b981]" />
                <h3 className="mt-3 text-lg font-bold text-white">Enquiry Sent Successfully</h3>
                <p className="mt-1.5 text-xs text-[#cbd5e1]">
                  Thank you for reaching out. Our team will get back to you shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-4 cursor-pointer rounded-full border border-white/20 bg-white/5 px-5 py-2 text-xs font-semibold text-white transition hover:border-[#22d3ee]"
                >
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium text-white/90">Full Name *</span>
                    <input
                      required
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="h-10 rounded-xl border border-white/12 bg-[#11192e] px-3.5 text-sm text-white placeholder:text-[#6b7c93] focus:border-[#22d3ee] focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium text-white/90">Work Email *</span>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="h-10 rounded-xl border border-white/12 bg-[#11192e] px-3.5 text-sm text-white placeholder:text-[#6b7c93] focus:border-[#22d3ee] focus:outline-none"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-white/90">Company / Industry *</span>
                  <input
                    required
                    type="text"
                    value={companyIndustry}
                    onChange={(e) => setCompanyIndustry(e.target.value)}
                    placeholder="e.g. Acme Power · Power & Utilities"
                    className="h-10 rounded-xl border border-white/12 bg-[#11192e] px-3.5 text-sm text-white placeholder:text-[#6b7c93] focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-white/90">
                    Tell Us About Your Requirements
                  </span>
                  <textarea
                    rows={4}
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    placeholder="Share your business requirements, training needs, or XR project goals..."
                    className="rounded-xl border border-white/12 bg-[#11192e] px-3.5 py-2.5 text-sm text-white placeholder:text-[#6b7c93] focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>

                {error && (
                  <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="group inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#ff35bf] to-[#562aff] px-7 py-3 text-xs font-bold uppercase tracking-[0.8px] text-white shadow-[0_8px_24px_rgba(224,28,153,0.35)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "SENDING..." : contact.submitLabel}
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>

                <p className="text-[11px] leading-relaxed text-[#64748b]">
                  {contact.privacyNotice}
                </p>
              </form>
            )}
          </div>

          {/* Right: Office / Location Card + Map */}
          <div className="flex flex-col lg:col-span-5">
            <div className="flex h-full flex-col rounded-2xl border border-[#2b3656] bg-[#0b1129] p-6 sm:p-8">
              <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[#e11d9a]">
                OFFICE &amp; LOCATION
              </p>
              <h3 className="mt-2 text-2xl font-bold text-white">{office.heading}</h3>
              <p className="mt-1 text-sm font-medium text-[#22d3ee]">{office.location}</p>

              <div className="mt-5 space-y-3.5 border-t border-[#1e2949] pt-5 text-sm text-[#cbd5e1]">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#22d3ee]" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#94a3b8]">
                      Office Address
                    </p>
                    <p className="mt-0.5 leading-relaxed text-white">{office.address}</p>
                  </div>
                </div>

                {office.phone && (
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#22d3ee]" />
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#94a3b8]">
                        Contact Number
                      </p>
                      <a
                        href={`tel:${office.phone.replace(/\s+/g, "")}`}
                        className="mt-0.5 inline-block text-white transition hover:text-[#22d3ee]"
                      >
                        {office.phone}
                      </a>
                    </div>
                  </div>
                )}

                {office.email && (
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#22d3ee]" />
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#94a3b8]">
                        Business Email
                      </p>
                      <a
                        href={`mailto:${office.email}`}
                        className="mt-0.5 inline-block text-white transition hover:text-[#22d3ee]"
                      >
                        {office.email}
                      </a>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5 flex-1 overflow-hidden rounded-xl border border-[#1e2949] bg-[#060a1b]">
                <iframe
                  title="Mystical Productions Pvt. Ltd. Location"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3501.5967551165672!2d77.33210211492361!3d28.64184538241411!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390cfbe0d34aad6b%3A0x4ff9922a8d5084b6!2sMystical%20Productions%20Pvt.%20Ltd.!5e0!3m2!1sen!2sin!4v1622664490288"
                  width="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="block h-full min-h-[210px] w-full"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
