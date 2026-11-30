"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import {
  Lock,
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  Send,
  Mic,
  Play,
  Pause,
  Clock,
  ArrowRight,
  Check,
  ShieldCheck,
} from "lucide-react";
import type { BrandSettingsData, CapsuleData } from "@/lib/types";
import {
  getFoilStyle,
  getTheme,
  type SoundscapeId,
} from "@/lib/themes";
import {
  AmbientPlayer,
  playPaperSlide,
  playSoftPop,
  playWaxCrack,
} from "@/lib/audio";
import { ScratchOffCard } from "./ScratchOffCard";
import { PolaroidStack } from "./PolaroidStack";
import { AmbientParticles } from "./AmbientParticles";

interface CapsuleExperienceProps {
  capsule: CapsuleData;
  brand: BrandSettingsData;
  previewMode?: boolean;
  compact?: boolean;
  initialStage?: "sealed" | "opened";
}

const REACTION_EMOJIS = ["🥹", "😭", "❤️", "🥂", "✨", "🎉"];

export function CapsuleExperience({
  capsule: initialCapsule,
  brand,
  previewMode = false,
  compact = false,
  initialStage = "sealed",
}: CapsuleExperienceProps) {
  // Hydrates with unlocked server payload when passcode/time-lock opens
  const [liveCapsule, setLiveCapsule] = useState<CapsuleData>(initialCapsule);
  useEffect(() => {
    setLiveCapsule(initialCapsule);
  }, [initialCapsule]);

  const capsule = previewMode ? initialCapsule : liveCapsule;
  const theme = useMemo(() => getTheme(capsule.theme), [capsule.theme]);
  const foil = useMemo(
    () => getFoilStyle(capsule.foilStyle),
    [capsule.foilStyle]
  );

  const isFutureLocked = useMemo(() => {
    if (previewMode || !capsule.unlockAt) return false;
    return new Date(capsule.unlockAt).getTime() > Date.now();
  }, [capsule.unlockAt, previewMode]);

  const [countdownText, setCountdownText] = useState("");
  const [timeUnlocked, setTimeUnlocked] = useState(false);

  const [passcodeInput, setPasscodeInput] = useState("");
  const [passcodeError, setPasscodeError] = useState("");
  const [passcodeUnlocked, setPasscodeUnlocked] = useState(
    !capsule.hasPasscode || previewMode
  );
  const [verifyingPass, setVerifyingPass] = useState(false);

  const [stage, setStage] = useState<
    "sealed" | "flap-open" | "letter-rise" | "opened"
  >(initialStage);
  useEffect(() => {
    if (previewMode) {
      setStage(initialStage);
    }
  }, [initialStage, previewMode]);

  const [soundOn, setSoundOn] = useState(false);
  const ambientRef = useRef<AmbientPlayer | null>(null);

  // Subtle 3D Envelope pointer tilt & sheen
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  // Voice Note Player
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const [voicePlaying, setVoicePlaying] = useState(false);

  // Reaction State
  const [selectedEmoji, setSelectedEmoji] = useState("🥹");
  const [reactionNote, setReactionNote] = useState("");
  const [reactionSent, setReactionSent] = useState(false);
  const [sendingReaction, setSendingReaction] = useState(false);

  useEffect(() => {
    ambientRef.current = new AmbientPlayer();
    return () => {
      ambientRef.current?.stop();
    };
  }, []);

  // Countdown tick if scheduled for the future
  useEffect(() => {
    if (!isFutureLocked || timeUnlocked || !capsule.unlockAt) return;
    const target = new Date(capsule.unlockAt).getTime();
    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        setTimeUnlocked(true);
        // Fetch unlocked content from server once timer expires
        if (!capsule.hasPasscode) {
          fetch(`/api/capsules/${capsule.id}/interact`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "open" }),
          })
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => {
              if (d?.capsule) setLiveCapsule(d.capsule);
            })
            .catch(() => {});
        }
        return;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setCountdownText(
        `${d > 0 ? `${d}d ` : ""}${String(h).padStart(2, "0")}h ${String(
          m
        ).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`
      );
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [isFutureLocked, timeUnlocked, capsule.unlockAt, capsule.hasPasscode, capsule.id]);

  function toggleAmbient() {
    if (soundOn) {
      ambientRef.current?.stop();
      setSoundOn(false);
    } else {
      ambientRef.current?.start(capsule.soundscape as SoundscapeId);
      setSoundOn(true);
    }
  }

  async function handlePasscodeSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPasscodeError("");
    setVerifyingPass(true);
    try {
      const res = await fetch(`/api/capsules/${capsule.id}/interact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "open", passcode: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPasscodeError(data.error || "Incorrect passphrase");
        return;
      }
      if (data.capsule) {
        setLiveCapsule(data.capsule);
      }
      playSoftPop();
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(14);
      }
      setPasscodeUnlocked(true);
    } finally {
      setVerifyingPass(false);
    }
  }

  async function handleBreakSeal() {
    if (stage !== "sealed") return;

    playWaxCrack();
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate([16, 40, 12]);
    }
    // Beat 1: Pop seal & swing top flap open cleanly before letter moves
    setStage("flap-open");

    // Micro golden sparkle burst right from the seal
    try {
      confetti({
        particleCount: 24,
        spread: 52,
        startVelocity: 22,
        origin: { y: 0.54 },
        colors: theme.confettiColors,
        scalar: 0.65,
      });
    } catch {
      // ignore
    }

    // Log open event in live mode (and hydrate content if not already unlocked)
    if (!previewMode && !capsule.hasPasscode) {
      fetch(`/api/capsules/${capsule.id}/interact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "open" }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.capsule) setLiveCapsule(d.capsule);
        })
        .catch(() => {});
    }

    if (capsule.soundscape !== "silent") {
      ambientRef.current?.start(capsule.soundscape as SoundscapeId);
      setSoundOn(true);
    }

    // Beat 2: Flap is fully open behind the letter -> glide paper cleanly out of pocket
    setTimeout(() => {
      playPaperSlide();
      setStage("letter-rise");
    }, 520);

    // Beat 3: Transition into full unfolded keepsake letter
    setTimeout(() => {
      setStage("opened");
    }, 1320);
  }

  function handleReplay() {
    ambientRef.current?.stop();
    setSoundOn(false);
    setStage("sealed");
  }

  function handleScratchRevealed() {
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate([20, 40, 30]);
    }
    if (previewMode) return;
    fetch(`/api/capsules/${capsule.id}/interact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "scratch" }),
    }).catch(() => {});
  }

  async function handleSendReaction(e: React.FormEvent) {
    e.preventDefault();
    if (!reactionNote.trim()) return;
    if (previewMode) {
      playSoftPop();
      setReactionSent(true);
      return;
    }

    setSendingReaction(true);
    try {
      const res = await fetch(`/api/capsules/${capsule.id}/interact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "react",
          senderName: capsule.recipientName,
          emoji: selectedEmoji,
          note: reactionNote,
        }),
      });
      if (res.ok) {
        playSoftPop();
        setReactionSent(true);
      }
    } finally {
      setSendingReaction(false);
    }
  }

  function toggleVoiceNote() {
    const el = audioElRef.current;
    if (!el) return;
    if (voicePlaying) {
      el.pause();
      setVoicePlaying(false);
    } else {
      el.play().catch(() => {});
      setVoicePlaying(true);
    }
  }

  function handleEnvelopePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || stage !== "sealed") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 11,
      ry: (px - 0.5) * 12,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  }

  const showTimeLock = isFutureLocked && !timeUnlocked;

  return (
    <div
      className={`relative overflow-hidden paper-grain ${
        compact
          ? "min-h-[600px] rounded-3xl"
          : "min-h-[100dvh] pb-[env(safe-area-inset-bottom)]"
      }`}
      style={{ background: theme.stageBg }}
    >
      {/* Living Atmospheric Gold/Theme Particle Canvas */}
      <AmbientParticles
        color={theme.accent}
        secondaryColor={theme.confettiColors[0] || "#FFF6DC"}
        count={compact ? 18 : 34}
      />

      {/* Ambient Glowing Aura */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/4 h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[120px] animate-pulseGlow"
        style={{ backgroundColor: theme.stageGlow }}
      />

      {/* Top Floating Controls */}
      <div className="relative z-20 flex items-center justify-between px-4 pt-4 sm:px-5 sm:pt-5">
        <div
          className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-medium tracking-[0.16em] uppercase backdrop-blur-md"
          style={{
            borderColor: theme.envelopeBorder,
            color: theme.envelopeText,
            backgroundColor: theme.isDark
              ? "rgba(0,0,0,0.28)"
              : "rgba(255,255,255,0.48)",
          }}
        >
          <Sparkles className="h-3 w-3" style={{ color: theme.accent }} />
          <span>{capsule.occasion}</span>
        </div>

        <div className="flex items-center gap-2">
          {stage === "opened" && (
            <button
              type="button"
              onClick={handleReplay}
              title="Replay unwrapping"
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium backdrop-blur-md transition hover:scale-105"
              style={{
                borderColor: theme.envelopeBorder,
                color: theme.envelopeText,
                backgroundColor: theme.isDark
                  ? "rgba(0,0,0,0.3)"
                  : "rgba(255,255,255,0.52)",
              }}
            >
              <RotateCcw className="h-3 w-3" />
              <span className="hidden sm:inline">Replay</span>
            </button>
          )}
          {capsule.soundscape !== "silent" && (
            <button
              type="button"
              onClick={toggleAmbient}
              title={soundOn ? "Mute ambient music" : "Play ambient music"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition hover:scale-105"
              style={{
                borderColor: theme.envelopeBorder,
                color: theme.envelopeText,
                backgroundColor: theme.isDark
                  ? "rgba(0,0,0,0.3)"
                  : "rgba(255,255,255,0.52)",
              }}
            >
              {soundOn ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 opacity-60" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* TIME-LOCKED GATE */}
      {showTimeLock && (
        <div className="relative z-10 mx-auto flex min-h-[75dvh] max-w-md flex-col items-center justify-center px-6 text-center">
          <div
            className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border shadow-xl"
            style={{
              borderColor: theme.envelopeBorder,
              background: theme.envelopeBody,
              color: theme.accent,
            }}
          >
            <Clock className="h-7 w-7" />
          </div>
          <p
            className="text-xs font-semibold uppercase tracking-[0.25em]"
            style={{ color: theme.accent }}
          >
            Scheduled Capsule for {capsule.recipientName}
          </p>
          <h1
            className="mt-3 font-serif text-4xl font-semibold"
            style={{ color: theme.envelopeText }}
          >
            Sealed Until the Moment Arrives
          </h1>
          <div
            className="mt-6 rounded-2xl border px-7 py-4 font-mono text-2xl font-bold tracking-widest backdrop-blur-md"
            style={{
              borderColor: theme.envelopeBorder,
              color: theme.envelopeText,
              background: theme.isDark
                ? "rgba(0,0,0,0.35)"
                : "rgba(255,255,255,0.55)",
            }}
          >
            {countdownText || "Counting down..."}
          </div>
          <p
            className="mt-4 flex items-center gap-1.5 text-xs opacity-70"
            style={{ color: theme.envelopeText }}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Server-sealed by {capsule.senderName} until unlock time</span>
          </p>
        </div>
      )}

      {/* PASSCODE LOCK GATE */}
      {!showTimeLock && !passcodeUnlocked && (
        <div className="relative z-10 mx-auto flex min-h-[75dvh] max-w-sm flex-col items-center justify-center px-6 text-center">
          <div
            className="w-full rounded-3xl border p-7 shadow-2xl backdrop-blur-xl"
            style={{
              borderColor: theme.envelopeBorder,
              background: theme.envelopeBody,
            }}
          >
            <div
              className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border"
              style={{
                borderColor: theme.envelopeBorder,
                color: theme.accent,
              }}
            >
              <Lock className="h-5 w-5" />
            </div>
            <p
              className="text-[11px] uppercase tracking-[0.22em]"
              style={{ color: theme.accent }}
            >
              Encrypted Private Capsule
            </p>
            <h1
              className="mt-2 font-serif text-3xl font-semibold"
              style={{ color: theme.envelopeText }}
            >
              For {capsule.recipientName}
            </h1>
            <p
              className="mt-2 text-xs opacity-75"
              style={{ color: theme.envelopeText }}
            >
              {capsule.senderName} sealed this capsule with a secret passphrase.
            </p>

            <form onSubmit={handlePasscodeSubmit} className="mt-5 space-y-3">
              <input
                type="password"
                required
                autoComplete="off"
                placeholder="Enter secret passphrase..."
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-black/25 px-4 py-2.5 text-center text-sm text-white placeholder:text-white/40 focus:border-[#D4AF37] focus:outline-none"
              />
              {passcodeError && (
                <p className="text-xs text-rose-400">{passcodeError}</p>
              )}
              <button
                type="submit"
                disabled={verifyingPass}
                className="w-full rounded-xl py-2.5 text-xs font-semibold uppercase tracking-widest transition hover:brightness-110"
                style={{ backgroundColor: theme.accent, color: "#1A1205" }}
              >
                {verifyingPass ? "Verifying..." : "Unlock Envelope"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* STAGE 1 & 1.5: SEALED 3D WAX ENVELOPE WITH SPECULAR TILT */}
      {!showTimeLock && passcodeUnlocked && stage !== "opened" && (
        <div
          className={`relative z-10 mx-auto flex flex-col items-center justify-center px-5 text-center ${
            compact ? "min-h-[540px] py-8" : "min-h-[82dvh] py-10"
          }`}
        >
          <p
            className="text-[11px] font-semibold uppercase tracking-[0.28em] opacity-80"
            style={{ color: theme.accent }}
          >
            A Private Capsule Awaits
          </p>
          <h1
            className="mt-2.5 font-serif text-4xl font-semibold tracking-tight sm:text-5xl"
            style={{ color: theme.envelopeText }}
          >
            For {capsule.recipientName}
          </h1>
          <p
            className="mt-1.5 text-sm opacity-70"
            style={{ color: theme.envelopeText }}
          >
            Hand-sealed by {capsule.senderName}
          </p>

          {/* 3D INTERACTIVE TILT ENVELOPE (Physically layered: Back Wall -> Open Flap -> Rising Paper -> Opaque Front Pocket -> Wax Seal) */}
          <div className="envelope-scene relative mt-14 w-full max-w-[360px]">
            <div
              onPointerMove={handleEnvelopePointerMove}
              onPointerLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })}
              className="relative mx-auto aspect-[16/11] w-full rounded-2xl border shadow-[0_28px_70px_rgba(0,0,0,0.48)] transition-transform duration-300 ease-out"
              style={{
                background: theme.isDark ? "#0D0914" : "#D9CCB6",
                borderColor: theme.envelopeBorder,
                transform:
                  stage === "sealed"
                    ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
                    : "rotateX(0deg) rotateY(0deg)",
              }}
            >
              {/* LAYER 1 (z-[5] once open, z-30 while sealed): Top Animated Flap */}
              <div
                className={`envelope-flap absolute inset-x-0 top-0 h-[56%] ${
                  stage !== "sealed" ? "is-open" : ""
                } ${stage === "letter-rise" ? "z-[5]" : "z-30"}`}
              >
                <svg
                  viewBox="0 0 360 138"
                  className="h-full w-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.22)]"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient
                      id={`flapGrad-${capsule.theme}`}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor={theme.isDark ? "#2C223B" : "#FFFDF8"}
                        stopOpacity="1"
                      />
                      <stop
                        offset="100%"
                        stopColor={theme.isDark ? "#171122" : "#E8DCC7"}
                        stopOpacity="1"
                      />
                    </linearGradient>
                  </defs>
                  <path
                    d="M2,0 L358,0 L180,132 Z"
                    fill={`url(#flapGrad-${capsule.theme})`}
                    stroke={theme.envelopeBorder}
                    strokeWidth="1.2"
                  />
                </svg>
              </div>

              {/* LAYER 2 (z-10): Inner Rising Letter Card — sits BEHIND opaque front pocket and IN FRONT of opened flap */}
              <div
                className={`letter-rise pointer-events-none absolute inset-x-5 bottom-3 top-4 z-10 rounded-xl border p-4 text-left shadow-xl ${
                  stage === "letter-rise"
                    ? "is-risen opacity-100"
                    : "translate-y-0 opacity-0"
                }`}
                style={{
                  background: theme.cardBg,
                  borderColor: theme.cardBorder,
                }}
              >
                <p
                  className="text-[9px] font-semibold uppercase tracking-[0.22em]"
                  style={{ color: theme.accent }}
                >
                  {capsule.occasion}
                </p>
                <p
                  className="mt-1 font-serif text-lg font-semibold leading-tight"
                  style={{ color: theme.cardText }}
                >
                  {capsule.headline}
                </p>
                <div
                  className="mt-2 h-[1px] w-10"
                  style={{ backgroundColor: theme.cardBorder }}
                />
              </div>

              {/* LAYER 3 (z-20): Opaque Front Envelope Pocket (Side & Bottom Folds hide lower portion of rising paper!) */}
              <svg
                viewBox="0 0 360 248"
                className="pointer-events-none absolute inset-0 z-20 h-full w-full rounded-2xl"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient
                    id={`pocketSide-${capsule.theme}`}
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="1"
                  >
                    <stop offset="0%" stopColor={theme.swatch[0]} />
                    <stop
                      offset="100%"
                      stopColor={theme.isDark ? "#120D1A" : "#E4D7C2"}
                    />
                  </linearGradient>
                  <linearGradient
                    id={`pocketBottom-${capsule.theme}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor={theme.isDark ? "#231A31" : "#F6EFE2"}
                    />
                    <stop offset="100%" stopColor={theme.swatch[0]} />
                  </linearGradient>
                </defs>
                {/* Left opaque fold */}
                <path
                  d="M0,0 L152,126 L0,248 Z"
                  fill={`url(#pocketSide-${capsule.theme})`}
                />
                {/* Right opaque fold */}
                <path
                  d="M360,0 L208,126 L360,248 Z"
                  fill={`url(#pocketSide-${capsule.theme})`}
                />
                {/* Bottom opaque pocket triangle */}
                <path
                  d="M0,248 L152,126 L180,144 L208,126 L360,248 Z"
                  fill={`url(#pocketBottom-${capsule.theme})`}
                />
                {/* Crisp fold crease seams */}
                <line
                  x1="0"
                  y1="248"
                  x2="152"
                  y2="126"
                  stroke={theme.envelopeBorder}
                  strokeWidth="1"
                />
                <line
                  x1="360"
                  y1="248"
                  x2="208"
                  y2="126"
                  stroke={theme.envelopeBorder}
                  strokeWidth="1"
                />
                <path
                  d="M152,126 L180,144 L208,126"
                  fill="none"
                  stroke={theme.envelopeBorder}
                  strokeWidth="1"
                />
              </svg>

              {/* Specular light sheen over front pocket */}
              <div
                className="pointer-events-none absolute inset-0 z-[25] rounded-2xl transition-opacity duration-300"
                style={{
                  background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,245,220,0.12) 0%, transparent 56%)`,
                }}
              />

              {/* LAYER 4 (z-40): Embossed Interactive Wax Seal Button */}
              <button
                type="button"
                onClick={handleBreakSeal}
                aria-label="Break wax seal and open capsule"
                className={`wax-seal group absolute left-1/2 top-[53%] z-40 flex h-[78px] w-[78px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-all duration-300 ${
                  stage !== "sealed"
                    ? "scale-125 opacity-0 pointer-events-none"
                    : "hover:scale-110 cursor-pointer"
                }`}
                style={{ background: theme.waxBg }}
              >
                <span
                  className="pointer-events-none absolute -inset-2.5 rounded-full border animate-ping opacity-25"
                  style={{ borderColor: theme.accent }}
                />
                <span
                  className="flex h-[58px] w-[58px] items-center justify-center rounded-full border-2 font-serif text-2xl font-bold tracking-wider"
                  style={{
                    borderColor: theme.waxRing,
                    color: theme.waxText,
                  }}
                >
                  {capsule.waxMonogram || "V"}
                </span>
              </button>

              {/* Corner embossing on front pocket */}
              <div
                className="pointer-events-none absolute bottom-3.5 left-4 z-30 font-serif text-[11px] italic opacity-60"
                style={{ color: theme.envelopeText }}
              >
                To: {capsule.recipientName}
              </div>
              <div
                className="pointer-events-none absolute bottom-3.5 right-4 z-30 text-[10px] uppercase tracking-[0.2em] opacity-50"
                style={{ color: theme.envelopeText }}
              >
                {capsule.isLuxury ? "Luxury Edition" : "Private Seal"}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleBreakSeal}
            className="mt-8 inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-medium tracking-[0.16em] uppercase transition hover:scale-105 active:scale-95"
            style={{
              borderColor: theme.envelopeBorder,
              color: theme.envelopeText,
              backgroundColor: theme.isDark
                ? "rgba(255,255,255,0.06)"
                : "rgba(255,255,255,0.58)",
            }}
          >
            <Sparkles className="h-3.5 w-3.5" style={{ color: theme.accent }} />
            <span>Tap the Wax Seal to Unwrap</span>
          </button>
        </div>
      )}

      {/* STAGE 2: UNFOLDED LUXURY EDITORIAL EXPERIENCE */}
      {!showTimeLock && passcodeUnlocked && stage === "opened" && (
        <div
          className={`relative z-10 mx-auto max-w-xl px-4 pb-16 pt-6 animate-fadeUp ${
            compact ? "px-3 pb-8 pt-3" : ""
          }`}
        >
          <article
            className="rounded-3xl border p-6 shadow-[0_28px_70px_rgba(0,0,0,0.42)] sm:p-9"
            style={{
              background: theme.cardBg,
              borderColor: theme.cardBorder,
              color: theme.cardText,
            }}
          >
            {/* Header Ornament */}
            <div className="flex flex-col items-center text-center">
              <span
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border font-serif text-base font-bold"
                style={{
                  borderColor: theme.cardBorder,
                  background: theme.accentSoft,
                  color: theme.accent,
                }}
              >
                {capsule.waxMonogram || "V"}
              </span>
              <p
                className="mt-3 text-[11px] font-semibold uppercase tracking-[0.24em]"
                style={{ color: theme.accent }}
              >
                For {capsule.recipientName} · {capsule.occasion}
              </p>
              <h1
                className="mt-2 font-serif text-3xl font-semibold leading-tight sm:text-4xl"
                style={{ color: theme.cardText }}
              >
                {capsule.headline}
              </h1>
              <div
                className="mt-4 h-[1px] w-16"
                style={{ backgroundColor: theme.cardBorder }}
              />
            </div>

            {/* Letter Body */}
            <div
              className="mt-6 space-y-4 whitespace-pre-line font-serif text-[18px] leading-[1.75]"
              style={{ color: theme.cardText }}
            >
              {capsule.message}
            </div>

            {/* Handwritten Signature */}
            {capsule.signature && (
              <p
                className="mt-6 text-right font-hand text-3xl"
                style={{ color: theme.accent }}
              >
                {capsule.signature}
              </p>
            )}

            {/* Optional Voice Note Player */}
            {capsule.voiceNoteData && (
              <div
                className="mt-6 flex items-center gap-3.5 rounded-2xl border p-3.5"
                style={{
                  borderColor: theme.cardBorder,
                  background: theme.accentSoft,
                }}
              >
                <button
                  type="button"
                  onClick={toggleVoiceNote}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow transition hover:scale-105"
                  style={{ backgroundColor: theme.accent, color: "#1A1205" }}
                >
                  {voicePlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4 ml-0.5" />
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    <Mic
                      className="h-3.5 w-3.5"
                      style={{ color: theme.accent }}
                    />
                    <span>Voice Note from {capsule.senderName}</span>
                  </div>
                  <div className="mt-1.5 flex h-4 items-center gap-[3px]">
                    {[4, 9, 14, 7, 15, 11, 6, 13, 16, 8, 12, 6, 10, 14, 7, 5, 11, 8].map(
                      (h, i) => (
                        <span
                          key={i}
                          className={`w-[3px] rounded-full transition-all ${
                            voicePlaying ? "animate-pulse" : "opacity-60"
                          }`}
                          style={{
                            height: `${h}px`,
                            backgroundColor: theme.accent,
                          }}
                        />
                      )
                    )}
                  </div>
                </div>
                <audio
                  ref={audioElRef}
                  src={capsule.voiceNoteData}
                  onEnded={() => setVoicePlaying(false)}
                  className="hidden"
                />
              </div>
            )}

            {/* Polaroid Memory Stack */}
            {capsule.photos && capsule.photos.length > 0 && (
              <PolaroidStack photos={capsule.photos} theme={theme} />
            )}

            {/* Divider */}
            <div
              className="my-7 border-t border-dashed"
              style={{ borderColor: theme.cardBorder }}
            />

            {/* Interactive Metallic Scratch-Off Reveal */}
            <ScratchOffCard
              theme={theme}
              foil={foil}
              revealType={capsule.revealType}
              revealLabel={capsule.revealLabel}
              revealTitle={capsule.revealTitle}
              revealValue={capsule.revealValue}
              revealSubtitle={capsule.revealSubtitle}
              revealCtaUrl={capsule.revealCtaUrl}
              capsuleId={capsule.id}
              previewMode={previewMode}
              onRevealed={handleScratchRevealed}
            />
          </article>

          {/* STAGE 3: INSTANT THANK-YOU REACTION CARD */}
          <div
            className="mt-5 rounded-3xl border p-5 backdrop-blur-xl"
            style={{
              borderColor: theme.envelopeBorder,
              background: theme.isDark
                ? "rgba(18, 15, 25, 0.72)"
                : "rgba(255, 252, 246, 0.78)",
              color: theme.envelopeText,
            }}
          >
            {reactionSent ? (
              <div className="flex items-center justify-center gap-2.5 py-2 text-center">
                <span className="text-2xl">{selectedEmoji}</span>
                <div>
                  <p className="font-serif text-lg font-semibold">
                    Reaction Sent to {capsule.senderName}
                  </p>
                  <p className="text-xs opacity-70">
                    Your thank-you note has been sealed in their studio.
                  </p>
                </div>
                <Check className="h-5 w-5 text-emerald-400" />
              </div>
            ) : (
              <form onSubmit={handleSendReaction} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] opacity-80">
                    Send {capsule.senderName} a Reaction
                  </p>
                  <div className="flex gap-1">
                    {REACTION_EMOJIS.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setSelectedEmoji(em)}
                        className={`flex h-8 w-8 items-center justify-center rounded-full text-base transition ${
                          selectedEmoji === em
                            ? "scale-110 ring-2 ring-[#D4AF37] bg-white/15"
                            : "opacity-65 hover:opacity-100"
                        }`}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder={`Write a quick thank-you to ${capsule.senderName}...`}
                    value={reactionNote}
                    onChange={(e) => setReactionNote(e.target.value)}
                    className={`min-w-0 flex-1 rounded-xl border px-3.5 py-2 text-xs focus:outline-none ${
                      theme.isDark
                        ? "border-white/15 bg-black/30 text-white placeholder:text-white/40"
                        : "border-black/15 bg-white/80 text-stone-900 placeholder:text-stone-400"
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={sendingReaction || !reactionNote.trim()}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition hover:brightness-110 disabled:opacity-40"
                    style={{ backgroundColor: theme.accent, color: "#1A1205" }}
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Send</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* VIRAL GROWTH LOOP CTA */}
          {!capsule.hideBranding && !compact && (
            <div className="mt-7 text-center">
              <Link
                href="/create"
                className="group inline-flex items-center gap-2.5 rounded-full border px-5 py-2.5 text-xs font-medium backdrop-blur-md transition hover:scale-[1.03]"
                style={{
                  borderColor: theme.envelopeBorder,
                  color: theme.envelopeText,
                  backgroundColor: theme.isDark
                    ? "rgba(255,255,255,0.06)"
                    : "rgba(255,255,255,0.65)",
                }}
              >
                <Sparkles
                  className="h-3.5 w-3.5"
                  style={{ color: theme.accent }}
                />
                <span>
                  Sealed with <strong>{brand.brandName}</strong> ·{" "}
                  {brand.watermarkCta}
                </span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
