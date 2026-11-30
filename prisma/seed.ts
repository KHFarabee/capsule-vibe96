import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { DEFAULT_BRAND } from "../src/config/brand.defaults";

const prisma = new PrismaClient();

function svgArt(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const ART_PARIS_1 = svgArt(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 450'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='#1B132B'/><stop offset='52%' stop-color='#482A4A'/><stop offset='100%' stop-color='#D4AF37'/></linearGradient></defs><rect width='600' height='450' fill='url(#g)'/><circle cx='445' cy='115' r='68' fill='#FFF2C6' opacity='0.9'/><path d='M298 110 L306 110 L328 330 L276 330 Z' fill='#150E20' opacity='0.82'/><path d='M260 330 Q302 275 344 330' fill='#482A4A'/><path d='M0 330 Q180 295 360 325 T600 315 L600 450 L0 450 Z' fill='#100B19'/><text x='38' y='406' fill='#F5E0A3' font-family='Georgia,serif' font-size='22' font-style='italic'>Evening Along the Seine</text></svg>`
);

const ART_PARIS_2 = svgArt(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 450'><defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='#2D1E3E'/><stop offset='60%' stop-color='#6E4352'/><stop offset='100%' stop-color='#E5B97E'/></linearGradient></defs><rect width='600' height='450' fill='url(#g)'/><rect x='110' y='90' width='380' height='250' rx='18' fill='none' stroke='#F5E0A3' stroke-opacity='0.45' stroke-width='2'/><circle cx='300' cy='215' r='64' fill='#FFF4D4' opacity='0.22'/><text x='300' y='210' text-anchor='middle' fill='#FAF4E8' font-family='Georgia,serif' font-size='34' font-style='italic'>Le Marais</text><text x='300' y='246' text-anchor='middle' fill='#F5E0A3' font-family='system-ui,sans-serif' font-size='13' letter-spacing='5'>BOUTIQUE HOTEL SUITE</text></svg>`
);

const ART_BIRTHDAY = svgArt(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 450'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='#F7EFE1'/><stop offset='55%' stop-color='#E9D4BC'/><stop offset='100%' stop-color='#B86B6B'/></linearGradient></defs><rect width='600' height='450' fill='url(#g)'/><circle cx='300' cy='190' r='96' fill='#9B1B30' opacity='0.14'/><circle cx='300' cy='190' r='56' fill='#9B1B30' opacity='0.22'/><text x='300' y='204' text-anchor='middle' fill='#5E1220' font-family='Georgia,serif' font-size='52' font-style='italic'>XXVIII</text><text x='300' y='378' text-anchor='middle' fill='#5E1220' font-family='Georgia,serif' font-size='21' font-style='italic'>Candlelight &amp; Champagne</text></svg>`
);

const ART_GALA = svgArt(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 450'><defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='#FDF1F4'/><stop offset='58%' stop-color='#ECCAD4'/><stop offset='100%' stop-color='#B77485'/></linearGradient></defs><rect width='600' height='450' fill='url(#g)'/><path d='M160 360 L160 190 A140 140 0 0 1 440 190 L440 360' fill='none' stroke='#FFFDFD' stroke-width='3' opacity='0.8'/><circle cx='300' cy='175' r='44' fill='#FFF9F7' opacity='0.75'/><text x='300' y='318' text-anchor='middle' fill='#4B2530' font-family='Georgia,serif' font-size='28' font-style='italic'>The Glasshouse</text></svg>`
);

const ART_VIP = svgArt(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 450'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='#091F19'/><stop offset='55%' stop-color='#144235'/><stop offset='100%' stop-color='#B89140'/></linearGradient></defs><rect width='600' height='450' fill='url(#g)'/><path d='M110 360 C190 210, 310 130, 485 95 C385 215, 315 295, 110 360 Z' fill='#E8CE8C' opacity='0.34'/><circle cx='165' cy='130' r='42' fill='#F5E0A3' opacity='0.72'/><text x='44' y='404' fill='#F3EFE4' font-family='Georgia,serif' font-size='22' font-style='italic'>Atelier Reserve · 2026</text></svg>`
);

async function main() {
  const demoPassword = process.env.SEED_DEMO_PASSWORD?.trim();
  if (!demoPassword || demoPassword.length < 8) {
    throw new Error(
      'Set SEED_DEMO_PASSWORD (minimum 8 characters) before running db:seed. Never run demo seeding on a live production database with a hardcoded password.'
    );
  }

  await prisma.brandSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      ...DEFAULT_BRAND,
    },
  });

  const passwordHash = await bcrypt.hash(demoPassword, 10);
  const demoUser = await prisma.user.upsert({
    where: { email: "studio@vibe96.co" },
    update: { passwordHash },
    create: {
      email: "studio@vibe96.co",
      name: "Elena Vance",
      passwordHash,
      plan: "OCCASIONS_PASS",
      role: "ADMIN",
    },
  });

  const demos = [
    {
      slug: "paris-escape-demo",
      theme: "midnight-velvet",
      foilStyle: "champagne-gold",
      soundscape: "warm-piano",
      waxMonogram: "J",
      occasion: "Travel Surprise",
      recipientName: "Sophia",
      senderName: "Julian",
      headline: "Pack Light — Paris Awaits",
      message:
        "Dearest Sophia,\n\nYou have poured your whole heart into this year without pausing once to celebrate yourself. So I conspired with your calendar and stole us a long weekend away.\n\nGrab your favorite wool coat, leave your laptop behind, and scratch the champagne foil below to see where we are flying Friday evening.",
      signature: "Counting every hour, Julian",
      photosJson: JSON.stringify([
        { url: ART_PARIS_1, caption: "Golden hour along the Seine", date: "DEC 2026" },
        { url: ART_PARIS_2, caption: "Our suite in Le Marais", date: "RESERVED" },
      ]),
      revealType: "TICKET",
      revealLabel: "Scratch for your boarding pass",
      revealTitle: "First-Class Weekend Escape",
      revealValue: "Two Nights in Paris · Le Marais",
      revealSubtitle: "Departs Fri 6:15 PM · Window Seats 2A & 2B",
      revealCtaUrl: "",
      isLuxury: true,
      hideBranding: false,
      isDemo: true,
      viewCount: 18,
      firstOpenedAt: new Date(Date.now() - 86400000 * 2),
      scratchedAt: new Date(Date.now() - 86400000 * 2 + 45000),
    },
    {
      slug: "birthday-heirloom-demo",
      theme: "crimson-linen",
      foilStyle: "champagne-gold",
      soundscape: "music-box",
      waxMonogram: "E",
      occasion: "Birthday",
      recipientName: "Clara",
      senderName: "Elena",
      headline: "Twenty-Eight & Effortlessly Golden",
      message:
        "Happy Birthday, Clara.\n\nA quick text never felt big enough for the person who turns every ordinary Tuesday into a memory. May this year bring you unhurried mornings, loud laughter, and bold new chapters.\n\nScratch the gold seal below for a little afternoon indulgence on me.",
      signature: "Always cheering for you, Elena",
      photosJson: JSON.stringify([
        { url: ART_BIRTHDAY, caption: "To your brightest chapter yet", date: "NOV 2026" },
      ]),
      revealType: "GIFT_CODE",
      revealLabel: "Scratch for your birthday gift card",
      revealTitle: "$150 Maison Aesop Gift Credit",
      revealValue: "CLARA-GOLD-2826",
      revealSubtitle: "Valid online & in-boutique · Never expires",
      revealCtaUrl: "https://example.com/redeem",
      isLuxury: false,
      hideBranding: false,
      isDemo: true,
      viewCount: 9,
      firstOpenedAt: new Date(Date.now() - 86400000),
      scratchedAt: new Date(Date.now() - 86400000 + 30000),
    },
    {
      slug: "conservatory-gala-demo",
      theme: "rose-pearl",
      foilStyle: "rose-gold",
      soundscape: "velvet-pad",
      waxMonogram: "C&L",
      occasion: "Wedding & Gala",
      recipientName: "Amara & Devon",
      senderName: "Camille & Lucas",
      headline: "Under the Conservatory Stars",
      message:
        "Dearest Amara & Devon,\n\nWe would be truly honored to share an evening of candlelight, string quartets, and champagne with the people who mean the world to us.\n\nScratch the rose-gold seal below to unveil the venue details and confirm your RSVP directly inside this letter.",
      signature: "With all our love, Camille & Lucas",
      photosJson: JSON.stringify([
        { url: ART_GALA, caption: "The Grand Conservatory at dusk", date: "DEC 19" },
      ]),
      revealType: "EVENT_RSVP",
      revealLabel: "Scratch to unlock venue & RSVP",
      revealTitle: "Private Winter Gala Invitation",
      revealValue: "Sat, Dec 19 · 7:30 PM · The Glasshouse",
      revealSubtitle: "Black Tie Optional · Champagne Reception & Dinner",
      revealCtaUrl: "",
      isLuxury: true,
      hideBranding: false,
      isDemo: true,
      viewCount: 24,
      firstOpenedAt: new Date(Date.now() - 86400000 * 3),
      scratchedAt: new Date(Date.now() - 86400000 * 3 + 60000),
    },
    {
      slug: "vip-client-demo",
      theme: "emerald-botanical",
      foilStyle: "silver-frost",
      soundscape: "starry-chimes",
      waxMonogram: "V9",
      occasion: "VIP Client Gift",
      recipientName: "Marcus Chen",
      senderName: "Vibe96 Atelier",
      headline: "A Private Token of Appreciation",
      message:
        "Dear Marcus,\n\nLaunching your flagship collection together was one of our proudest collaborations this year. Remarkable partnerships deserve more than an automated thank-you email.\n\nScratch the brushed silver foil below to claim your private artisan coffee & studio reserve credit.",
      signature: "With gratitude, Vibe96 Atelier",
      photosJson: JSON.stringify([
        { url: ART_VIP, caption: "Crafted for remarkable partners", date: "VIP 2026" },
      ]),
      revealType: "GIFT_CODE",
      revealLabel: "Scratch to reveal VIP credit",
      revealTitle: "$200 Artisan Roasters & Reserve Pass",
      revealValue: "ATELIER-VIP-9600",
      revealSubtitle: "Complimentary courier delivery worldwide",
      revealCtaUrl: "",
      isLuxury: true,
      hideBranding: true,
      isDemo: true,
      viewCount: 6,
      firstOpenedAt: new Date(Date.now() - 43200000),
      scratchedAt: null,
    },
  ];

  for (const item of demos) {
    const cap = await prisma.capsule.upsert({
      where: { slug: item.slug },
      update: {},
      create: {
        ...item,
        userId: demoUser.id,
      },
    });

    if (item.slug === "paris-escape-demo") {
      const count = await prisma.reaction.count({ where: { capsuleId: cap.id } });
      if (count === 0) {
        await prisma.reaction.create({
          data: {
            capsuleId: cap.id,
            senderName: "Sophia",
            emoji: "😭",
            note: "ARE YOU KIDDING ME?! I literally screamed when the gold foil revealed Paris!! Packing right now!!",
          },
        });
      }
    }

    if (item.slug === "conservatory-gala-demo") {
      const rsvpCount = await prisma.rsvp.count({ where: { capsuleId: cap.id } });
      if (rsvpCount === 0) {
        await prisma.rsvp.createMany({
          data: [
            {
              capsuleId: cap.id,
              guestName: "Amara & Devon",
              guestEmail: "amara@example.com",
              status: "ATTENDING",
              guests: 2,
              note: "Wouldn't miss it for the world! Vegetarian option for Amara.",
            },
            {
              capsuleId: cap.id,
              guestName: "Nadia Brooks",
              guestEmail: "nadia@example.com",
              status: "ATTENDING",
              guests: 1,
              note: "This invitation gave me actual chills!",
            },
          ],
        });
      }
    }
  }

  console.log("✦ Seeded Capsule by Vibe96 demo studio & 4 interactive showcases.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
