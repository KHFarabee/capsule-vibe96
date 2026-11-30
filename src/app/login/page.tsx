"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles, ArrowRight, KeyRound } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoEnabled, setDemoEnabled] = useState(false);

  useEffect(() => {
    fetch("/api/auth")
      .then((r) => r.json())
      .then((d) => setDemoEnabled(Boolean(d.demoLoginEnabled)))
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "register"
            ? { action: "register", name, email, password }
            : { action: "login", email, password }
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "demo" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Demo login is not enabled.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B0A0E] px-4 py-12">
      <Link href="/" className="mb-8 flex items-center gap-2.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#F5E0A3] via-[#D4AF37] to-[#8A641A]">
          <Sparkles className="h-5 w-5 text-[#1B1204]" />
        </div>
        <span className="font-serif text-2xl font-semibold text-[#FAF4E8]">
          Capsule
        </span>
      </Link>

      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#14111A] p-7 shadow-2xl sm:p-8">
        <div className="text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#E5C890]">
            Sender &amp; Brand Studio
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#FAF4E8]">
            {mode === "login" ? "Welcome Back" : "Create Your Studio"}
          </h1>
          <p className="mt-1.5 text-xs text-white/55">
            Track capsule unwraps, read recipient reactions, and customize
            white-label branding.
          </p>
        </div>

        {demoEnabled && (
          <>
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={loading}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-[#D4AF37]/40 bg-[#D4AF37]/12 px-4 py-3 text-xs font-semibold text-[#F5E0A3] transition hover:bg-[#D4AF37]/20"
            >
              <KeyRound className="h-4 w-4" />
              <span>1-Click Enter Demo Studio (Pre-Seeded Capsules)</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <div className="my-5 flex items-center gap-3 text-[11px] text-white/35">
              <div className="h-[1px] flex-1 bg-white/10" />
              <span>OR CONTINUE WITH EMAIL</span>
              <div className="h-[1px] flex-1 bg-white/10" />
            </div>
          </>
        )}

        <form onSubmit={handleSubmit} className={demoEnabled ? "space-y-3.5" : "mt-6 space-y-3.5"}>
          {mode === "register" && (
            <div>
              <label className="text-[11px] uppercase tracking-wider text-white/60">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Elena Vance"
                className="mt-1 w-full rounded-xl border border-white/15 bg-black/35 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/60">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@studio.co"
              className="mt-1 w-full rounded-xl border border-white/15 bg-black/35 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/60">
              Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-xl border border-white/15 bg-black/35 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-xl py-3 text-xs font-bold uppercase tracking-widest text-[#1A1205] shadow-lg transition hover:brightness-110 disabled:opacity-60"
            style={{
              background:
                "linear-gradient(135deg, #F5E0A3 0%, #D4AF37 55%, #B88829 100%)",
            }}
          >
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Sign In"
              : "Create Studio Account"}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-white/55">
          {mode === "login" ? (
            <>
              New to Capsule?{" "}
              <button
                type="button"
                onClick={() => setMode("register")}
                className="font-semibold text-[#F5E0A3] hover:underline"
              >
                Create free account
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => setMode("login")}
                className="font-semibold text-[#F5E0A3] hover:underline"
              >
                Sign in
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
