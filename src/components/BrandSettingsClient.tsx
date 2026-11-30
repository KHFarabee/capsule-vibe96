"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Palette, Sparkles } from "lucide-react";
import type { BrandSettingsData } from "@/lib/types";

export function BrandSettingsClient({
  initialBrand,
  isSignedIn,
}: {
  initialBrand: BrandSettingsData;
  isSignedIn: boolean;
}) {
  const router = useRouter();
  const [brandName, setBrandName] = useState(initialBrand.brandName);
  const [studioLabel, setStudioLabel] = useState(initialBrand.studioLabel);
  const [tagline, setTagline] = useState(initialBrand.tagline);
  const [accentColor, setAccentColor] = useState(initialBrand.accentColor);
  const [watermarkCta, setWatermarkCta] = useState(initialBrand.watermarkCta);
  const [luxuryPrice, setLuxuryPrice] = useState(
    (initialBrand.luxuryPriceCents / 100).toFixed(2)
  );
  const [passPrice, setPassPrice] = useState(
    (initialBrand.passPriceCents / 100).toFixed(2)
  );

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaved(false);
    setSaving(true);
    try {
      const res = await fetch("/api/brand", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandName,
          studioLabel,
          tagline,
          accentColor,
          watermarkCta,
          luxuryPriceCents: Math.round(Number(luxuryPrice) * 100),
          passPriceCents: Math.round(Number(passPrice) * 100),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update branding.");
        return;
      }
      setSaved(true);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#F5E0A3]">
          <Palette className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E5C890]">
            White-Label Studio
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#FAF4E8]">
            Customize Your Brand &amp; Pricing Live
          </h1>
        </div>
      </div>

      <p className="mt-3 text-sm text-white/60">
        Rebrand the entire platform instantly without touching code—ideal for
        boutiques, wedding planners, agencies, or launching your own viral
        digital gifting SaaS.
      </p>

      {!isSignedIn && (
        <div className="mt-5 rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4 text-xs text-amber-200">
          Sign in (or use the 1-Click Demo Studio login) to save live brand
          changes.
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="mt-7 space-y-5 rounded-3xl border border-white/10 bg-[#14111A] p-7 shadow-2xl"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
              Platform Brand Name
            </label>
            <input
              type="text"
              required
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/35 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
              Studio Sub-Label
            </label>
            <input
              type="text"
              value={studioLabel}
              onChange={(e) => setStudioLabel(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/35 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
            Hero Tagline
          </label>
          <input
            type="text"
            required
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/35 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
              Viral Footer Watermark CTA
            </label>
            <input
              type="text"
              required
              value={watermarkCta}
              onChange={(e) => setWatermarkCta(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/35 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
              Signature Accent Color
            </label>
            <div className="mt-1.5 flex items-center gap-2.5">
              <input
                type="color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="h-10 w-12 cursor-pointer rounded-lg border border-white/15 bg-transparent"
              />
              <input
                type="text"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="flex-1 rounded-xl border border-white/15 bg-black/35 px-3.5 py-2.5 font-mono text-sm text-white focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
              Luxury Single Price (USD)
            </label>
            <input
              type="number"
              step="0.01"
              min="0.99"
              value={luxuryPrice}
              onChange={(e) => setLuxuryPrice(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/35 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
              Annual Occasions Pass Price (USD)
            </label>
            <input
              type="number"
              step="0.01"
              min="4.99"
              value={passPrice}
              onChange={(e) => setPassPrice(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/35 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
        </div>

        {error && (
          <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
            {error}
          </p>
        )}

        <div className="flex items-center justify-between pt-2">
          {saved ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
              <Check className="h-4 w-4" />
              <span>Brand settings updated live!</span>
            </span>
          ) : (
            <span className="text-xs text-white/45">
              Applies immediately across header, pricing &amp; capsules.
            </span>
          )}

          <button
            type="submit"
            disabled={saving || !isSignedIn}
            className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-xs font-bold text-[#1A1205] shadow-lg transition hover:brightness-110 disabled:opacity-45"
            style={{
              background:
                "linear-gradient(135deg, #F5E0A3 0%, #D4AF37 55%, #B88829 100%)",
            }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{saving ? "Saving..." : "Save White-Label Brand"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
