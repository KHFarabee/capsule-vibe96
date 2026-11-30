"use client";

import { useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { Sparkles, ArrowRight, RotateCcw } from "lucide-react";
import { playPaperSlide, playRevealChime, playWaxCrack } from "@/lib/audio";

export function HeroInteractiveEnvelope() {
  const [phase, setPhase] = useState<"sealed" | "flap-open" | "card-out">(
    "sealed"
  );

  function handleSealClick() {
    if (phase !== "sealed") return;
    playWaxCrack();
    setPhase("flap-open");

    setTimeout(() => {
      playPaperSlide();
      setPhase("card-out");
    }, 480);

    setTimeout(() => {
      playRevealChime();
      try {
        confetti({
          particleCount: 42,
          spread: 58,
          origin: { y: 0.55 },
          colors: ["#E5C890", "#D4AF37", "#FFF6DC", "#C084FC"],
          scalar: 0.82,
        });
      } catch {
        // ignore
      }
    }, 820);
  }

  return (
    <div className="relative mx-auto w-full max-w-[430px]">
      <div className="pointer-events-none absolute -inset-8 rounded-full bg-[#D4AF37]/15 blur-[70px] animate-pulseGlow" />

      <div className="relative rounded-[2rem] border border-[#E5C890]/25 bg-gradient-to-b from-[#1A1426] to-[#0E0B14] p-6 shadow-[0_32px_90px_rgba(0,0,0,0.65)] sm:p-8">
        <div className="relative z-40 mb-2 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C890]/25 bg-[#D4AF37]/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F5E0A3]">
            <Sparkles className="h-3 w-3" />
            <span>Interactive Preview</span>
          </span>
          {phase !== "sealed" && (
            <button
              type="button"
              onClick={() => setPhase("sealed")}
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/40 px-2.5 py-1 text-[11px] text-white/80 transition hover:border-[#E5C890]/50 hover:text-[#F5E0A3]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Re-seal</span>
            </button>
          )}
        </div>

        {/* Envelope Scene with generous clearance for upward flap + emerging card */}
        <div className="envelope-scene relative pt-28 pb-3">
          <div className="relative mx-auto aspect-[16/11] w-full rounded-2xl border border-[#E5C890]/35 bg-[#0D0914] shadow-2xl">
            {/* LAYER 1: Top Flap (z-30 when closed -> z-[5] once opened behind rising card!) */}
            <div
              className={`envelope-flap absolute inset-x-0 top-0 h-[55%] ${
                phase !== "sealed" ? "is-open" : ""
              } ${phase === "card-out" ? "z-[5]" : "z-30"}`}
            >
              <svg
                viewBox="0 0 360 136"
                className="h-full w-full"
                preserveAspectRatio="none"
              >
                <path
                  d="M2,0 L358,0 L180,130 Z"
                  fill="#291E3B"
                  stroke="rgba(229,200,144,0.38)"
                  strokeWidth="1.2"
                />
              </svg>
            </div>

            {/* LAYER 2 (z-10): Luxury Invitation Card — rises cleanly FROM INSIDE the opaque front pocket */}
            <div
              className={`absolute inset-x-4 bottom-2 top-3 z-10 flex flex-col items-center rounded-xl border border-[#D4AF37]/40 bg-gradient-to-b from-[#FAF5EB] to-[#EFE5D1] px-4 pt-4 pb-6 text-center shadow-xl transition-all duration-700 ease-out ${
                phase === "card-out"
                  ? "-translate-y-[104px] opacity-100"
                  : "translate-y-0 opacity-0 pointer-events-none"
              }`}
            >
              <p className="text-[9px] font-bold uppercase tracking-[0.24em] text-[#B88829]">
                For You · Midnight Velvet
              </p>
              <p className="mt-1 font-serif text-xl font-semibold text-[#1E1815]">
                Two Nights in Paris ✦
              </p>
              <Link
                href="/c/paris-escape-demo"
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#1C1427] px-3.5 py-1.5 text-[11px] font-semibold text-[#F5E0A3] shadow transition hover:brightness-125"
              >
                <span>Open Full Capsule</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {/* LAYER 3 (z-20): Opaque Front Envelope Pocket so the paper physically stays tucked inside */}
            <svg
              viewBox="0 0 360 248"
              className="pointer-events-none absolute inset-0 z-20 h-full w-full rounded-2xl"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="heroSide" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#1E162C" />
                  <stop offset="100%" stopColor="#120D1B" />
                </linearGradient>
                <linearGradient id="heroBottom" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#261C38" />
                  <stop offset="100%" stopColor="#150F20" />
                </linearGradient>
              </defs>
              <path d="M0,0 L152,126 L0,248 Z" fill="url(#heroSide)" />
              <path d="M360,0 L208,126 L360,248 Z" fill="url(#heroSide)" />
              <path
                d="M0,248 L152,126 L180,144 L208,126 L360,248 Z"
                fill="url(#heroBottom)"
              />
              <line
                x1="0"
                y1="248"
                x2="152"
                y2="126"
                stroke="rgba(229,200,144,0.34)"
                strokeWidth="1"
              />
              <line
                x1="360"
                y1="248"
                x2="208"
                y2="126"
                stroke="rgba(229,200,144,0.34)"
                strokeWidth="1"
              />
              <path
                d="M152,126 L180,144 L208,126"
                fill="none"
                stroke="rgba(229,200,144,0.34)"
                strokeWidth="1"
              />
            </svg>

            {/* LAYER 4 (z-40): Interactive Wax Seal Button */}
            <button
              type="button"
              onClick={handleSealClick}
              aria-label="Tap wax seal to preview"
              className={`wax-seal absolute left-1/2 top-[53%] z-40 flex h-[70px] w-[70px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-all duration-300 ${
                phase !== "sealed"
                  ? "scale-125 opacity-0 pointer-events-none"
                  : "hover:scale-110 cursor-pointer"
              }`}
              style={{
                background:
                  "radial-gradient(circle at 32% 30%, #F5E0A3 0%, #C79A3B 58%, #825D16 100%)",
              }}
            >
              <span className="pointer-events-none absolute -inset-2 rounded-full border border-[#F5E0A3]/45 animate-ping opacity-30" />
              <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full border-2 border-[#FFF3D1]/55 font-serif text-xl font-bold text-[#2A1C03]">
                V
              </span>
            </button>

            <span className="pointer-events-none absolute bottom-3 left-4 z-30 font-serif text-[11px] italic text-[#F7EFE0]/60">
              For: Sophia
            </span>
            <span className="pointer-events-none absolute bottom-3 right-4 z-30 text-[9px] uppercase tracking-[0.2em] text-[#E5C890]/55">
              Tap Seal
            </span>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-white/55">
          {phase === "card-out"
            ? "Smooth wax crack & paper glide — click above to unwrap the full gift."
            : "Go ahead — click the gold wax seal above to feel the magic."}
        </p>
      </div>
    </div>
  );
}
