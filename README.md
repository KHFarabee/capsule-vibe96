# Capsule by Vibe96 — Interactive Luxury Digital Gift, Reveal & Invitation Studio

**Capsule** transforms ordinary gift cards, concert tickets, invitations, and heartfelt messages into **playable, wax-sealed 60-second unwrapping rituals** that work instantly in any mobile or desktop browser—zero app download required.

Built with **Next.js 15, React 19, TypeScript, Tailwind CSS, Prisma, HTML5 Canvas, and Web Audio API**.

---

## Signature Features

- **Interactive 3D Wax-Sealed Envelope (`/c/[slug]`):** Realistic embossed wax seal with custom monogram initials, 3D perspective flap opening, rising cotton stationery, and replayable unwrapping animation.
- **HTML5 Metallic Foil Scratch-Off Cards:** Recipients physically scratch away *Champagne Gold*, *Rose Gold*, *Brushed Silver*, or *Iridescent Prism* foil with finger or mouse to reveal:
  - **Gift Card / Voucher Codes** (with 1-click Copy & Redeem link)
  - **Boarding Passes & Event Tickets**
  - **Secret Notes**
  - **Formal Invitations with Live Interactive RSVP Forms**
- **Procedural Web Audio Engine:** Zero external MP3 files. Synthesizes tactile wax crack, paper glide, metallic scratch ticks, reveal celebration chimes, and 4 optional ambient soundscapes (*Warm Piano Glow*, *Velvet Horizon*, *Heirloom Music Box*, *Starlight Chimes*).
- **5 Handcrafted Luxury Themes:** *Midnight Velvet*, *Crimson Linen*, *Rose Pearl*, *Emerald Botanical*, and *Obsidian Vinyl*.
- **60-Second Split-Screen Composer Studio (`/create`):** Live interactive device preview on the right while editing on the left, client-side compressed Polaroid Memory Stack uploads, in-browser Voice Note Recorder, and an **Atelier AI Poetic Note Writer** (uses Google Gemini API if `GEMINI_API_KEY` is set, with a rich built-in curated fallback).
- **Privacy & Timed Ceremonies:** Optional Secret Passphrase lock and live Scheduled Countdown Timer.
- **Sender Analytics & Live Reactions (`/dashboard`):** Track unwraps, foil reveals, recipient emoji thank-you notes, and event RSVPs in real time.
- **100% White-Label Brand Studio (`/settings`) & Stripe-Ready Checkout (`/pricing`):** Customize brand name, studio label, accent color, viral watermark CTA, and pricing live without code edits. Stripe Checkout activates automatically when `STRIPE_SECRET_KEY` is provided, with a graceful Studio Demo Unlock fallback out of the box.

---

## Quickstart (Runs in 60 Seconds — Zero External Services Needed)

```bash
cd capsule
npm install
npm run setup   # Generates Prisma client, creates local SQLite DB, seeds 4 luxury demo capsules
npm run dev
```

Open **http://localhost:3000** in your browser.

- Click the interactive gold wax seal right in the hero, or explore the 4 curated live demos (`/c/paris-escape-demo`, `/c/birthday-heirloom-demo`, `/c/conservatory-gala-demo`, `/c/vip-client-demo`).
- Click **Sign in → 1-Click Enter Demo Studio** (`studio@vibe96.co` / `vibe96demo`) to explore the pre-populated Sender Dashboard and White-Label Brand Studio.

---

## Optional Production Configuration (`.env`)

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Defaults to `file:./dev.db` (SQLite). Switch `prisma/schema.prisma` provider to `postgresql` for Neon, Supabase, or RDS in production. |
| `JWT_SECRET` | Secret for signing `HttpOnly` session cookies (`openssl rand -base64 32`). |
| `GEMINI_API_KEY` | Optional. Powers live AI letter drafting via Gemini 2.5 Flash (falls back to built-in Atelier writer if unset). |
| `STRIPE_SECRET_KEY` | Optional. Activates live Stripe Checkout for Luxury Edition & Annual Occasions Pass billing. |
| `NEXT_PUBLIC_APP_URL` | Public production origin used for share links and Stripe redirects. |

---

## Verification

```bash
npm run typecheck
npm run build
```
