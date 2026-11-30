# Changelog

## v1.0.1 — Audit & Security Hardening Release (2026-11-30)

### Security & Database
- Removed hardcoded fallback `JWT_SECRET`; added Zod-validated `src/lib/env.ts` failing fast when `JWT_SECRET` is missing or shorter than 32 characters.
- Enforced authenticated session checks (`401`) on `POST /api/capsules` and `POST /api/checkout`, plus owner-scoped `deleteMany({ where: { id, userId } })` on `DELETE /api/capsules/[id]`.
- Gated 1-click Demo Studio login behind explicit `ALLOW_DEMO_LOGIN="true"` env flag (disabled by default in production) and required `SEED_DEMO_PASSWORD` for `npm run db:seed`.
- Added PostgreSQL foreign-key & sorting indexes (`Capsule(userId)`, `Capsule(createdAt)`, `Reaction(capsuleId, createdAt)`, `Rsvp(capsuleId, createdAt)`), cascade delete on user-owned capsules, and versioned Prisma SQL migration (`prisma/migrations/20261130000000_init/migration.sql`).
- Hardened `docker-compose.yml` to require `POSTGRES_PASSWORD` (no default), bind Postgres to `127.0.0.1:5432`, and run migrations via a dedicated `tools` profile.
- Verified `npm audit --omit=dev` (0 critical vulnerabilities) and exact-pinned `qrcode@1.5.4` + moved `@types/qrcode@1.5.6` to `devDependencies`.

### Code Structure & Docs
- Centralized default studio brand settings in `src/config/brand.defaults.ts`.
- Synced `README.md`, `HowToSetup.md`, `CLAUDE.md`, `docs/ERD.md`, `Dockerfile`, and `database/schema.sql` cleanly around PostgreSQL 16+ and `Node Project/`.
- Added Vibe96 demo framing CSP (`frame-ancestors 'self' https://vibe96.com https://*.vibe96.com`) and `v96-demo.js` tracking support.

---

## v1.0.0 — Initial Vibe96 Release (2026-11-30)

- Interactive 4-layer 3D Wax-Sealed Envelope player (`/c/[slug]`) with ambient dust particles, pointer tilt sheen, and mobile haptics.
- HTML5 Brushed Metallic Scratch-Off Foil (`Champagne Gold`, `Rose Gold`, `Brushed Silver`, `Iridescent Prism`) supporting Gift Codes, Tickets, Secret Notes, and Live RSVPs.
- 60-Second Split-Screen Composer Studio (`/create`) with Quick Vibes presets, 5 luxury themes, swipeable Polaroid Memory Stacks, Voice Note Recorder, Atelier AI Note Writer, and mobile preview switcher.
- Procedural Web Audio Engine, Printable `1080 × 1350` HD QR Keepsake Cards, Dynamic `1200 × 630` OpenGraph previews, Sender Analytics Dashboard (`/dashboard`), Stripe Checkout + verified webhook, and Admin White-Label Studio (`/settings`).
