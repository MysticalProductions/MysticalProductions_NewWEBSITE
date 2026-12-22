"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { cn } from "@frontend/lib/utils";

const SOLUTION_CHIPS = [
  "VR Safety Training",
  "Custom Simulators",
  "AI-Guided Scenarios",
  "IMMERSE / WayAR",
] as const;

interface BookDemoContextValue {
  openModal: (preset?: { industry?: string; interest?: string }) => void;
  closeModal: () => void;
}

const BookDemoContext = createContext<BookDemoContextValue | null>(null);

export function useBookDemo() {
  const ctx = useContext(BookDemoContext);
  if (!ctx) {
    throw new Error("useBookDemo must be used within BookDemoProvider");
  }
  return ctx;
}

export function BookDemoProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [industry, setIndustry] = useState("");
  const [interest, setInterest] = useState<string>(SOLUTION_CHIPS[0]);
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const openModal = useCallback((preset?: { industry?: string; interest?: string }) => {
    if (preset?.industry) setIndustry(preset.industry);
    if (preset?.interest) setInterest(preset.interest);
    setSubmitted(false);
    setSubmitError(null);
    setOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setOpen(false);
  }, []);

  // Intercept clicks in capture phase (before Next.js <Link> triggers navigation)
  // Allow explicit "Contact Us" links to navigate directly to /contact-us
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.('a[href="/contact-us"]') as HTMLAnchorElement | null;
      if (anchor) {
        const text = (anchor.textContent || "").trim().toLowerCase();
        if (anchor.dataset.directNav === "true" || text === "contact us" || text === "contact") {
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        openModal();
      }
    };
    document.addEventListener("click", onDocClick, true);
    return () => document.removeEventListener("click", onDocClick, true);
  }, [openModal]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, closeModal]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !company.trim() || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/demo-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          company: company.trim(),
          industry: industry.trim(),
          interest,
          details: details.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json?.error || "Could not submit demo request. Please try again.");
      }
      setFullName("");
      setEmail("");
      setCompany("");
      setIndustry("");
      setInterest(SOLUTION_CHIPS[0]);
      setDetails("");
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to submit demo request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <BookDemoContext.Provider value={{ openModal, closeModal }}>
      {children}

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Book a Demo"
          onClick={closeModal}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050817]/80 p-4 backdrop-blur-md"
        >
          {submitted ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex w-full max-w-[540px] flex-col items-center gap-4 rounded-[20px] border-[1.5px] border-[#10b981]/55 bg-[#0b1122] px-6 pb-8 pt-6 shadow-[0_20px_48px_rgba(0,0,0,0.68)] sm:px-8"
            >
              <div className="flex w-full justify-end">
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={closeModal}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/5 text-sm font-semibold text-white/85 transition hover:border-[#10b981]"
                >
                  ✕
                </button>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#10b981]/85 bg-[#10b981]/15 text-2xl font-bold text-[#10b981]">
                ✓
              </div>
              <span className="rounded-full border border-[#10b981]/45 bg-[#10b981]/12 px-3.5 py-1 text-[10px] font-bold tracking-[0.8px] text-[#10b981]">
                DEMO REQUEST SUBMITTED
              </span>
              <h2 className="text-center text-xl font-bold text-white sm:text-[22px]">
                Demo Request Confirmed for Review
              </h2>
              <p className="max-w-[440px] text-center text-[13px] leading-5 text-[#94a3b8]">
                Our XR solutions engineering team in Gurugram will reach out within 4 business
                hours via email.
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="cursor-pointer rounded-full bg-gradient-to-r from-[#ec4899] to-[#9333ea] px-6 py-2.5 text-xs font-bold tracking-[0.5px] text-white transition hover:brightness-110"
                >
                  DONE · RETURN TO PAGE
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[90vh] w-full max-w-[500px] flex-col gap-3 overflow-y-auto rounded-[20px] border-[1.5px] border-[#22d3ee]/35 bg-[#0b1122] px-5 py-5 shadow-[0_20px_48px_rgba(0,0,0,0.68)] sm:px-6 sm:py-6"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-white sm:text-2xl">Book a Demo</h2>
                  <p className="mt-0.5 text-xs text-[#94a3b8]">
                    Our XR team will reach out within 4 business hours.
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={closeModal}
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/5 text-sm font-semibold text-white/85 transition hover:border-[#22d3ee]"
                >
                  ✕
                </button>
              </div>

              {/* Row 1 */}
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-white/90">Full name *</span>
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="h-9 rounded-[10px] border border-white/12 bg-[#11192e] px-3 text-[13px] text-white placeholder:text-[#6b7c93] focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-white/90">Work email *</span>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="h-9 rounded-[10px] border border-white/12 bg-[#11192e] px-3 text-[13px] text-white placeholder:text-[#6b7c93] focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>
              </div>

              {/* Row 2 */}
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-white/90">Company *</span>
                  <input
                    required
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Company name"
                    className="h-9 rounded-[10px] border border-white/12 bg-[#11192e] px-3 text-[13px] text-white placeholder:text-[#6b7c93] focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-white/90">Industry</span>
                  <input
                    type="text"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    placeholder="e.g. Power, Oil & Gas"
                    className="h-9 rounded-[10px] border border-white/12 bg-[#11192e] px-3 text-[13px] text-white placeholder:text-[#6b7c93] focus:border-[#22d3ee] focus:outline-none"
                  />
                </label>
              </div>

              {/* Solution Chips */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-medium text-white/90">Solution interest</span>
                <div className="flex flex-wrap gap-1.5">
                  {SOLUTION_CHIPS.map((chip) => {
                    const active = interest === chip;
                    return (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => setInterest(chip)}
                        className={cn(
                          "cursor-pointer rounded-full px-3 py-1 text-[11px] transition",
                          active
                            ? "border border-[#d946ef]/90 bg-[#d946ef]/20 font-semibold text-white"
                            : "border border-white/15 bg-white/5 text-[#94a3b8] hover:border-white/30 hover:text-white",
                        )}
                      >
                        {chip}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Brief Note */}
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-medium text-white/90">
                  Message (optional)
                </span>
                <input
                  type="text"
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Any specific training needs or questions"
                  className="h-9 rounded-[10px] border border-white/12 bg-[#11192e] px-3 text-[13px] text-white placeholder:text-[#6b7c93] focus:border-[#22d3ee] focus:outline-none"
                />
              </label>

              {submitError && (
                <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                  {submitError}
                </p>
              )}

              {/* Actions */}
              <div className="mt-1 flex items-center gap-2.5">
                <button
                  type="submit"
                  disabled={submitting}
                  className="group inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#ec4899] to-[#9333ea] px-5 py-2.5 text-xs font-bold tracking-[0.5px] text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none sm:px-6"
                >
                  {submitting ? "SUBMITTING..." : "REQUEST DEMO"}{" "}
                  <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    ↗
                  </span>
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  className="cursor-pointer rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-[#94a3b8] transition hover:text-white"
                >
                  CANCEL
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </BookDemoContext.Provider>
  );
}
