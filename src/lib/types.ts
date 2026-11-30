export interface PhotoItem {
  url: string;
  caption: string;
  date?: string;
}

export interface CapsuleReaction {
  id: string;
  senderName: string;
  emoji: string;
  note: string;
  createdAt: string;
}

export interface CapsuleRsvp {
  id: string;
  guestName: string;
  guestEmail: string;
  status: string;
  guests: number;
  note: string;
  createdAt: string;
}

export interface CapsuleData {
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
  photos: PhotoItem[];
  voiceNoteData: string | null;
  revealType: string; // GIFT_CODE | TICKET | SECRET_NOTE | EVENT_RSVP
  revealLabel: string;
  revealTitle: string;
  revealValue: string;
  revealSubtitle: string;
  revealCtaUrl: string;
  hasPasscode: boolean;
  unlockAt: string | null;
  isLuxury: boolean;
  hideBranding: boolean;
  isDemo: boolean;
  viewCount: number;
  firstOpenedAt: string | null;
  scratchedAt: string | null;
  createdAt: string;
  reactions?: CapsuleReaction[];
  rsvps?: CapsuleRsvp[];
}

export interface BrandSettingsData {
  brandName: string;
  studioLabel: string;
  tagline: string;
  accentColor: string;
  watermarkCta: string;
  luxuryPriceCents: number;
  passPriceCents: number;
}

export function safeParsePhotos(json: string | null | undefined): PhotoItem[] {
  if (!json) return [];
  try {
    const parsed = JSON.parse(json);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.url === "string")
      .map((item) => ({
        url: item.url,
        caption: String(item.caption || ""),
        date: item.date ? String(item.date) : undefined,
      }));
  } catch {
    return [];
  }
}

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;
}
