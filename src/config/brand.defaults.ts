import type { BrandSettingsData } from "@/lib/types";

/**
 * Single source of truth for default white-label studio branding & pricing.
 * Referenced by BrandSettings service, seed scripts, and UI fallbacks.
 */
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
