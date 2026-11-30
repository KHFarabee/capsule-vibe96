"use client";

import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import {
  Check,
  Copy,
  ExternalLink,
  Gift,
  Sparkles,
  Ticket,
  CalendarCheck,
  Heart,
} from "lucide-react";
import type { CapsuleTheme, FoilStyle } from "@/lib/themes";
import { playRevealChime, playScratchTick, playSoftPop } from "@/lib/audio";

interface ScratchOffCardProps {
  theme: CapsuleTheme;
  foil: FoilStyle;
  revealType: string; // GIFT_CODE | TICKET | SECRET_NOTE | EVENT_RSVP
  revealLabel: string;
  revealTitle: string;
  revealValue: string;
  revealSubtitle: string;
  revealCtaUrl?: string;
  capsuleId?: string;
  previewMode?: boolean;
  onRevealed?: () => void;
}

export function ScratchOffCard({
  theme,
  foil,
  revealType,
  revealLabel,
  revealTitle,
  revealValue,
  revealSubtitle,
  revealCtaUrl,
  capsuleId,
  previewMode = false,
  onRevealed,
}: ScratchOffCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const strokeCountRef = useRef(0);

  const [revealed, setRevealed] = useState(false);
  const [scratchPct, setScratchPct] = useState(0);
  const [copied, setCopied] = useState(false);

  // RSVP State (for EVENT_RSVP revealType)
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpEmail, setRsvpEmail] = useState("");
  const [rsvpStatus, setRsvpStatus] = useState<
    "ATTENDING" | "MAYBE" | "DECLINED"
  >("ATTENDING");
  const [rsvpGuests, setRsvpGuests] = useState(1);
  const [rsvpNote, setRsvpNote] = useState("");
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpSaved, setRsvpSaved] = useState(false);

  // Paint metallic brushed foil canvas
  useEffect(() => {
    if (revealed) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const paintFoil = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(260, Math.floor(rect.width));
      const height = Math.max(195, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.scale(dpr, dpr);
      ctx.globalCompositeOperation = "source-over";

      // Metallic multi-stop gradient
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, foil.stops[0]);
      grad.addColorStop(0.32, foil.stops[1]);
      grad.addColorStop(0.65, foil.stops[2]);
      grad.addColorStop(1, foil.stops[3]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Subtle brushed metallic micro-lines
      ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
      ctx.lineWidth = 1;
      for (let i = -height; i < width + height; i += 6) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i - height * 0.4, height);
        ctx.stroke();
      }

      // Fine sparkle speckles
      for (let i = 0; i < 95; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const r = Math.random() * 1.4;
        ctx.fillStyle =
          i % 2 === 0
            ? "rgba(255, 255, 255, 0.35)"
            : "rgba(0, 0, 0, 0.08)";
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Inner decorative frame
      ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 1.25;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(12, 12, width - 24, height - 24);
      ctx.setLineDash([]);

      // Foil embossed prompt
      ctx.fillStyle = foil.textColor;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "600 11px system-ui, -apple-system, sans-serif";
      ctx.fillText("✦  SCRATCH WITH FINGER OR MOUSE  ✦", width / 2, height / 2 - 14);

      ctx.font = "italic 600 20px Georgia, serif";
      const label =
        revealLabel.length > 36
          ? revealLabel.slice(0, 34) + "…"
          : revealLabel || "Reveal your surprise";
      ctx.fillText(label, width / 2, height / 2 + 12);
    };

    paintFoil();
    const ro = new ResizeObserver(() => {
      if (!isDrawingRef.current && strokeCountRef.current === 0) {
        paintFoil();
      }
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, [foil, revealLabel, revealed]);

  function triggerFullReveal() {
    if (revealed) return;
    setRevealed(true);
    setScratchPct(100);
    playRevealChime();

    try {
      confetti({
        particleCount: 70,
        spread: 72,
        origin: { y: 0.65 },
        colors: theme.confettiColors,
        scalar: 0.9,
      });
    } catch {
      // Ignore confetti error in non-DOM envs
    }

    onRevealed?.();
  }

  function scratchAt(clientX: number, clientY: number) {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    const radius = 26 * (scaleX || 1);
    const radGrad = ctx.createRadialGradient(x, y, radius * 0.25, x, y, radius);
    radGrad.addColorStop(0, "rgba(0,0,0,1)");
    radGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = radGrad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    playScratchTick();
    strokeCountRef.current += 1;

    // Sample cleared pixels every 8 strokes
    if (strokeCountRef.current % 8 === 0) {
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      const step = 48; // Fast sparse sampling
      let total = 0;
      for (let i = 3; i < imgData.length; i += 4 * step) {
        total++;
        if (imgData[i] < 120) cleared++;
      }
      const pct = Math.round((cleared / Math.max(total, 1)) * 100);
      setScratchPct(pct);
      if (pct >= 42) {
        triggerFullReveal();
      }
    }
  }

  async function handleCopyCode() {
    if (!revealValue) return;
    try {
      await navigator.clipboard.writeText(revealValue);
      playSoftPop();
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  }

  async function handleRsvpSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!rsvpName.trim() || previewMode) {
      if (previewMode) {
        playSoftPop();
        setRsvpSaved(true);
      }
      return;
    }
    setRsvpSubmitting(true);
    try {
      const res = await fetch(`/api/capsules/${capsuleId}/interact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "rsvp",
          guestName: rsvpName,
          guestEmail: rsvpEmail,
          status: rsvpStatus,
          guests: rsvpGuests,
          note: rsvpNote,
        }),
      });
      if (res.ok) {
        playSoftPop();
        setRsvpSaved(true);
      }
    } finally {
      setRsvpSubmitting(false);
    }
  }

  const RevealIcon =
    revealType === "TICKET"
      ? Ticket
      : revealType === "EVENT_RSVP"
      ? CalendarCheck
      : revealType === "SECRET_NOTE"
      ? Heart
      : Gift;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <div
          className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em]"
          style={{ color: theme.accent }}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{revealed ? "Unveiled" : "Foil Reveal"}</span>
        </div>
        {!revealed && (
          <button
            type="button"
            onClick={triggerFullReveal}
            className="text-[11px] underline underline-offset-4 opacity-60 transition hover:opacity-100"
            style={{ color: theme.cardText }}
          >
            {scratchPct > 5 ? `${scratchPct}% — Reveal All` : "Tap to Reveal"}
          </button>
        )}
      </div>

      <div
        ref={containerRef}
        className="relative min-h-[210px] overflow-hidden rounded-2xl border shadow-inner select-none"
        style={{
          borderColor: theme.cardBorder,
          background: theme.accentSoft,
        }}
      >
        {/* UNDERNEATH REVEALED CONTENT */}
        <div className="flex min-h-[210px] flex-col items-center justify-center p-6 text-center">
          <div
            className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border"
            style={{
              borderColor: theme.cardBorder,
              backgroundColor: theme.isDark
                ? "rgba(255,255,255,0.06)"
                : "rgba(255,255,255,0.7)",
              color: theme.accent,
            }}
          >
            <RevealIcon className="h-5 w-5" />
          </div>

          <p
            className="text-[11px] font-semibold uppercase tracking-[0.22em]"
            style={{ color: theme.cardMuted }}
          >
            {revealTitle || "Your Private Surprise"}
          </p>

          {revealType === "GIFT_CODE" && (
            <>
              <div
                className="mt-3 flex items-center gap-2 rounded-xl border px-4 py-2.5 font-mono text-lg font-bold tracking-[0.16em]"
                style={{
                  borderColor: theme.cardBorder,
                  background: theme.isDark
                    ? "rgba(0,0,0,0.28)"
                    : "rgba(255,255,255,0.85)",
                  color: theme.cardText,
                }}
              >
                <span>{revealValue || "LUXE-2026-GIFT"}</span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="ml-1 rounded-lg p-1.5 transition hover:bg-black/10"
                  title="Copy gift code"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-4 w-4 opacity-70" />
                  )}
                </button>
              </div>
              {revealSubtitle && (
                <p
                  className="mt-2.5 text-xs"
                  style={{ color: theme.cardMuted }}
                >
                  {revealSubtitle}
                </p>
              )}
              {revealCtaUrl && (
                <a
                  href={revealCtaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition hover:brightness-110"
                  style={{
                    backgroundColor: theme.accent,
                    color: "#1B1306",
                  }}
                >
                  <span>Redeem Gift</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </>
          )}

          {revealType === "TICKET" && (
            <div className="mt-2 w-full max-w-sm">
              <p
                className="font-serif text-2xl font-semibold leading-snug"
                style={{ color: theme.cardText }}
              >
                {revealValue || "Weekend Escape to Paris"}
              </p>
              <div
                className="my-3 border-t border-dashed"
                style={{ borderColor: theme.cardBorder }}
              />
              <p
                className="text-xs font-medium tracking-wide"
                style={{ color: theme.cardMuted }}
              >
                {revealSubtitle || "First Class · Boarding Pass Included"}
              </p>
              {/* Decorative boarding pass barcode */}
              <div className="mx-auto mt-3 flex h-6 w-40 items-end justify-center gap-[2px] opacity-40">
                {[3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 3, 1].map(
                  (w, i) => (
                    <span
                      key={i}
                      style={{
                        width: `${w}px`,
                        height: `${65 + ((i * 13) % 35)}%`,
                        backgroundColor: theme.cardText,
                      }}
                    />
                  )
                )}
              </div>
            </div>
          )}

          {revealType === "SECRET_NOTE" && (
            <div className="mt-2 max-w-sm">
              <p
                className="font-serif text-2xl italic font-medium leading-relaxed"
                style={{ color: theme.cardText }}
              >
                &ldquo;{revealValue || "Meet me on the rooftop at sunset."}&rdquo;
              </p>
              {revealSubtitle && (
                <p
                  className="mt-2.5 text-xs"
                  style={{ color: theme.cardMuted }}
                >
                  {revealSubtitle}
                </p>
              )}
            </div>
          )}

          {revealType === "EVENT_RSVP" && (
            <div className="mt-2 w-full max-w-sm space-y-3">
              <p
                className="font-serif text-xl font-semibold"
                style={{ color: theme.cardText }}
              >
                {revealValue || "Saturday · 7:30 PM · Grand Conservatory"}
              </p>
              {revealSubtitle && (
                <p className="text-xs" style={{ color: theme.cardMuted }}>
                  {revealSubtitle}
                </p>
              )}
              {revealed && (
                <div
                  className="mt-3 rounded-xl border p-3.5 text-left"
                  style={{
                    borderColor: theme.cardBorder,
                    background: theme.isDark
                      ? "rgba(0,0,0,0.22)"
                      : "rgba(255,255,255,0.72)",
                  }}
                >
                  {rsvpSaved ? (
                    <div className="py-2 text-center">
                      <p
                        className="font-serif text-lg font-semibold"
                        style={{ color: theme.cardText }}
                      >
                        RSVP Received ✦
                      </p>
                      <p
                        className="mt-1 text-xs"
                        style={{ color: theme.cardMuted }}
                      >
                        We can&apos;t wait to celebrate with you, {rsvpName || "friend"}.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleRsvpSubmit} className="space-y-2.5">
                      <input
                        type="text"
                        required
                        placeholder="Your full name"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        className="w-full rounded-lg border border-black/15 bg-white/80 px-3 py-1.5 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none"
                      />
                      <div className="grid grid-cols-3 gap-1.5">
                        {(
                          [
                            ["ATTENDING", "Attending"],
                            ["MAYBE", "Maybe"],
                            ["DECLINED", "Can't Make It"],
                          ] as const
                        ).map(([val, lbl]) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setRsvpStatus(val)}
                            className="rounded-lg border px-2 py-1.5 text-[11px] font-medium transition"
                            style={{
                              borderColor:
                                rsvpStatus === val
                                  ? theme.accent
                                  : "rgba(0,0,0,0.12)",
                              backgroundColor:
                                rsvpStatus === val
                                  ? theme.accent
                                  : "rgba(255,255,255,0.6)",
                              color: rsvpStatus === val ? "#1B1306" : "#3F3A36",
                            }}
                          >
                            {lbl}
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="email"
                          placeholder="Email (optional)"
                          value={rsvpEmail}
                          onChange={(e) => setRsvpEmail(e.target.value)}
                          className="flex-1 rounded-lg border border-black/15 bg-white/80 px-3 py-1.5 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none"
                        />
                        <select
                          value={rsvpGuests}
                          onChange={(e) =>
                            setRsvpGuests(Number(e.target.value))
                          }
                          className="rounded-lg border border-black/15 bg-white/80 px-2 py-1.5 text-xs text-stone-900"
                        >
                          {[1, 2, 3, 4].map((n) => (
                            <option key={n} value={n}>
                              {n} {n === 1 ? "Guest" : "Guests"}
                            </option>
                          ))}
                        </select>
                      </div>
                      <input
                        type="text"
                        placeholder="Dietary note or song request (optional)"
                        value={rsvpNote}
                        onChange={(e) => setRsvpNote(e.target.value)}
                        className="w-full rounded-lg border border-black/15 bg-white/80 px-3 py-1.5 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={rsvpSubmitting}
                        className="w-full rounded-lg py-2 text-xs font-semibold transition hover:brightness-110"
                        style={{
                          backgroundColor: theme.accent,
                          color: "#1B1306",
                        }}
                      >
                        {rsvpSubmitting ? "Sending RSVP..." : "Confirm RSVP"}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* SCRATCH-OFF METALLIC FOIL CANVAS OVERLAY */}
        {!revealed && (
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              isDrawingRef.current = true;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!isDrawingRef.current) return;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              isDrawingRef.current = false;
            }}
            onPointerCancel={() => {
              isDrawingRef.current = false;
            }}
            className="absolute inset-0 h-full w-full cursor-crosshair touch-none transition-opacity duration-500"
          />
        )}
      </div>
    </div>
  );
}
