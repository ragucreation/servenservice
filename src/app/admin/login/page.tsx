"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Lock, Loader2, ArrowRight } from "lucide-react";

const PUBLIC_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed");
        setLoading(false);
      } else {
        // Hard navigation guarantees the fresh session cookie is sent with zero stale router cache
        window.location.assign("/admin");
      }
    } catch {
      setError("Network error");
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#07150F] flex items-center justify-center p-4">
      {/* Blurred Misty Forest Video Background */}
      <video
        src="/videos/login-forest.mp4"
        autoPlay
        loop
        muted
        playsInline
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover scale-105 blur-md pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#07150F]/45 via-[#07150F]/35 to-[#07150F]/65 pointer-events-none"
      />

      {/* Top-Left Back Button -> Public Site */}
      <a
        href={PUBLIC_SITE_URL}
        className="absolute top-5 left-5 z-20 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-xs font-medium transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Site
      </a>

      {/* Modern Animated Glassmorphic Sign-In Card */}
      <div className="relative z-10 w-full max-w-md animate-enter">
        <div className="bg-white/88 backdrop-blur-2xl rounded-3xl border border-white/50 p-8 sm:p-9 space-y-6 shadow-[0_24px_80px_rgba(0,0,0,0.38)] transition-transform duration-300">
          {/* Brand Header (No box around logo) */}
          <div className="flex items-center gap-3.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/serven-logo.svg"
              alt="Serven Services"
              className="w-14 h-14 object-contain shrink-0"
            />
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-[#0B1F17]">
                Serven CRM System
              </h1>
              <p className="text-xs text-[#5E6E66]">
                Admin &amp; ESG Management Portal
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#2B3933]">
                Work Email
              </label>
              <input
                type="email"
                required
                suppressHydrationWarning
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@serven.com"
                className="w-full rounded-xl border border-black/[0.1] bg-white/80 focus:bg-white px-4 py-2.5 text-sm text-[#0B1F17] placeholder:text-[#8A9891] focus:outline-none focus:ring-2 focus:ring-[#0E7C5B]/30 focus:border-[#0E7C5B] transition-all duration-150"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#2B3933]">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  suppressHydrationWarning
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-black/[0.1] bg-white/80 focus:bg-white pl-4 pr-10 py-2.5 text-sm text-[#0B1F17] placeholder:text-[#8A9891] focus:outline-none focus:ring-2 focus:ring-[#0E7C5B]/30 focus:border-[#0E7C5B] transition-all duration-150"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E6E73] hover:text-[#0B1F17] transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="animate-enter text-xs text-red-700 bg-red-50/95 border border-red-200 rounded-xl px-3.5 py-2.5">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="group w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0E7C5B] hover:bg-[#0B664B] text-white text-sm font-semibold shadow-md shadow-[#0E7C5B]/25 active:scale-[0.98] transition-[transform,background-color,box-shadow] duration-150 disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
              <span>{loading ? "Signing in..." : "Sign In"}</span>
              {!loading && (
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-150" />
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
