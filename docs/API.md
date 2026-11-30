# Capsule by Vibe96 — API Reference

All routes are served under `/api/*` using Next.js 15 App Router handlers with Zod validation and sliding-window rate limiting.

| Endpoint | Method | Auth | Description |
| --- | --- | --- | --- |
| `/api/auth` | `GET` | Optional | Returns currently signed-in session user (`{ user }`). |
| `/api/auth` | `POST` | Public (Rate-limited) | Supports `action`: `login`, `register`, `demo` (1-click Demo Studio), `logout`. Sets `HttpOnly` JWT session cookie. |
| `/api/capsules` | `GET` | Required (except `?scope=demos`) | Lists signed-in user's Capsules with reactions & RSVPs, or public demo showcase capsules. |
| `/api/capsules` | `POST` | Optional (Rate-limited) | Creates and seals a new Capsule. Hashes optional `passcode` with `bcryptjs` and sanitizes photo, audio, and CTA URLs. |
| `/api/capsules/[id]` | `GET` | Public / Owner | Fetches a Capsule by `id` or `slug`. Strictly redacts sensitive letter, photos, voice note, and reveal secrets if passcode- or time-locked for non-owners. |
| `/api/capsules/[id]` | `DELETE` | Owner / Admin | Permanently deletes a Capsule. |
| `/api/capsules/[id]/interact` | `POST` | Public (Rate-limited) | Recipient interactions: `open` (verifies passcode/unlock time and releases full sealed payload), `scratch` (logs foil reveal timestamp), `react` (saves emoji + thank-you note), `rsvp` (records guest RSVP). |
| `/api/ai-note` | `POST` | Public (Rate-limited) | Drafts a tailored letter (`headline`, `message`, `signature`) using Gemini 2.5 Flash when `GEMINI_API_KEY` is configured, with a built-in Atelier writer fallback. |
| `/api/checkout` | `POST` | Optional | Initiates Stripe Checkout for `LUXURY_SINGLE` or `OCCASIONS_PASS` when `STRIPE_SECRET_KEY` is configured, or activates Studio Demo Unlock locally. |
| `/api/webhooks/stripe` | `POST` | Stripe Signature | Verified webhook handler (`checkout.session.completed`). Fails closed if `STRIPE_WEBHOOK_SECRET` is unset. |
| `/api/brand` | `GET` | Public | Returns live white-label `BrandSettings`. |
| `/api/brand` | `PATCH` | Admin Only | Updates white-label platform branding, accent color, viral watermark CTA, and pricing. |
| `/c/[slug]/opengraph-image` | `GET` | Public | Dynamically renders a `1200×630` PNG social preview card for WhatsApp, iMessage, X, and Discord. |
