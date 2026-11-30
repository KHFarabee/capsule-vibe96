# Capsule — Interactive Digital Gift, Scratch-Off Reveal & Invitation Studio

**Capsule** is a complete, white-label **Next.js 15, TypeScript, Tailwind CSS, Prisma, and PostgreSQL** web application that transforms digital gift cards, event tickets, love letters, and VIP invitations into **playable 60-second wax-sealed unwrapping rituals**—working directly in mobile and desktop browsers with zero app download required.

Built for **e-commerce gifting brands, boutique agencies, wedding/event planners, and SaaS founders** launching a viral digital gifting product.

---

## Core Features

- **Physically Layered 3D Wax-Sealed Envelopes (`/c/[slug]`):** Two-beat opening choreography (wax seal cracks → flap swings behind → stationery glides cleanly out of an opaque front pocket), 3D pointer tilt sheen, living ambient dust particles, replay toggle, and mobile haptics.
- **Interactive HTML5 Brushed Metallic Scratch-Off Foil:** Finger/mouse scratchable *Champagne Gold*, *Rose Gold*, *Brushed Silver*, and *Iridescent Prism* foil with confetti celebration bursts supporting:
  - **Gift Card / Voucher Codes** (1-click Copy & optional HTTPS Redeem link)
  - **Boarding Passes & Event Tickets**
  - **Secret Notes**
  - **Formal Invitations with Live Interactive RSVP Forms**
- **60-Second Split-Screen Composer Studio (`/create`):** 1-click Quick Vibes presets, 5 luxury themes (*Midnight Velvet*, *Crimson Linen*, *Rose Pearl*, *Emerald Botanical*, *Obsidian Vinyl*), swipeable Polaroid Memory Stacks, browser Voice Note Recorder, Atelier AI Poetic Note Writer (Gemini API with built-in editorial fallback), `Sealed`/`Unfolded` preview toggle, and sticky mobile preview switcher.
- **Zero-Dependency Procedural Web Audio Engine:** Synthesizes tactile wax crack, paper glide, metallic foil scratch ticks, reveal chord blooms, and 4 ambient soundscapes with live studio auditioning.
- **Printable HD QR Keepsake Cards & Dynamic OG Social Previews:** Export `1080 × 1350` scannable QR PNG cards for gift boxes/bouquets and auto-generate `1200 × 630` social link preview cards (`/c/[slug]/opengraph-image`).
- **Sender Dashboard, Stripe Billing & Live White-Labeling:** Real-time open/scratch analytics, emoji reaction & RSVP feeds (`/dashboard`), Stripe Checkout + verified fail-closed webhook (`/api/webhooks/stripe`), and Admin-only White-Label Brand Studio (`/settings`).
- **Production Security:** Strict Zod-validated `JWT_SECRET` (no fallback), bcrypt passcode hashing with server-side secret redaction for locked/scheduled capsules, authenticated & owner-scoped mutating APIs, sliding-window rate limiting, and XSS URL/upload sanitization.

---

## Prerequisites & Clean Machine Quickstart

- **Node.js `>= 20.x`** (`npm` 10+)
- **PostgreSQL `16+`** (local Docker container, VPS, Neon, or Supabase)

For full **Docker**, **Linux VPS (PM2 + Nginx)**, and **Vercel + Neon/Supabase** deployment instructions, see [`HowToSetup.md`](./HowToSetup.md).

> **Single Env File & Schema Authority:**
> - Inside the release archive, the Next.js application lives in `Node Project/`.
> - `Node Project/prisma/schema.prisma` and `Node Project/prisma/migrations/` are authoritative; `database/schema.sql` is generated directly from Prisma via `npm run db:schema-sql`.

```bash
# 1. Enter the application directory and create .env from the template
cd "Node Project"
cp .env.example .env

# 2. Set required values in "Node Project/.env":
#    POSTGRES_PASSWORD=<run: openssl rand -hex 16>
#    DATABASE_URL="postgresql://capsule:<same POSTGRES_PASSWORD>@127.0.0.1:5432/capsule_db?schema=public"
#    JWT_SECRET=<run: openssl rand -base64 32>

# 3. Start PostgreSQL 16 (or point DATABASE_URL at your Neon / Supabase / local Postgres)
docker compose -f ../docker-compose.yml --env-file .env up -d postgres

# 4. Install exact-pinned dependencies
npm ci

# 5. Generate Prisma Client & run versioned PostgreSQL migrations
npx prisma generate
npx prisma migrate deploy

# 6. (Optional — Local/Demo ONLY) Seed 4 showcase capsules & demo admin account
#    NEVER run db:seed against a live production database.
SEED_DEMO_PASSWORD="<choose-8+-char-password>" npm run db:seed

# 7. Start the application
npm run dev
```

Open **http://localhost:3000**. On a fresh production database, visit `/login` → **Create free account** — the first registered user automatically receives the `ADMIN` role to unlock `/settings` white-labeling.

---

## Verification & Testing

```bash
cd "Node Project"
npm run typecheck
npm run build
BASE_URL=http://localhost:3000 SEED_DEMO_PASSWORD="<your-seed-password>" npm test
```

## License

Commercial buyer license terms and third-party open-source attributions are documented in [`LICENSE-NOTE.md`](./LICENSE-NOTE.md).
