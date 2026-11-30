# CLAUDE.md — AI Coding Guide for Capsule by Vibe96

This guide helps AI coding assistants (Claude Code, Cursor, Antigravity, Codex) understand the architecture, conventions, security invariants, and verification workflows of **Capsule**.

---

## Architecture Overview

- **Framework:** Next.js 15 (App Router), React 19, TypeScript (strict), Tailwind CSS 3.4
- **Database:** PostgreSQL 16+ via Prisma ORM (`prisma/schema.prisma` is the source of truth; `database/schema.sql` is generated from it)
- **Authentication:** `HttpOnly` JWT cookie (`capsule_session`) signed via `jose` (`HS256`) + `bcryptjs` password hashing (`src/lib/auth.ts`)
- **Interactive Engines:**
  - `src/lib/audio.ts` — 100% procedural Web Audio API sound effects & 4 ambient soundscapes (zero external MP3 dependencies)
  - `src/components/ScratchOffCard.tsx` — HTML5 Canvas brushed metallic foil scratch-off card with `destination-out` compositing and `canvas-confetti` celebration
  - `src/components/CapsuleExperience.tsx` — Physically layered 4-layer 3D wax-sealed envelope unwrapping player (`Back Wall → Open Flap → Rising Letter → Opaque Front Pocket → Wax Seal`)
  - `src/components/ShareKeepsakeCard.tsx` — Offline `qrcode` + HTML5 Canvas `1080×1350` printable PNG keepsake card generator
  - `src/app/c/[slug]/opengraph-image.tsx` — Dynamic `1200×630` Satori/Next OG social link preview card

---

## Folder Map

```text
Node Project/
├── prisma/
│   ├── schema.prisma          # Authoritative PostgreSQL schema
│   └── seed.ts                # Idempotent demo studio & 4 showcase capsules seed
├── scripts/
│   └── verify-app.mjs         # End-to-end functional & security test suite
├── src/
│   ├── app/
│   │   ├── page.tsx           # Landing showcase + interactive hero envelope
│   │   ├── create/page.tsx    # 60-second split-screen Capsule Composer Studio
│   │   ├── c/[slug]/          # Public recipient unwrapping page + dynamic OG image
│   │   ├── dashboard/         # Authenticated sender analytics, reactions & RSVPs
│   │   ├── login/             # Auth + 1-click Demo Studio entry
│   │   ├── pricing/           # Stripe Checkout / Studio Demo Unlock pricing
│   │   ├── settings/          # Admin-only White-Label Brand Studio
│   │   └── api/               # Validated Next.js Route Handlers
│   ├── components/            # Modular UI & interactive canvas components
│   └── lib/                   # prisma, auth, brand, themes, audio, security, rate-limit, note-writer
```

---

## Security Invariants (Do Not Violate)

1. **Authenticated Mutating Endpoints:** `POST /api/capsules`, `DELETE /api/capsules/[id]`, `POST /api/checkout`, and `PATCH /api/brand` MUST call `getCurrentUser()` and return `401` if unauthenticated. Ownership (`capsule.userId === user.id || user.role === "ADMIN"`) is enforced on deletes and upgrades; `PATCH /api/brand` requires `user.role === "ADMIN"`.
2. **Zero Secret Leakage on Locked Capsules:** Passcodes are hashed with `bcryptjs` (`src/lib/security.ts`). Both `/c/[slug]` SSR and `GET /api/capsules/[id]` MUST redact `message`, `signature`, `photos`, `voiceNoteData`, `revealValue`, `revealSubtitle`, and `revealCtaUrl` whenever a capsule is passcode-locked or future time-locked (`unlockAt > now`) for non-owners. Secrets are released ONLY by `POST /api/capsules/[id]/interact` (`action: "open"`) after server-side verification.
3. **Input Sanitization & Rate Limiting:** All API payloads are validated with Zod; external URLs only allow `http:`/`https:`; uploaded photos reject unsafe SVGs; auth/creation/interaction/AI routes apply sliding-window rate limiting (`src/lib/rate-limit.ts`).
4. **Fail-Closed Stripe Webhook:** `/api/webhooks/stripe` MUST fail closed (`503`) if `STRIPE_WEBHOOK_SECRET` is unset and verify signatures with `stripe.webhooks.constructEvent()`.

---

## Commands & Verification

```bash
npm ci                 # Install exact pinned dependencies
npm run setup          # Generate Prisma client, push schema, seed demos
npm run typecheck      # tsc --noEmit
npm run build          # Production build + lint/type validation
BASE_URL=http://localhost:3000 npm test   # Full E2E functional & security suite
```
