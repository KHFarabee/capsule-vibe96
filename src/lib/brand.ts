import { prisma } from "./prisma";
import type { BrandSettingsData } from "./types";

export const DEFAULT_BRAND: BrandSettingsData = {
  brandName: "Capsule",
  studioLabel: "by Vibe96",
  tagline:
    "Turn digital gifts, invitations & surprises into unforgettable tactile unwrapping rituals.",
  accentColor: "#D4AF37",
  watermarkCta: "Craft a Capsule for someone",
  luxuryPriceCents: 499,
  passPriceCents: 1900,
};

export async function getBrandSettings(): Promise<BrandSettingsData> {
  try {
    const existing = await prisma.brandSettings.findUnique({
      where: { id: "default" },
    });
    if (!existing) {
      return DEFAULT_BRAND;
    }
    return {
      brandName: existing.brandName,
      studioLabel: existing.studioLabel,
      tagline: existing.tagline,
      accentColor: existing.accentColor,
      watermarkCta: existing.watermarkCta,
      luxuryPriceCents: existing.luxuryPriceCents,
      passPriceCents: existing.passPriceCents,
    };
  } catch {
    return DEFAULT_BRAND;
  }
}

export function generateSlug(recipientName: string): string {
  const clean = recipientName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 18);
  const rand = Math.random().toString(36).slice(2, 7);
  return clean ? `for-${clean}-${rand}` : `capsule-${rand}`;
}
