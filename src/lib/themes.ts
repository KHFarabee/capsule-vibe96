export type ThemeId =
  | "midnight-velvet"
  | "crimson-linen"
  | "rose-pearl"
  | "emerald-botanical"
  | "obsidian-vinyl";

export type FoilStyleId =
  | "champagne-gold"
  | "rose-gold"
  | "silver-frost"
  | "holographic";

export type SoundscapeId =
  | "warm-piano"
  | "velvet-pad"
  | "music-box"
  | "starry-chimes"
  | "silent";

export interface CapsuleTheme {
  id: ThemeId;
  name: string;
  tagline: string;
  isLuxury: boolean;
  isDark: boolean;
  stageBg: string;
  stageGlow: string;
  envelopeBody: string;
  envelopeFlap: string;
  envelopeBorder: string;
  envelopeText: string;
  waxBg: string;
  waxRing: string;
  waxText: string;
  cardBg: string;
  cardBorder: string;
  cardText: string;
  cardMuted: string;
  accent: string;
  accentSoft: string;
  confettiColors: string[];
  swatch: [string, string, string];
}

export const CAPSULE_THEMES: Record<ThemeId, CapsuleTheme> = {
  "midnight-velvet": {
    id: "midnight-velvet",
    name: "Midnight Velvet",
    tagline: "Obsidian plum & champagne gold foil",
    isLuxury: false,
    isDark: true,
    stageBg:
      "radial-gradient(ellipse at 50% 0%, #241935 0%, #100C17 55%, #07060A 100%)",
    stageGlow: "rgba(229, 200, 144, 0.22)",
    envelopeBody: "linear-gradient(155deg, #21182F 0%, #140E1E 100%)",
    envelopeFlap: "linear-gradient(180deg, #2C203F 0%, #1A1226 100%)",
    envelopeBorder: "rgba(229, 200, 144, 0.34)",
    envelopeText: "#F7EFE0",
    waxBg: "radial-gradient(circle at 32% 30%, #F2D79A 0%, #C79A3B 55%, #8A641A 100%)",
    waxRing: "rgba(255, 244, 214, 0.55)",
    waxText: "#2D1E04",
    cardBg: "linear-gradient(180deg, #FAF6EE 0%, #F1E9DA 100%)",
    cardBorder: "rgba(199, 154, 59, 0.32)",
    cardText: "#1E1815",
    cardMuted: "#6F6256",
    accent: "#D4AF37",
    accentSoft: "rgba(212, 175, 55, 0.14)",
    confettiColors: ["#E5C890", "#D4AF37", "#FFF6DC", "#C084FC", "#FDE68A"],
    swatch: ["#140E1E", "#D4AF37", "#FAF6EE"],
  },
  "crimson-linen": {
    id: "crimson-linen",
    name: "Crimson Linen",
    tagline: "Heirloom parchment & burgundy wax seal",
    isLuxury: false,
    isDark: false,
    stageBg:
      "radial-gradient(ellipse at 50% 0%, #F6EDE0 0%, #EADFCE 60%, #DDD0BC 100%)",
    stageGlow: "rgba(155, 27, 48, 0.16)",
    envelopeBody: "linear-gradient(155deg, #FBF6EC 0%, #EDE2CF 100%)",
    envelopeFlap: "linear-gradient(180deg, #FFFBF3 0%, #E7D9C2 100%)",
    envelopeBorder: "rgba(128, 98, 66, 0.28)",
    envelopeText: "#2B211A",
    waxBg: "radial-gradient(circle at 32% 30%, #C7324A 0%, #8E1629 58%, #580917 100%)",
    waxRing: "rgba(255, 210, 216, 0.4)",
    waxText: "#FCE9EC",
    cardBg: "linear-gradient(180deg, #FFFDF9 0%, #F7F0E4 100%)",
    cardBorder: "rgba(155, 27, 48, 0.2)",
    cardText: "#251C16",
    cardMuted: "#736355",
    accent: "#9B1B30",
    accentSoft: "rgba(155, 27, 48, 0.1)",
    confettiColors: ["#9B1B30", "#D4AF37", "#F2C6C2", "#FFF8EE", "#B45309"],
    swatch: ["#EFE5D4", "#9B1B30", "#251C16"],
  },
  "rose-pearl": {
    id: "rose-pearl",
    name: "Rose Pearl",
    tagline: "Blush silk, pearl sheen & rose gold",
    isLuxury: true,
    isDark: false,
    stageBg:
      "radial-gradient(ellipse at 50% 0%, #FDF2F4 0%, #F5E1E6 55%, #E8CED6 100%)",
    stageGlow: "rgba(206, 128, 146, 0.28)",
    envelopeBody: "linear-gradient(155deg, #FFF8F9 0%, #F2DCE2 100%)",
    envelopeFlap: "linear-gradient(180deg, #FFFFFF 0%, #EED3DB 100%)",
    envelopeBorder: "rgba(191, 123, 138, 0.35)",
    envelopeText: "#362028",
    waxBg: "radial-gradient(circle at 32% 30%, #F3C4B8 0%, #C88479 58%, #8E5249 100%)",
    waxRing: "rgba(255, 240, 236, 0.5)",
    waxText: "#FFF7F5",
    cardBg: "linear-gradient(180deg, #FFFCFD 0%, #FAF0F3 100%)",
    cardBorder: "rgba(196, 127, 140, 0.28)",
    cardText: "#2F1D23",
    cardMuted: "#7E5D67",
    accent: "#C27585",
    accentSoft: "rgba(194, 117, 133, 0.13)",
    confettiColors: ["#E8A5B3", "#F3C4B8", "#FFF5F7", "#D4AF37", "#C27585"],
    swatch: ["#F7E4E9", "#C88479", "#2F1D23"],
  },
  "emerald-botanical": {
    id: "emerald-botanical",
    name: "Emerald Botanical",
    tagline: "Conservatory green & antique brass",
    isLuxury: true,
    isDark: true,
    stageBg:
      "radial-gradient(ellipse at 50% 0%, #103229 0%, #091E18 58%, #04100D 100%)",
    stageGlow: "rgba(212, 175, 55, 0.2)",
    envelopeBody: "linear-gradient(155deg, #133A2E 0%, #0A221B 100%)",
    envelopeFlap: "linear-gradient(180deg, #18493B 0%, #0E2B22 100%)",
    envelopeBorder: "rgba(217, 185, 115, 0.34)",
    envelopeText: "#F3EFE4",
    waxBg: "radial-gradient(circle at 32% 30%, #ECD193 0%, #B79040 58%, #76581A 100%)",
    waxRing: "rgba(255, 246, 222, 0.45)",
    waxText: "#1E1605",
    cardBg: "linear-gradient(180deg, #FBF8F1 0%, #EFEADF 100%)",
    cardBorder: "rgba(183, 144, 64, 0.32)",
    cardText: "#15261F",
    cardMuted: "#556B61",
    accent: "#C7A04A",
    accentSoft: "rgba(199, 160, 74, 0.14)",
    confettiColors: ["#D9B973", "#34D399", "#FBF8F1", "#B79040", "#A7F3D0"],
    swatch: ["#0D2B22", "#C7A04A", "#FBF8F1"],
  },
  "obsidian-vinyl": {
    id: "obsidian-vinyl",
    name: "Obsidian Vinyl",
    tagline: "Matte jet black & warm studio copper",
    isLuxury: true,
    isDark: true,
    stageBg:
      "radial-gradient(ellipse at 50% 0%, #241914 0%, #100C0B 55%, #060505 100%)",
    stageGlow: "rgba(234, 138, 76, 0.22)",
    envelopeBody: "linear-gradient(155deg, #1E1B1A 0%, #100E0D 100%)",
    envelopeFlap: "linear-gradient(180deg, #2A2523 0%, #151312 100%)",
    envelopeBorder: "rgba(234, 146, 92, 0.34)",
    envelopeText: "#FAF2EB",
    waxBg: "radial-gradient(circle at 32% 30%, #F4AE82 0%, #C76838 58%, #7C3817 100%)",
    waxRing: "rgba(255, 226, 206, 0.45)",
    waxText: "#270F04",
    cardBg: "linear-gradient(180deg, #171413 0%, #100D0C 100%)",
    cardBorder: "rgba(234, 146, 92, 0.3)",
    cardText: "#F8F1EA",
    cardMuted: "#B09D8E",
    accent: "#EA925C",
    accentSoft: "rgba(234, 146, 92, 0.15)",
    confettiColors: ["#EA925C", "#F4AE82", "#FDE68A", "#FFFFFF", "#C76838"],
    swatch: ["#110E0D", "#EA925C", "#FAF2EB"],
  },
};

export interface FoilStyle {
  id: FoilStyleId;
  name: string;
  stops: [string, string, string, string];
  textColor: string;
}

export const FOIL_STYLES: Record<FoilStyleId, FoilStyle> = {
  "champagne-gold": {
    id: "champagne-gold",
    name: "Champagne Gold",
    stops: ["#C59A38", "#F3DC9B", "#B88622", "#E8C975"],
    textColor: "#4A3306",
  },
  "rose-gold": {
    id: "rose-gold",
    name: "Rose Gold",
    stops: ["#BA786D", "#F5CDC2", "#A96359", "#E8AFA3"],
    textColor: "#471F1A",
  },
  "silver-frost": {
    id: "silver-frost",
    name: "Brushed Silver",
    stops: ["#9AA3B0", "#EDF2F7", "#848F9E", "#D6DEE8"],
    textColor: "#242B35",
  },
  holographic: {
    id: "holographic",
    name: "Iridescent Prism",
    stops: ["#C7B4F6", "#F7C5D8", "#A7E6E3", "#FBE4A8"],
    textColor: "#2D2345",
  },
};

export const SOUNDSCAPE_OPTIONS: {
  id: SoundscapeId;
  name: string;
  description: string;
}[] = [
  {
    id: "warm-piano",
    name: "Warm Piano Glow",
    description: "Soft Rhodes-like major 9th chord swells",
  },
  {
    id: "velvet-pad",
    name: "Velvet Horizon",
    description: "Dreamy atmospheric harmonic pad",
  },
  {
    id: "music-box",
    name: "Heirloom Music Box",
    description: "Delicate golden arpeggiated bell notes",
  },
  {
    id: "starry-chimes",
    name: "Starlight Chimes",
    description: "Airy crystalline ambient shimmers",
  },
  {
    id: "silent",
    name: "Quiet Stationery",
    description: "Tactile wax & paper SFX only",
  },
];

export const OCCASIONS = [
  "Birthday",
  "Anniversary",
  "Travel Surprise",
  "Wedding & Gala",
  "Thank You",
  "VIP Client Gift",
  "Valentine's",
  "Graduation",
  "Just Because",
];

export function getTheme(id: string): CapsuleTheme {
  return (
    CAPSULE_THEMES[id as ThemeId] || CAPSULE_THEMES["midnight-velvet"]
  );
}

export function getFoilStyle(id: string): FoilStyle {
  return FOIL_STYLES[id as FoilStyleId] || FOIL_STYLES["champagne-gold"];
}
