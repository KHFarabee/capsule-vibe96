import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateSlug } from "@/lib/brand";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  hashPasscode,
  sanitizeAudioDataUrl,
  sanitizeExternalUrl,
  sanitizePhotoUrl,
  serializePublicCapsule,
} from "@/lib/security";

const photoSchema = z.object({
  url: z.string().min(1).max(3_000_000),
  caption: z.string().max(120).default(""),
  date: z.string().max(40).optional(),
});

const createCapsuleSchema = z.object({
  theme: z.string().default("midnight-velvet"),
  foilStyle: z.string().default("champagne-gold"),
  soundscape: z.string().default("warm-piano"),
  waxMonogram: z.string().min(1).max(3).default("V"),
  occasion: z.string().min(1).max(50).default("Birthday"),
  recipientName: z.string().min(1).max(80),
  senderName: z.string().min(1).max(80),
  headline: z.string().min(1).max(140),
  message: z.string().min(1).max(3000),
  signature: z.string().max(100).default(""),
  photos: z.array(photoSchema).max(4).default([]),
  voiceNoteData: z.string().max(4_000_000).nullable().optional(),
  revealType: z
    .enum(["GIFT_CODE", "TICKET", "SECRET_NOTE", "EVENT_RSVP"])
    .default("GIFT_CODE"),
  revealLabel: z.string().max(120).default("Scratch to reveal your surprise"),
  revealTitle: z.string().max(120).default("Your Private Gift"),
  revealValue: z.string().max(300).default(""),
  revealSubtitle: z.string().max(200).default(""),
  revealCtaUrl: z.string().max(400).default(""),
  passcode: z.string().max(40).nullable().optional(),
  unlockAt: z.string().nullable().optional(),
  isLuxury: z.boolean().default(false),
  hideBranding: z.boolean().default(false),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const scope = searchParams.get("scope");

  if (scope === "demos") {
    const demos = await prisma.capsule.findMany({
      where: { isDemo: true },
      orderBy: { createdAt: "asc" },
      take: 6,
    });
    return NextResponse.json({
      capsules: demos.map((c) => serializePublicCapsule(c, false)),
    });
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const capsules = await prisma.capsule.findMany({
    where: { userId: user.id },
    include: {
      reactions: { orderBy: { createdAt: "desc" } },
      rsvps: { orderBy: { createdAt: "desc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    capsules: capsules.map((c) => ({
      ...serializePublicCapsule(c, false),
      reactions: c.reactions.map((r) => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
      })),
      rsvps: c.rsvps.map((r) => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
      })),
    })),
  });
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`create:${ip}`, 20, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Rate limit reached. Try again in ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to seal and publish your Capsule." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = createCapsuleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please fill in all required fields." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const slug = generateSlug(data.recipientName);
    const hasPass = user.plan === "OCCASIONS_PASS";

    const unlockDate =
      data.unlockAt && !Number.isNaN(Date.parse(data.unlockAt))
        ? new Date(data.unlockAt)
        : null;

    // Sanitize photos, audio, and external URLs
    const cleanPhotos = data.photos
      .map((p) => {
        const cleanUrl = sanitizePhotoUrl(p.url);
        if (!cleanUrl) return null;
        return {
          url: cleanUrl,
          caption: p.caption.trim(),
          date: p.date?.trim(),
        };
      })
      .filter((p): p is NonNullable<typeof p> => p !== null);

    const cleanVoice = sanitizeAudioDataUrl(data.voiceNoteData);
    const cleanCtaUrl = sanitizeExternalUrl(data.revealCtaUrl);
    const hashedPasscode = data.passcode?.trim()
      ? await hashPasscode(data.passcode)
      : null;

    const created = await prisma.capsule.create({
      data: {
        slug,
        userId: user.id,
        theme: data.theme,
        foilStyle: data.foilStyle,
        soundscape: data.soundscape,
        waxMonogram: data.waxMonogram.toUpperCase().slice(0, 3),
        occasion: data.occasion,
        recipientName: data.recipientName.trim(),
        senderName: data.senderName.trim(),
        headline: data.headline.trim(),
        message: data.message.trim(),
        signature: data.signature.trim(),
        photosJson: JSON.stringify(cleanPhotos),
        voiceNoteData: cleanVoice,
        revealType: data.revealType,
        revealLabel: data.revealLabel.trim(),
        revealTitle: data.revealTitle.trim(),
        revealValue: data.revealValue.trim(),
        revealSubtitle: data.revealSubtitle.trim(),
        revealCtaUrl: cleanCtaUrl,
        passcode: hashedPasscode,
        unlockAt: unlockDate,
        isLuxury: data.isLuxury || hasPass,
        hideBranding: data.hideBranding && (data.isLuxury || hasPass),
      },
    });

    return NextResponse.json(
      { capsule: serializePublicCapsule(created, false) },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create capsule error:", err);
    return NextResponse.json(
      { error: "Failed to seal your Capsule." },
      { status: 500 }
    );
  }
}
