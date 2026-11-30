"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Palette,
  Feather,
  Image as ImageIcon,
  Gift,
  Lock,
  Wand2,
  Mic,
  Square,
  Trash2,
  Copy,
  Check,
  ExternalLink,
  Share2,
  Crown,
  ArrowRight,
  ArrowLeft,
  Upload,
  Volume2,
  Eye,
  SlidersHorizontal,
  MailOpen,
  Mail,
} from "lucide-react";
import {
  CAPSULE_THEMES,
  FOIL_STYLES,
  OCCASIONS,
  SOUNDSCAPE_OPTIONS,
  type FoilStyleId,
  type SoundscapeId,
  type ThemeId,
} from "@/lib/themes";
import type { BrandSettingsData, CapsuleData, PhotoItem } from "@/lib/types";
import { CapsuleExperience } from "./CapsuleExperience";
import { ShareKeepsakeCard } from "./ShareKeepsakeCard";
import { AmbientPlayer, playSoftPop, playWaxCrack } from "@/lib/audio";

const STEPS = [
  { id: 1, label: "Atmosphere", icon: Palette },
  { id: 2, label: "Letter", icon: Feather },
  { id: 3, label: "Memories", icon: ImageIcon },
  { id: 4, label: "Foil Reveal", icon: Gift },
  { id: 5, label: "Seal & Send", icon: Lock },
];

const CURATED_ART_CARDS: { url: string; caption: string; date: string }[] = [
  {
    url:
      "data:image/svg+xml;utf8," +
      encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 450'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='#1F1630'/><stop offset='55%' stop-color='#4B2E4B'/><stop offset='100%' stop-color='#D4AF37'/></linearGradient></defs><rect width='600' height='450' fill='url(#g)'/><circle cx='440' cy='120' r='70' fill='#FFF2C6' opacity='0.88'/><path d='M0 320 Q160 250 310 310 T600 290 L600 450 L0 450 Z' fill='#140E1D' opacity='0.85'/><text x='42' y='402' fill='#F5E0A3' font-family='Georgia,serif' font-size='22' font-style='italic'>Golden Hour · Paris</text></svg>`
      ),
    caption: "Golden hour on the Seine",
    date: "AUTUMN",
  },
  {
    url:
      "data:image/svg+xml;utf8," +
      encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 450'><defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='#F7E3E7'/><stop offset='60%' stop-color='#E5B4BE'/><stop offset='100%' stop-color='#9B5B69'/></linearGradient></defs><rect width='600' height='450' fill='url(#g)'/><circle cx='300' cy='210' r='110' fill='#FFF9F5' opacity='0.55'/><circle cx='300' cy='210' r='68' fill='#FFFDFC' opacity='0.8'/><text x='185' y='402' fill='#FFF5F7' font-family='Georgia,serif' font-size='22' font-style='italic'>Champagne &amp; Silk</text></svg>`
      ),
    caption: "A toast to new beginnings",
    date: "TONIGHT",
  },
  {
    url:
      "data:image/svg+xml;utf8," +
      encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 450'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='#0C2820'/><stop offset='50%' stop-color='#194D3D'/><stop offset='100%' stop-color='#B79040'/></linearGradient></defs><rect width='600' height='450' fill='url(#g)'/><path d='M120 350 C180 210, 290 130, 460 100 C370 210, 310 290, 120 350 Z' fill='#E8CE8C' opacity='0.35'/><circle cx='170' cy='120' r='44' fill='#F5E0A3' opacity='0.75'/><text x='44' y='402' fill='#F3EFE4' font-family='Georgia,serif' font-size='22' font-style='italic'>Conservatory Evening</text></svg>`
      ),
    caption: "Under the glasshouse stars",
    date: "KEEPSAKE",
  },
];

interface QuickPreset {
  id: string;
  label: string;
  emoji: string;
  theme: ThemeId;
  foilStyle: FoilStyleId;
  soundscape: SoundscapeId;
  waxMonogram: string;
  occasion: string;
  recipientName: string;
  senderName: string;
  headline: string;
  message: string;
  signature: string;
  revealType: "GIFT_CODE" | "TICKET" | "SECRET_NOTE" | "EVENT_RSVP";
  revealTitle: string;
  revealValue: string;
  revealSubtitle: string;
  photoIdx: number;
}

const QUICK_PRESETS: QuickPreset[] = [
  {
    id: "travel",
    label: "Paris Escape",
    emoji: "✈️",
    theme: "midnight-velvet",
    foilStyle: "champagne-gold",
    soundscape: "warm-piano",
    waxMonogram: "J",
    occasion: "Travel Surprise",
    recipientName: "Sophia",
    senderName: "Julian",
    headline: "Pack Your Favorite Coat",
    message:
      "You have poured so much heart into this year, and I wanted to wrap a small piece of how much you mean to me into something you could actually unwrap and keep.\n\nClear your weekend—and scratch the gold foil below when you're ready.",
    signature: "Always yours, Julian",
    revealType: "TICKET",
    revealTitle: "First-Class Weekend Escape",
    revealValue: "Two Nights in Paris · Le Marais",
    revealSubtitle: "Departs Friday 6:15 PM · Window Seats Reserved",
    photoIdx: 0,
  },
  {
    id: "birthday",
    label: "Birthday Gold",
    emoji: "🎂",
    theme: "crimson-linen",
    foilStyle: "champagne-gold",
    soundscape: "music-box",
    waxMonogram: "E",
    occasion: "Birthday",
    recipientName: "Clara",
    senderName: "Elena",
    headline: "Another Golden Year of You",
    message:
      "Happy Birthday, Clara.\n\nA normal text never felt big enough for someone who turns every ordinary afternoon into a core memory. Scratch the gold seal below for a little indulgence on me.",
    signature: "Always cheering for you, Elena",
    revealType: "GIFT_CODE",
    revealTitle: "$150 Boutique Gift Credit",
    revealValue: "CLARA-GOLD-2026",
    revealSubtitle: "Valid online & in-store · Never expires",
    photoIdx: 1,
  },
  {
    id: "wedding",
    label: "Wedding RSVP",
    emoji: "🥂",
    theme: "rose-pearl",
    foilStyle: "rose-gold",
    soundscape: "velvet-pad",
    waxMonogram: "C&L",
    occasion: "Wedding & Gala",
    recipientName: "Amara & Devon",
    senderName: "Camille & Lucas",
    headline: "An Evening Under the Stars",
    message:
      "We would be deeply honored to celebrate our evening surrounded by the people who have shaped our story.\n\nScratch the rose-gold seal below for the venue details and your private RSVP card.",
    signature: "With all our love, Camille & Lucas",
    revealType: "EVENT_RSVP",
    revealTitle: "Private Gala Invitation",
    revealValue: "Sat, Dec 19 · 7:30 PM · The Glasshouse",
    revealSubtitle: "Black Tie Optional · Champagne Reception Included",
    photoIdx: 1,
  },
  {
    id: "vip",
    label: "VIP Client Gift",
    emoji: "🌿",
    theme: "emerald-botanical",
    foilStyle: "silver-frost",
    soundscape: "starry-chimes",
    waxMonogram: "V9",
    occasion: "VIP Client Gift",
    recipientName: "Marcus Chen",
    senderName: "Vibe96 Atelier",
    headline: "A Private Token of Gratitude",
    message:
      "Dear Marcus,\n\nCollaborating with you this season has been a genuine highlight. Exceptional partnerships deserve more than an automated email—scratch the silver foil below for your private reserve credit.",
    signature: "With appreciation, Vibe96 Atelier",
    revealType: "GIFT_CODE",
    revealTitle: "$200 Artisan Roasters Credit",
    revealValue: "ATELIER-VIP-9600",
    revealSubtitle: "Complimentary courier delivery worldwide",
    photoIdx: 2,
  },
  {
    id: "crush",
    label: "Concert / Vinyl",
    emoji: "🎶",
    theme: "obsidian-vinyl",
    foilStyle: "holographic",
    soundscape: "warm-piano",
    waxMonogram: "M",
    occasion: "Just Because",
    recipientName: "Aria",
    senderName: "Miles",
    headline: "Front Row Friday Night",
    message:
      "Remember when we stayed up listening to their debut album on repeat? Somehow I landed two front-row passes.\n\nScratch the holographic foil below before I spill the whole secret.",
    signature: "See you at 8, Miles",
    revealType: "SECRET_NOTE",
    revealTitle: "Secret Backstage Pass",
    revealValue: "2 VIP Floor Passes · Friday 8:00 PM",
    revealSubtitle: "Meet me at the velvet lounge at 7:15 PM",
    photoIdx: 0,
  },
];

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 880;
        let w = img.width;
        let h = img.height;
        if (w > maxSide || h > maxSide) {
          if (w > h) {
            h = Math.round((h * maxSide) / w);
            w = maxSide;
          } else {
            w = Math.round((w * maxSide) / h);
            h = maxSide;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function CapsuleComposer({
  brand,
  initialPreset,
}: {
  brand: BrandSettingsData;
  initialPreset?: string;
}) {
  const starter =
    QUICK_PRESETS.find((p) => p.id === initialPreset) || QUICK_PRESETS[0];

  const [step, setStep] = useState(1);
  const [mobilePane, setMobilePane] = useState<"editor" | "preview">("editor");
  const [previewStage, setPreviewStage] = useState<"sealed" | "opened">(
    "sealed"
  );

  // Form state
  const [theme, setTheme] = useState<ThemeId>(starter.theme);
  const [foilStyle, setFoilStyle] = useState<FoilStyleId>(starter.foilStyle);
  const [soundscape, setSoundscape] = useState<SoundscapeId>(
    starter.soundscape
  );
  const [waxMonogram, setWaxMonogram] = useState(starter.waxMonogram);
  const [occasion, setOccasion] = useState(starter.occasion);

  const [recipientName, setRecipientName] = useState(starter.recipientName);
  const [senderName, setSenderName] = useState(starter.senderName);
  const [headline, setHeadline] = useState(starter.headline);
  const [message, setMessage] = useState(starter.message);
  const [signature, setSignature] = useState(starter.signature);

  const [photos, setPhotos] = useState<PhotoItem[]>([
    CURATED_ART_CARDS[starter.photoIdx],
  ]);
  const [voiceNoteData, setVoiceNoteData] = useState<string | null>(null);

  const [revealType, setRevealType] = useState<
    "GIFT_CODE" | "TICKET" | "SECRET_NOTE" | "EVENT_RSVP"
  >(starter.revealType);
  const [revealLabel, setRevealLabel] = useState(
    "Scratch to reveal your surprise"
  );
  const [revealTitle, setRevealTitle] = useState(starter.revealTitle);
  const [revealValue, setRevealValue] = useState(starter.revealValue);
  const [revealSubtitle, setRevealSubtitle] = useState(starter.revealSubtitle);
  const [revealCtaUrl, setRevealCtaUrl] = useState("");

  const [passcode, setPasscode] = useState("");
  const [unlockAt, setUnlockAt] = useState("");
  const [isLuxury, setIsLuxury] = useState(true);
  const [hideBranding, setHideBranding] = useState(false);

  // Audio audition player
  const auditionRef = useRef<AmbientPlayer | null>(null);
  const [auditioningId, setAuditioningId] = useState<SoundscapeId | null>(null);

  useEffect(() => {
    auditionRef.current = new AmbientPlayer();
    return () => {
      auditionRef.current?.stop();
    };
  }, []);

  function toggleAudition(id: SoundscapeId) {
    if (auditioningId === id) {
      auditionRef.current?.stop();
      setAuditioningId(null);
      return;
    }
    auditionRef.current?.stop();
    if (id === "silent") {
      setAuditioningId(null);
      return;
    }
    auditionRef.current?.start(id);
    setAuditioningId(id);
  }

  function applyQuickPreset(preset: QuickPreset) {
    setTheme(preset.theme);
    setFoilStyle(preset.foilStyle);
    setSoundscape(preset.soundscape);
    setWaxMonogram(preset.waxMonogram);
    setOccasion(preset.occasion);
    setRecipientName(preset.recipientName);
    setSenderName(preset.senderName);
    setHeadline(preset.headline);
    setMessage(preset.message);
    setSignature(preset.signature);
    setRevealType(preset.revealType);
    setRevealTitle(preset.revealTitle);
    setRevealValue(preset.revealValue);
    setRevealSubtitle(preset.revealSubtitle);
    setPhotos([CURATED_ART_CARDS[preset.photoIdx]]);
    setPreviewKey((k) => k + 1);
    playSoftPop();
  }

  // AI Note Writer state
  const [aiTone, setAiTone] = useState<
    "Heartfelt" | "Poetic" | "Playful" | "Luxury VIP"
  >("Heartfelt");
  const [aiHint, setAiHint] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recTimerRef = useRef<number | null>(null);

  // Publish state
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState("");
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const [publishedCapsule, setPublishedCapsule] =
    useState<CapsuleData | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const [previewKey, setPreviewKey] = useState(0);

  const previewData: CapsuleData = useMemo(
    () => ({
      id: "preview",
      slug: "preview",
      theme,
      foilStyle,
      soundscape,
      waxMonogram: waxMonogram || "V",
      occasion,
      recipientName: recipientName || "Someone Special",
      senderName: senderName || "You",
      headline: headline || "A Surprise Sealed in Gold",
      message: message || "Write your heartfelt note here...",
      signature,
      photos,
      voiceNoteData,
      revealType,
      revealLabel,
      revealTitle,
      revealValue,
      revealSubtitle,
      revealCtaUrl,
      hasPasscode: Boolean(passcode),
      unlockAt: unlockAt || null,
      isLuxury,
      hideBranding,
      isDemo: false,
      viewCount: 0,
      firstOpenedAt: null,
      scratchedAt: null,
      createdAt: new Date().toISOString(),
    }),
    [
      theme,
      foilStyle,
      soundscape,
      waxMonogram,
      occasion,
      recipientName,
      senderName,
      headline,
      message,
      signature,
      photos,
      voiceNoteData,
      revealType,
      revealLabel,
      revealTitle,
      revealValue,
      revealSubtitle,
      revealCtaUrl,
      passcode,
      unlockAt,
      isLuxury,
      hideBranding,
    ]
  );

  async function handleGenerateNote() {
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai-note", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientName,
          senderName,
          occasion,
          tone: aiTone,
          hint: aiHint,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setHeadline(data.headline);
        setMessage(data.message);
        setSignature(data.signature);
        playSoftPop();
      }
    } finally {
      setAiLoading(false);
    }
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const remaining = Math.max(0, 4 - photos.length);
    const selected = Array.from(files).slice(0, remaining);
    const processed: PhotoItem[] = [];
    for (const file of selected) {
      const url = await compressImageFile(file);
      processed.push({
        url,
        caption: "A favorite memory",
        date: new Date().getFullYear().toString(),
      });
    }
    setPhotos((prev) => [...prev, ...processed]);
    e.target.value = "";
  }

  async function startVoiceRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: "audio/webm" });
        const reader = new FileReader();
        reader.onloadend = () => {
          setVoiceNoteData(String(reader.result));
        };
        reader.readAsDataURL(blob);
      };
      recorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      recTimerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => {
          if (s >= 29) {
            stopVoiceRecording();
            return 30;
          }
          return s + 1;
        });
      }, 1000);
    } catch {
      alert(
        "Microphone permission is required to record a voice note. You can still publish without one!"
      );
    }
  }

  function stopVoiceRecording() {
    if (recTimerRef.current) {
      window.clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    setIsRecording(false);
  }

  async function handlePublish() {
    auditionRef.current?.stop();
    setAuditioningId(null);
    setPublishError("");
    setNeedsSignIn(false);
    setPublishing(true);
    try {
      const res = await fetch("/api/capsules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme,
          foilStyle,
          soundscape,
          waxMonogram: waxMonogram || "V",
          occasion,
          recipientName,
          senderName,
          headline,
          message,
          signature,
          photos,
          voiceNoteData,
          revealType,
          revealLabel,
          revealTitle,
          revealValue,
          revealSubtitle,
          revealCtaUrl,
          passcode: passcode || null,
          unlockAt: unlockAt || null,
          isLuxury,
          hideBranding,
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        setNeedsSignIn(true);
        setPublishError(
          data.error || "Sign in to seal and publish your Capsule."
        );
        return;
      }
      if (!res.ok) {
        setPublishError(data.error || "Could not seal your Capsule.");
        return;
      }
      playWaxCrack();
      setPublishedCapsule(data.capsule);
    } catch {
      setPublishError("Network error while sealing your Capsule.");
    } finally {
      setPublishing(false);
    }
  }

  async function handleDemoSignInAndPublish() {
    setPublishing(true);
    setPublishError("");
    try {
      const authRes = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "demo" }),
      });
      if (!authRes.ok) {
        setPublishError("Could not sign in to Demo Studio.");
        return;
      }
      setNeedsSignIn(false);
      await handlePublish();
    } finally {
      setPublishing(false);
    }
  }

  const shareUrl =
    typeof window !== "undefined" && publishedCapsule
      ? `${window.location.origin}/c/${publishedCapsule.slug}`
      : publishedCapsule
      ? `/c/${publishedCapsule.slug}`
      : "";

  async function copyShareLink() {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    playSoftPop();
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  }

  // POST-PUBLISH VIRAL SHARE STUDIO + PRINTABLE QR KEEPSAKE
  if (publishedCapsule) {
    const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
      `I sealed a private ${publishedCapsule.occasion.toLowerCase()} Capsule for you ✨ Tap the wax seal to unwrap: ${shareUrl}`
    )}`;
    const xHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      `Just crafted an interactive wax-sealed gift Capsule ✨`
    )}&url=${encodeURIComponent(shareUrl)}`;

    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="rounded-3xl border border-[#E5C890]/30 bg-[#14111A] p-7 text-center shadow-2xl sm:p-9 lg:col-span-7">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#F5E0A3] via-[#D4AF37] to-[#8A641A] shadow-lg shadow-[#D4AF37]/30">
              <Sparkles className="h-7 w-7 text-[#1F1504]" />
            </div>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.25em] text-[#E5C890]">
              Wax Seal Pressed &amp; Ready
            </p>
            <h1 className="mt-2 font-serif text-4xl font-semibold text-[#FAF4E8]">
              Your Capsule for {publishedCapsule.recipientName} is Live
            </h1>
            <p className="mx-auto mt-2.5 max-w-md text-sm text-white/65">
              Send this private link over WhatsApp, iMessage, Instagram DM, or
              download the HD Printable QR Card on the right for a real gift
              box.
            </p>

            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
              <input
                readOnly
                value={shareUrl}
                className="flex-1 rounded-xl border border-white/15 bg-black/40 px-4 py-3 font-mono text-xs text-[#F5E0A3] focus:outline-none"
              />
              <button
                type="button"
                onClick={copyShareLink}
                className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold text-[#1A1205] transition hover:brightness-110"
                style={{
                  background:
                    "linear-gradient(135deg, #F5E0A3 0%, #D4AF37 60%, #B88829 100%)",
                }}
              >
                {copiedLink ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy Private Link</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Link
                href={`/c/${publishedCapsule.slug}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-3 text-xs font-medium text-white transition hover:border-[#D4AF37]/50 hover:bg-white/10"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#E5C890]" />
                <span>Unwrap Live</span>
              </Link>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/20"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>WhatsApp</span>
              </a>
              <a
                href={xHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-3 text-xs font-medium text-white transition hover:bg-white/10"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>Share on X</span>
              </a>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-6 border-t border-white/10 pt-6 text-xs">
              <button
                type="button"
                onClick={() => {
                  setPublishedCapsule(null);
                  setStep(1);
                }}
                className="text-white/65 hover:text-white"
              >
                + Craft Another Capsule
              </button>
              <Link
                href="/dashboard"
                className="font-medium text-[#F5E0A3] hover:underline"
              >
                Track Opens &amp; Reactions in Dashboard →
              </Link>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-5">
            <ShareKeepsakeCard
              capsule={publishedCapsule}
              brandName={brand.brandName}
              embedded
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-7 sm:px-6 md:pb-12 lg:px-8">
      {/* Studio Header & Stepper */}
      <div className="mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#E5C890]">
            Capsule Composer Studio
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#FAF4E8] sm:text-4xl">
            Craft an Unforgettable Unwrapping
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.03] p-1.5">
          {STEPS.map((s) => {
            const Icon = s.icon;
            const active = step === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setStep(s.id);
                  if (s.id >= 2 && s.id <= 4) {
                    setPreviewStage("opened");
                  } else if (s.id === 1) {
                    setPreviewStage("sealed");
                  }
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition ${
                  active
                    ? "bg-[#D4AF37] text-[#1A1205] shadow"
                    : "text-white/65 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1-CLICK OCCASION QUICK-STARTERS */}
      <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-1">
        <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">
          Quick Vibes:
        </span>
        {QUICK_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => applyQuickPreset(preset)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-white/75 transition hover:border-[#D4AF37]/50 hover:bg-[#D4AF37]/10 hover:text-[#F5E0A3]"
          >
            <span>{preset.emoji}</span>
            <span>{preset.label}</span>
          </button>
        ))}
      </div>

      {/* SPLIT-SCREEN WORKSPACE */}
      <div className="grid grid-cols-1 gap-7 md:grid-cols-12">
        {/* LEFT PANEL: EDITOR */}
        <div
          className={`min-w-0 rounded-3xl border border-white/10 bg-[#131019] p-5 shadow-2xl sm:p-6 md:col-span-6 ${
            mobilePane === "preview" ? "hidden md:block" : "block"
          }`}
        >
          {/* STEP 1: ATMOSPHERE */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <label className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E5C890]">
                  1. Luxury Stationery Theme
                </label>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {Object.values(CAPSULE_THEMES).map((t) => {
                    const selected = theme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setTheme(t.id);
                          setPreviewKey((k) => k + 1);
                        }}
                        className={`flex items-center justify-between gap-2 rounded-2xl border p-3.5 text-left transition ${
                          selected
                            ? "border-[#D4AF37] bg-[#D4AF37]/10"
                            : "border-white/10 bg-white/[0.02] hover:border-white/25"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-sm font-semibold text-white">
                              {t.name}
                            </span>
                            {t.isLuxury && (
                              <Crown className="h-3 w-3 shrink-0 text-[#E5C890]" />
                            )}
                          </div>
                          <p className="mt-0.5 text-[11px] text-white/55">
                            {t.tagline}
                          </p>
                        </div>
                        <div className="flex shrink-0 -space-x-1.5">
                          {t.swatch.map((hex, i) => (
                            <span
                              key={i}
                              className="h-5 w-5 rounded-full border border-white/25"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E5C890]">
                    Wax Seal Monogram (1–3 letters)
                  </label>
                  <input
                    type="text"
                    maxLength={3}
                    value={waxMonogram}
                    onChange={(e) =>
                      setWaxMonogram(e.target.value.toUpperCase())
                    }
                    placeholder="V"
                    className="mt-2 w-full rounded-xl border border-white/15 bg-black/30 px-4 py-2.5 font-serif text-lg font-bold tracking-widest text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E5C890]">
                    Scratch-Off Foil Finish
                  </label>
                  <div className="mt-2 grid grid-cols-2 gap-2.5">
                    {Object.values(FOIL_STYLES).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFoilStyle(f.id)}
                        className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition ${
                          foilStyle === f.id
                            ? "border-[#D4AF37] bg-[#D4AF37]/15 text-white"
                            : "border-white/10 bg-white/[0.02] text-white/70 hover:border-white/25"
                        }`}
                      >
                        <span
                          className="h-5 w-5 shrink-0 rounded-full border border-white/25 shadow-inner"
                          style={{
                            background: `linear-gradient(135deg, ${f.stops[0]}, ${f.stops[1]}, ${f.stops[2]})`,
                          }}
                        />
                        <span className="leading-tight">{f.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E5C890]">
                    Ambient Soundtrack
                  </label>
                  <span className="text-[11px] text-white/45">
                    Tap speaker icon to audition
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {SOUNDSCAPE_OPTIONS.map((opt) => {
                    const isListening = auditioningId === opt.id;
                    return (
                      <div
                        key={opt.id}
                        className={`flex items-center justify-between gap-2 rounded-xl border p-3 transition ${
                          soundscape === opt.id
                            ? "border-[#D4AF37] bg-[#D4AF37]/10"
                            : "border-white/10 bg-white/[0.02] hover:border-white/25"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSoundscape(opt.id)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <p className="text-xs font-semibold text-white">
                            {opt.name}
                          </p>
                          <p className="mt-0.5 text-[11px] text-white/50">
                            {opt.description}
                          </p>
                        </button>
                        {opt.id !== "silent" && (
                          <button
                            type="button"
                            onClick={() => toggleAudition(opt.id)}
                            title={isListening ? "Stop preview" : "Audition soundscape"}
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition ${
                              isListening
                                ? "border-[#D4AF37] bg-[#D4AF37] text-[#1A1205] animate-pulse"
                                : "border-white/15 text-white/65 hover:border-[#D4AF37]/50 hover:text-[#F5E0A3]"
                            }`}
                          >
                            {isListening ? (
                              <Square className="h-3 w-3 fill-current" />
                            ) : (
                              <Volume2 className="h-3.5 w-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: LETTER & AI POETIC WRITER */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
                    Recipient Name
                  </label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Sophia"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
                    From (Your Name)
                  </label>
                  <input
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Julian"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
                    Occasion
                  </label>
                  <select
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#1B1723] px-3 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                  >
                    {OCCASIONS.map((occ) => (
                      <option key={occ} value={occ}>
                        {occ}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* AI Poetic Note Writer Co-Pilot */}
              <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#D4AF37]/[0.06] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#F5E0A3]">
                    <Wand2 className="h-4 w-4" />
                    <span>Atelier Poetic Note Writer</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {(
                      ["Heartfelt", "Poetic", "Playful", "Luxury VIP"] as const
                    ).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setAiTone(t)}
                        className={`rounded-full px-2.5 py-1 text-[10px] font-medium transition ${
                          aiTone === t
                            ? "bg-[#D4AF37] text-[#1A1205]"
                            : "bg-white/5 text-white/65 hover:text-white"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={aiHint}
                    onChange={(e) => setAiHint(e.target.value)}
                    placeholder="Optional clue (e.g. surprise Paris trip, coffee gift card)..."
                    className="min-w-0 flex-1 rounded-xl border border-white/15 bg-black/35 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#D4AF37] focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={handleGenerateNote}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#D4AF37] px-3.5 py-2 text-xs font-semibold text-[#1A1205] transition hover:brightness-110 disabled:opacity-60"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{aiLoading ? "Drafting..." : "Draft Letter"}</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
                  Letter Headline
                </label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 font-serif text-lg text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
                  Personal Message
                </label>
                <textarea
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm leading-relaxed text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
                  Handwritten Signature
                </label>
                <input
                  type="text"
                  value={signature}
                  onChange={(e) => setSignature(e.target.value)}
                  placeholder="Always yours, Julian"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 font-hand text-2xl text-[#F5E0A3] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* STEP 3: MEMORIES & VOICE NOTE */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E5C890]">
                    Polaroid Memory Stack (up to 4)
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1.5 text-xs font-medium text-[#F5E0A3] transition hover:bg-[#D4AF37]/20">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload Photos</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      disabled={photos.length >= 4}
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {CURATED_ART_CARDS.map((card, i) => (
                    <button
                      key={i}
                      type="button"
                      disabled={photos.length >= 4}
                      onClick={() => setPhotos((prev) => [...prev, card])}
                      className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11px] text-white/70 hover:border-white/25 hover:text-white disabled:opacity-40"
                    >
                      + Add &ldquo;{card.caption}&rdquo;
                    </button>
                  ))}
                </div>

                <div className="mt-4 space-y-2.5">
                  {photos.map((photo, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/30 p-2.5"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.url}
                        alt=""
                        className="h-14 w-16 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <input
                          type="text"
                          value={photo.caption}
                          onChange={(e) => {
                            const next = [...photos];
                            next[idx] = {
                              ...next[idx],
                              caption: e.target.value,
                            };
                            setPhotos(next);
                          }}
                          placeholder="Handwritten Polaroid caption..."
                          className="w-full rounded-lg border border-white/10 bg-black/30 px-2.5 py-1 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={photo.date || ""}
                          onChange={(e) => {
                            const next = [...photos];
                            next[idx] = { ...next[idx], date: e.target.value };
                            setPhotos(next);
                          }}
                          placeholder="Date stamp (e.g. NOV 2026)"
                          className="w-36 rounded-lg border border-white/10 bg-black/30 px-2.5 py-1 font-mono text-[10px] text-white/75 focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setPhotos((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="rounded-lg p-2 text-white/45 hover:bg-rose-500/15 hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  {photos.length === 0 && (
                    <p className="rounded-2xl border border-dashed border-white/15 py-6 text-center text-xs text-white/45">
                      No photos added yet — upload memories or add a curated art
                      card above.
                    </p>
                  )}
                </div>
              </div>

              {/* Voice Note Studio */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E5C890]">
                      Personal Voice Note (Optional · up to 30s)
                    </p>
                    <p className="mt-0.5 text-[11px] text-white/55">
                      Hearing your voice inside the letter makes recipients melt.
                    </p>
                  </div>
                  {!isRecording ? (
                    <button
                      type="button"
                      onClick={startVoiceRecording}
                      className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/40 bg-rose-500/20 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/30"
                    >
                      <Mic className="h-3.5 w-3.5" />
                      <span>
                        {voiceNoteData ? "Re-Record" : "Record Voice"}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopVoiceRecording}
                      className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white animate-pulse"
                    >
                      <Square className="h-3 w-3 fill-current" />
                      <span>Stop ({recordSeconds}s)</span>
                    </button>
                  )}
                </div>
                {voiceNoteData && (
                  <div className="mt-3 flex items-center gap-2">
                    <audio
                      controls
                      src={voiceNoteData}
                      className="h-9 flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => setVoiceNoteData(null)}
                      className="rounded-lg p-2 text-white/50 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 4: SCRATCH-OFF FOIL REVEAL */}
          {step === 4 && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E5C890]">
                  What&apos;s Hidden Beneath the Metallic Foil?
                </label>
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  {(
                    [
                      [
                        "GIFT_CODE",
                        "Gift Card / Code",
                        "With 1-click Copy & Redeem",
                      ],
                      [
                        "TICKET",
                        "Trip / Event Ticket",
                        "Luxury boarding-pass reveal",
                      ],
                      [
                        "SECRET_NOTE",
                        "Secret Message",
                        "Framed hidden revelation",
                      ],
                      [
                        "EVENT_RSVP",
                        "Invitation + Live RSVP",
                        "Collect guest attendance",
                      ],
                    ] as const
                  ).map(([val, title, desc]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setRevealType(val)}
                      className={`rounded-2xl border p-3 text-left transition ${
                        revealType === val
                          ? "border-[#D4AF37] bg-[#D4AF37]/12"
                          : "border-white/10 bg-white/[0.02] hover:border-white/25"
                      }`}
                    >
                      <p className="text-xs font-semibold text-white">
                        {title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-white/50">{desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
                  Foil Surface Prompt
                </label>
                <input
                  type="text"
                  value={revealLabel}
                  onChange={(e) => setRevealLabel(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
                  Reveal Heading
                </label>
                <input
                  type="text"
                  value={revealTitle}
                  onChange={(e) => setRevealTitle(e.target.value)}
                  placeholder="e.g. $100 Aesop Gift Card or Weekend in Paris"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
                  {revealType === "GIFT_CODE"
                    ? "Gift Card / Voucher Code"
                    : revealType === "EVENT_RSVP"
                    ? "Date, Time & Venue"
                    : "Hidden Surprise Value"}
                </label>
                <input
                  type="text"
                  value={revealValue}
                  onChange={(e) => setRevealValue(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 font-mono text-sm text-[#F5E0A3] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
                  Subtitle / Extra Details
                </label>
                <input
                  type="text"
                  value={revealSubtitle}
                  onChange={(e) => setRevealSubtitle(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              {revealType === "GIFT_CODE" && (
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
                    Optional Redeem URL (https://)
                  </label>
                  <input
                    type="url"
                    value={revealCtaUrl}
                    onChange={(e) => setRevealCtaUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              )}
            </div>
          )}

          {/* STEP 5: SEAL, PRIVACY & PUBLISH */}
          {step === 5 && (
            <div className="space-y-5">
              <div>
                <label className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E5C890]">
                  Encrypted Lock &amp; Timed Ceremony (Optional)
                </label>
                <p className="mt-1 text-xs text-white/50">
                  Passcode-locked and scheduled Capsules stay redacted on the
                  server until unlocked.
                </p>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-[11px] text-white/60">
                      Secret Passphrase Lock
                    </label>
                    <input
                      type="text"
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      placeholder="e.g. our-favorite-cafe"
                      className="mt-1 w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-white/60">
                      Schedule Unlock Countdown
                    </label>
                    <input
                      type="datetime-local"
                      value={unlockAt}
                      onChange={(e) => setUnlockAt(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 rounded-2xl border border-[#D4AF37]/25 bg-[#D4AF37]/[0.06] p-4">
                <label className="flex cursor-pointer items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#F5E0A3]">
                      Luxury Edition Seal
                    </p>
                    <p className="text-xs text-white/60">
                      Includes premium themes, brushed metallic foils &amp;
                      voice memo support.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={isLuxury}
                    onChange={(e) => setIsLuxury(e.target.checked)}
                    className="h-4 w-4 accent-[#D4AF37]"
                  />
                </label>
                <div className="border-t border-white/10 pt-2.5">
                  <label className="flex cursor-pointer items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-white">
                        Hide &ldquo;Craft a Capsule&rdquo; Watermark
                      </p>
                      <p className="text-xs text-white/55">
                        Pure white-label recipient presentation (ideal for VIP
                        client gifts).
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={hideBranding}
                      onChange={(e) => setHideBranding(e.target.checked)}
                      className="h-4 w-4 accent-[#D4AF37]"
                    />
                  </label>
                </div>
              </div>

              {publishError && (
                <div className="space-y-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
                  <p>{publishError}</p>
                  {needsSignIn && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleDemoSignInAndPublish}
                        className="rounded-lg bg-[#D4AF37] px-3 py-1.5 text-[11px] font-bold text-[#1A1205] hover:brightness-110"
                      >
                        1-Click Enter Demo Studio &amp; Seal
                      </button>
                      <Link
                        href="/login"
                        className="rounded-lg border border-white/20 px-3 py-1.5 text-[11px] font-medium text-white hover:bg-white/10"
                      >
                        Sign In with Email
                      </Link>
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                disabled={publishing}
                onClick={handlePublish}
                className="flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-sm font-bold tracking-wide text-[#1A1205] shadow-xl shadow-[#D4AF37]/25 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
                style={{
                  background:
                    "linear-gradient(135deg, #F5E0A3 0%, #D4AF37 55%, #B88829 100%)",
                }}
              >
                <Sparkles className="h-4 w-4" />
                <span>
                  {publishing
                    ? "Pressing Wax Seal..."
                    : "Seal Capsule & Generate Private Link + QR"}
                </span>
              </button>
            </div>
          )}

          {/* Step Footer Navigation */}
          <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-5">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-4 py-2 text-xs font-medium text-white/75 transition hover:border-white/25 hover:text-white disabled:opacity-30"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Previous</span>
            </button>

            {step < 5 ? (
              <button
                type="button"
                onClick={() => {
                  const nextStep = Math.min(5, step + 1);
                  setStep(nextStep);
                  if (nextStep >= 2 && nextStep <= 4) {
                    setPreviewStage("opened");
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-5 py-2 text-xs font-semibold text-[#F5E0A3] transition hover:bg-white/15"
              >
                <span>Next: {STEPS[step].label}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <span className="text-[11px] text-white/45">
                Ready for WhatsApp, iMessage &amp; Print QR
              </span>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: LIVE INTERACTIVE PREVIEW */}
        <div
          className={`min-w-0 md:col-span-6 ${
            mobilePane === "editor" ? "hidden md:block" : "block"
          }`}
        >
          <div className="sticky top-20">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-medium text-white/75">
                  Live Interactive Preview
                </span>
              </div>
              <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    setPreviewStage("sealed");
                    setPreviewKey((k) => k + 1);
                  }}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium transition ${
                    previewStage === "sealed"
                      ? "bg-[#D4AF37] text-[#1A1205]"
                      : "text-white/65 hover:text-white"
                  }`}
                >
                  <Mail className="h-3 w-3" />
                  <span>Sealed</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewStage("opened")}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium transition ${
                    previewStage === "opened"
                      ? "bg-[#D4AF37] text-[#1A1205]"
                      : "text-white/65 hover:text-white"
                  }`}
                >
                  <MailOpen className="h-3 w-3" />
                  <span>Unfolded</span>
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-[2rem] border border-white/15 bg-black/50 p-2 shadow-[0_30px_80px_rgba(0,0,0,0.6)]">
              <div className="max-h-[76dvh] overflow-y-auto rounded-[1.6rem]">
                <CapsuleExperience
                  key={previewKey}
                  capsule={previewData}
                  brand={brand}
                  previewMode
                  compact
                  initialStage={previewStage}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE STICKY BOTTOM SWITCHER (Editor <-> Live Preview) */}
      <div className="fixed inset-x-4 bottom-4 z-40 flex items-center gap-2 rounded-2xl border border-[#E5C890]/30 bg-[#14111A]/95 p-1.5 shadow-2xl backdrop-blur-xl md:hidden">
        <button
          type="button"
          onClick={() => setMobilePane("editor")}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold transition ${
            mobilePane === "editor"
              ? "bg-[#D4AF37] text-[#1A1205]"
              : "text-white/75"
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>Edit Studio</span>
        </button>
        <button
          type="button"
          onClick={() => setMobilePane("preview")}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold transition ${
            mobilePane === "preview"
              ? "bg-[#D4AF37] text-[#1A1205]"
              : "text-white/75"
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
          <span>Live Preview</span>
        </button>
      </div>
    </div>
  );
}
