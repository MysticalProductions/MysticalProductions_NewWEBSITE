"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Invalid email or password");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#060a1b] px-4 py-12">

      <div className="relative z-10 w-full max-w-[420px]">
        <div className="rounded-3xl border border-[#2b3656] bg-[#0b1129]/90 p-7 shadow-[0_24px_70px_rgba(0,0,0,0.7)] backdrop-blur-xl sm:p-8">
          {/* Brand */}
          <div className="flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#314170] bg-[#060a1b] shadow-inner">
              <Image
                src="/images/mp-logo.png"
                alt="Mystical Productions"
                width={30}
                height={30}
                priority
              />
            </div>
            <h1 className="mt-4 text-xl font-bold text-white">Mystical Admin</h1>
            <p className="mt-1 text-xs text-[#94a3b8]">
              Sign in with your Admin or Editor credentials
            </p>
          </div>

          {error && (
            <div className="mt-5 rounded-xl border border-[#f43f5e]/40 bg-[#f43f5e]/10 px-3.5 py-2.5 text-xs text-[#fda4af]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} autoComplete="off" className="mt-6 space-y-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-[#cbd5e1]">Email</span>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748b]" />
                <input
                  required
                  type="email"
                  name="login_email"
                  autoComplete="off"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="h-11 w-full rounded-xl border border-[#1e2949] bg-[#060a1b] pl-10 pr-3.5 text-sm text-white placeholder:text-[#64748b] transition focus:border-[#22d3ee] focus:outline-none"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-[#cbd5e1]">Password</span>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748b]" />
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  name="login_password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="h-11 w-full rounded-xl border border-[#1e2949] bg-[#060a1b] pl-10 pr-10 text-sm text-white placeholder:text-[#64748b] transition focus:border-[#22d3ee] focus:outline-none"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#64748b] transition hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary group mt-2 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-xs font-semibold uppercase tracking-wider text-white transition disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 border-t border-[#1e2949] pt-4 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-[#94a3b8] transition hover:text-[#22d3ee]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
