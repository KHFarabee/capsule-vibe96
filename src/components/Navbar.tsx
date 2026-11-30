"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Sparkles,
  LayoutDashboard,
  LogOut,
  Plus,
  Menu,
  X,
} from "lucide-react";
import type { BrandSettingsData } from "@/lib/types";

interface NavUser {
  id: string;
  name: string;
  email: string;
  plan: string;
  role: string;
}

export function Navbar({ brand }: { brand: BrandSettingsData }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<NavUser | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    fetch("/api/auth")
      .then((r) => r.json())
      .then((d) => setUser(d.user || null))
      .catch(() => {});
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setUser(null);
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  }

  const navLink = (href: string, label: string) => {
    const active = pathname === href;
    return (
      <Link
        href={href}
        className={`whitespace-nowrap text-sm transition-colors ${
          active
            ? "text-[#F5E0A3] font-medium"
            : "text-white/70 hover:text-white"
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0B0A0E]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap"
        >
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E5C890]/40 shadow-lg transition-transform group-hover:scale-105"
            style={{
              background: `radial-gradient(circle at 30% 30%, #F5E0A3 0%, ${brand.accentColor} 65%, #7C5A16 100%)`,
            }}
          >
            <Sparkles className="h-4 w-4 text-[#1E1404]" />
          </div>
          <div className="flex items-baseline gap-1.5 leading-tight whitespace-nowrap">
            <span className="font-serif text-xl font-semibold tracking-wide text-[#FAF4E8]">
              {brand.brandName}
            </span>
            {brand.studioLabel && (
              <span className="hidden text-[11px] font-medium uppercase tracking-[0.18em] text-[#E5C890]/80 sm:inline">
                {brand.studioLabel}
              </span>
            )}
          </div>
        </Link>

        <nav className="hidden items-center gap-5 lg:gap-7 md:flex">
          {navLink("/#showcase", "Showcase")}
          {navLink("/pricing", "Pricing")}
          {navLink("/dashboard", "Dashboard")}
          {navLink("/settings", "White-Label")}
        </nav>

        <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white/80 hover:border-white/25 sm:inline-flex"
              >
                <LayoutDashboard className="h-3.5 w-3.5 shrink-0 text-[#E5C890]" />
                <span>{user.name.split(" ")[0]}</span>
                {user.plan === "OCCASIONS_PASS" && (
                  <span className="rounded-full bg-[#D4AF37]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#F5E0A3]">
                    PASS
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 text-white/60 hover:border-white/25 hover:text-white md:inline-flex"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="hidden whitespace-nowrap rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-white/85 transition hover:border-white/30 hover:bg-white/5 sm:inline-block"
            >
              Sign in
            </Link>
          )}

          <Link
            href="/create"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold text-[#1A1205] shadow-lg shadow-[#D4AF37]/20 transition hover:brightness-110 active:scale-95 sm:px-4"
            style={{
              background:
                "linear-gradient(135deg, #F5E0A3 0%, #D4AF37 55%, #B88829 100%)",
            }}
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>Craft Capsule</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/80 hover:border-white/30 hover:text-white md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Slide-Down Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#120F18]/98 px-4 pb-5 pt-3 backdrop-blur-xl md:hidden">
          <div className="flex flex-col space-y-1">
            {[
              { href: "/#showcase", label: "Interactive Showcase" },
              { href: "/create", label: "Composer Studio" },
              { href: "/pricing", label: "Pricing & Pass" },
              { href: "/dashboard", label: "Sender Dashboard" },
              { href: "/settings", label: "White-Label Branding" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  pathname === item.href
                    ? "bg-[#D4AF37]/15 text-[#F5E0A3]"
                    : "text-white/80 hover:bg-white/5 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            ))}

            <div className="mt-2 border-t border-white/10 pt-3">
              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm text-rose-300 hover:bg-rose-500/10"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out ({user.name})</span>
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl border border-white/15 px-3.5 py-2.5 text-center text-sm font-medium text-white"
                >
                  Sign In / 1-Click Demo Studio
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
