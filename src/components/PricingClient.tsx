"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Crown, Sparkles } from "lucide-react";
import type { BrandSettingsData } from "@/lib/types";
import { formatPrice } from "@/lib/types";

export function PricingClient({ brand }: { brand: BrandSettingsData }) {
  const [loadingTier, setLoadingTier] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  async function handleCheckout(tier: "LUXURY_SINGLE" | "OCCASIONS_PASS") {
    setNotice("");
    setLoadingTier(tier);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier }),
      });
      const data = await res.json();
      if (data.mode === "stripe" && data.url) {
        window.location.href = data.url;
        return;
      }
      setNotice(
        data.message || "Luxury access activated in Studio Demo Mode!"
      );
    } finally {
      setLoadingTier(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#E5C890]">
          Simple, Impulse-Friendly Pricing
        </p>
        <h1 className="mt-2 font-serif text-5xl font-semibold text-[#FAF4E8]">
          Luxury That Costs Less Than a Paper Card
        </h1>
        <p className="mt-3 text-sm text-white/65">
          Start free forever. Upgrade a single unforgettable occasion or unlock
          unlimited celebrations all year.
        </p>
      </div>

      {notice && (
        <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-emerald-400/35 bg-emerald-500/10 px-5 py-3.5 text-center text-xs text-emerald-200">
          ✦ {notice}
        </div>
      )}

      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* FREE CLASSIC */}
        <div className="flex flex-col rounded-3xl border border-white/10 bg-[#14111A] p-7">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
            Classic
          </p>
          <div className="mt-3 flex items-baseline gap-1">
            <span className="font-serif text-5xl font-semibold text-white">
              $0
            </span>
            <span className="text-xs text-white/50">/ forever</span>
          </div>
          <p className="mt-2 text-xs text-white/55">
            Everything you need to craft and share jaw-dropping capsules.
          </p>
          <ul className="mt-6 space-y-3 text-xs text-white/80">
            {[
              "Midnight Velvet & Crimson Linen themes",
              "Interactive 3D Wax Seal & Scratch-Off Foil",
              "Polaroid Memory Stack (up to 4 photos)",
              "Live Recipient Reactions & Event RSVPs",
              "Tasteful studio signature footer",
            ].map((f) => (
              <li key={f} className="flex items-center gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[#E5C890]" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <Link
            href="/create"
            className="mt-auto pt-8"
          >
            <span className="block w-full rounded-2xl border border-white/15 py-3 text-center text-xs font-semibold text-white transition hover:border-white/35 hover:bg-white/5">
              Start Crafting Free
            </span>
          </Link>
        </div>

        {/* LUXURY SINGLE */}
        <div className="relative flex flex-col rounded-3xl border border-[#D4AF37]/50 bg-gradient-to-b from-[#20182E] to-[#14111A] p-7 shadow-2xl shadow-[#D4AF37]/10">
          <span className="absolute -top-3 right-6 rounded-full bg-[#D4AF37] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#1A1205]">
            Most Popular Impulse Buy
          </span>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F5E0A3]">
            Luxury Edition
          </p>
          <div className="mt-3 flex items-baseline gap-1">
            <span className="font-serif text-5xl font-semibold text-[#FAF4E8]">
              {formatPrice(brand.luxuryPriceCents)}
            </span>
            <span className="text-xs text-white/55">/ single capsule</span>
          </div>
          <p className="mt-2 text-xs text-white/65">
            Perfect for milestone birthdays, proposals, trips &amp; VIP gifts.
          </p>
          <ul className="mt-6 space-y-3 text-xs text-white/90">
            {[
              "All 5 Handcrafted Luxury Themes",
              "Rose Gold, Silver & Holographic Foil",
              "Personal Browser Voice Note Recording",
              "Secret Passphrase & Countdown Timer Lock",
              "Zero Watermark (Pure White-Label)",
            ].map((f) => (
              <li key={f} className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 shrink-0 text-[#F5E0A3]" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            disabled={loadingTier !== null}
            onClick={() => handleCheckout("LUXURY_SINGLE")}
            className="mt-8 w-full rounded-2xl py-3.5 text-xs font-bold text-[#1A1205] shadow-lg transition hover:brightness-110"
            style={{
              background:
                "linear-gradient(135deg, #F5E0A3 0%, #D4AF37 55%, #B88829 100%)",
            }}
          >
            {loadingTier === "LUXURY_SINGLE"
              ? "Opening Checkout..."
              : `Unlock Luxury Edition (${formatPrice(brand.luxuryPriceCents)})`}
          </button>
        </div>

        {/* OCCASIONS PASS */}
        <div className="flex flex-col rounded-3xl border border-white/10 bg-[#14111A] p-7">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#E5C890]">
            <Crown className="h-3.5 w-3.5" />
            <span>Occasions Pass</span>
          </div>
          <div className="mt-3 flex items-baseline gap-1">
            <span className="font-serif text-5xl font-semibold text-white">
              {formatPrice(brand.passPriceCents)}
            </span>
            <span className="text-xs text-white/50">/ year</span>
          </div>
          <p className="mt-2 text-xs text-white/55">
            Unlimited luxury capsules for every holiday, client gift &amp; gala.
          </p>
          <ul className="mt-6 space-y-3 text-xs text-white/80">
            {[
              "Unlimited Luxury Edition Capsules",
              "Full White-Label Brand Studio Access",
              "Unlimited Event RSVPs & Analytics",
              "AI Poetic Note Writer (Gemini + Atelier)",
              "Priority Concierge Templates",
            ].map((f) => (
              <li key={f} className="flex items-center gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[#E5C890]" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            disabled={loadingTier !== null}
            onClick={() => handleCheckout("OCCASIONS_PASS")}
            className="mt-8 w-full rounded-2xl border border-[#D4AF37]/45 bg-[#D4AF37]/12 py-3.5 text-xs font-semibold text-[#F5E0A3] transition hover:bg-[#D4AF37]/20"
          >
            {loadingTier === "OCCASIONS_PASS"
              ? "Activating Pass..."
              : `Get Occasions Pass (${formatPrice(brand.passPriceCents)}/yr)`}
          </button>
        </div>
      </div>
    </div>
  );
}
