-- Capsule by Vibe96 — PostgreSQL Demo Seed SQL
-- Note: For full interactive demo seeding (including hashed Studio Demo password
-- and illustrated Polaroid art cards), run: npm run db:seed
-- This standalone SQL seed inserts default white-label branding and starter
-- showcase records for clean database initialization.

INSERT INTO "BrandSettings" (
  "id", "brandName", "studioLabel", "tagline", "accentColor",
  "watermarkCta", "luxuryPriceCents", "passPriceCents", "updatedAt"
) VALUES (
  'default',
  'Capsule',
  'by Vibe96',
  'Turn digital gifts, invitations & surprises into unforgettable tactile unwrapping rituals.',
  '#D4AF37',
  'Craft a Capsule for someone',
  499,
  1900,
  NOW()
) ON CONFLICT ("id") DO NOTHING;

-- Demo Studio Admin (password set via npm run db:seed or registration flow)
INSERT INTO "User" (
  "id", "email", "name", "passwordHash", "plan", "role", "createdAt", "updatedAt"
) VALUES (
  'demo_studio_admin',
  'studio@vibe96.co',
  'Elena Vance',
  '$2a$10$REPLACE_BY_RUNNING_NPM_RUN_DB_SEED_HASH_PLACEHOLDER',
  'OCCASIONS_PASS',
  'ADMIN',
  NOW(),
  NOW()
) ON CONFLICT ("email") DO NOTHING;

INSERT INTO "Capsule" (
  "id", "slug", "userId", "theme", "foilStyle", "soundscape", "waxMonogram",
  "occasion", "recipientName", "senderName", "headline", "message", "signature",
  "photosJson", "revealType", "revealLabel", "revealTitle", "revealValue",
  "revealSubtitle", "revealCtaUrl", "isLuxury", "hideBranding", "isDemo",
  "viewCount", "createdAt", "updatedAt"
) VALUES
(
  'demo_paris_escape',
  'paris-escape-demo',
  'demo_studio_admin',
  'midnight-velvet',
  'champagne-gold',
  'warm-piano',
  'J',
  'Travel Surprise',
  'Sophia',
  'Julian',
  'Pack Light — Paris Awaits',
  E'Dearest Sophia,\n\nYou have poured your whole heart into this year without pausing once to celebrate yourself. Grab your favorite wool coat and scratch the champagne foil below.',
  'Counting every hour, Julian',
  '[]',
  'TICKET',
  'Scratch for your boarding pass',
  'First-Class Weekend Escape',
  'Two Nights in Paris · Le Marais',
  'Departs Fri 6:15 PM · Window Seats 2A & 2B',
  '',
  TRUE,
  FALSE,
  TRUE,
  18,
  NOW(),
  NOW()
),
(
  'demo_birthday_heirloom',
  'birthday-heirloom-demo',
  'demo_studio_admin',
  'crimson-linen',
  'champagne-gold',
  'music-box',
  'E',
  'Birthday',
  'Clara',
  'Elena',
  'Twenty-Eight & Effortlessly Golden',
  E'Happy Birthday, Clara.\n\nA quick text never felt big enough for the person who turns every ordinary Tuesday into a memory. Scratch the gold seal below for a little indulgence on me.',
  'Always cheering for you, Elena',
  '[]',
  'GIFT_CODE',
  'Scratch for your birthday gift card',
  '$150 Maison Aesop Gift Credit',
  'CLARA-GOLD-2826',
  'Valid online & in-boutique · Never expires',
  'https://example.com/redeem',
  FALSE,
  FALSE,
  TRUE,
  9,
  NOW(),
  NOW()
),
(
  'demo_conservatory_gala',
  'conservatory-gala-demo',
  'demo_studio_admin',
  'rose-pearl',
  'rose-gold',
  'velvet-pad',
  'C&L',
  'Wedding & Gala',
  'Amara & Devon',
  'Camille & Lucas',
  'Under the Conservatory Stars',
  E'Dearest Amara & Devon,\n\nWe would be truly honored to share an evening of candlelight, string quartets, and champagne with you. Scratch the rose-gold seal below to unlock venue details and RSVP.',
  'With all our love, Camille & Lucas',
  '[]',
  'EVENT_RSVP',
  'Scratch to unlock venue & RSVP',
  'Private Winter Gala Invitation',
  'Sat, Dec 19 · 7:30 PM · The Glasshouse',
  'Black Tie Optional · Champagne Reception & Dinner',
  '',
  TRUE,
  FALSE,
  TRUE,
  24,
  NOW(),
  NOW()
),
(
  'demo_vip_client',
  'vip-client-demo',
  'demo_studio_admin',
  'emerald-botanical',
  'silver-frost',
  'starry-chimes',
  'V9',
  'VIP Client Gift',
  'Marcus Chen',
  'Vibe96 Atelier',
  'A Private Token of Appreciation',
  E'Dear Marcus,\n\nLaunching your flagship collection together was one of our proudest collaborations this year. Scratch the brushed silver foil below to claim your private artisan reserve credit.',
  'With gratitude, Vibe96 Atelier',
  '[]',
  'GIFT_CODE',
  'Scratch to reveal VIP credit',
  '$200 Artisan Roasters & Reserve Pass',
  'ATELIER-VIP-9600',
  'Complimentary courier delivery worldwide',
  '',
  TRUE,
  TRUE,
  TRUE,
  6,
  NOW(),
  NOW()
)
ON CONFLICT ("slug") DO NOTHING;
