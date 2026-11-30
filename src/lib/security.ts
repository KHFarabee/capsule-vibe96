import bcrypt from "bcryptjs";
import type { CapsuleData, PhotoItem } from "./types";
import { safeParsePhotos } from "./types";

/**
 * Only allow safe HTTP(S) URLs for external CTA links (blocks javascript: / data: XSS).
 */
export function sanitizeExternalUrl(raw: string | null | undefined): string {
  if (!raw) return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}

/**
 * Allow safe raster data URLs (jpeg/png/webp), HTTPS image URLs, or our
 * curated SVG postcards (explicitly disallowing <script> / event handlers).
 */
export function sanitizePhotoUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (
    /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)
  ) {
    return trimmed;
  }

  if (trimmed.startsWith("data:image/svg+xml;utf8,")) {
    const decoded = decodeURIComponent(trimmed.slice("data:image/svg+xml;utf8,".length));
    const lower = decoded.toLowerCase();
    if (
      lower.includes("<script") ||
      lower.includes("onload=") ||
      lower.includes("onerror=") ||
      lower.includes("javascript:") ||
      lower.includes("<foreignobject")
    ) {
      return null;
    }
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

export function sanitizeAudioDataUrl(
  raw: string | null | undefined
): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (
    /^data:audio\/(webm|mp4|mpeg|ogg|wav)(;codecs=[a-z0-9._-]+)?;base64,[A-Za-z0-9+/=]+$/i.test(
      trimmed
    )
  ) {
    return trimmed;
  }
  return null;
}

export async function hashPasscode(plain: string): Promise<string> {
  return bcrypt.hash(plain.trim().toLowerCase(), 10);
}

export async function verifyPasscode(
  supplied: string,
  stored: string
): Promise<boolean> {
  const normalized = supplied.trim().toLowerCase();
  if (stored.startsWith("$2a$") || stored.startsWith("$2b$")) {
    return bcrypt.compare(normalized, stored);
  }
  return normalized === stored.trim().toLowerCase();
}

export function isTimeLocked(unlockAt: Date | string | null | undefined): boolean {
  if (!unlockAt) return false;
  const ts = typeof unlockAt === "string" ? Date.parse(unlockAt) : unlockAt.getTime();
  return !Number.isNaN(ts) && ts > Date.now();
}

/**
 * Serializes a Capsule safely. When `redactSecretContent` is true (e.g., for
 * passcode-locked or future time-locked public views), sensitive message,
 * voice note, photos, and scratch-off reveal secrets are withheld until the
 * server verifies unlock conditions.
 */
export function serializePublicCapsule(
  c: {
    id: string;
    slug: string;
    theme: string;
    foilStyle: string;
    soundscape: string;
    waxMonogram: string;
    occasion: string;
    recipientName: string;
    senderName: string;
    headline: string;
    message: string;
    signature: string;
    photosJson: string;
    voiceNoteData: string | null;
    revealType: string;
    revealLabel: string;
    revealTitle: string;
    revealValue: string;
    revealSubtitle: string;
    revealCtaUrl: string;
    passcode: string | null;
    unlockAt: Date | null;
    isLuxury: boolean;
    hideBranding: boolean;
    isDemo: boolean;
    viewCount: number;
    firstOpenedAt: Date | null;
    scratchedAt: Date | null;
    createdAt: Date;
  },
  redactSecretContent: boolean
): CapsuleData {
  const photos: PhotoItem[] = redactSecretContent
    ? []
    : safeParsePhotos(c.photosJson);

  return {
    id: c.id,
    slug: c.slug,
    theme: c.theme,
    foilStyle: c.foilStyle,
    soundscape: c.soundscape,
    waxMonogram: c.waxMonogram,
    occasion: c.occasion,
    recipientName: c.recipientName,
    senderName: c.senderName,
    headline: redactSecretContent ? "Sealed Private Capsule" : c.headline,
    message: redactSecretContent ? "" : c.message,
    signature: redactSecretContent ? "" : c.signature,
    photos,
    voiceNoteData: redactSecretContent ? null : c.voiceNoteData,
    revealType: c.revealType,
    revealLabel: c.revealLabel,
    revealTitle: redactSecretContent ? "Locked Surprise" : c.revealTitle,
    revealValue: redactSecretContent ? "" : c.revealValue,
    revealSubtitle: redactSecretContent ? "" : c.revealSubtitle,
    revealCtaUrl: redactSecretContent ? "" : sanitizeExternalUrl(c.revealCtaUrl),
    hasPasscode: Boolean(c.passcode),
    unlockAt: c.unlockAt ? c.unlockAt.toISOString() : null,
    isLuxury: c.isLuxury,
    hideBranding: c.hideBranding,
    isDemo: c.isDemo,
    viewCount: c.viewCount,
    firstOpenedAt: c.firstOpenedAt ? c.firstOpenedAt.toISOString() : null,
    scratchedAt: c.scratchedAt ? c.scratchedAt.toISOString() : null,
    createdAt: c.createdAt.toISOString(),
  };
}
