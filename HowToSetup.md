# How to Set Up & Deploy Capsule by Vibe96

This guide covers **GitHub + Vercel + Neon PostgreSQL (Recommended Live Demo)**, **Local Docker + PostgreSQL**, and **Linux VPS (PM2 + Nginx)**.

---

## 1. Fastest Production & Live Demo Deploy (GitHub + Vercel + Neon)

1. **Create a free Neon PostgreSQL database** at [neon.tech](https://neon.tech) and copy your pooled connection string (`postgresql://...?sslmode=require`).
2. **Push `capsule/` to a GitHub repository.**
3. **Import the repo on [vercel.com/new](https://vercel.com/new)** and set these Environment Variables:
   - `DATABASE_URL` — Your Neon PostgreSQL connection string
   - `JWT_SECRET` — Any strong 32+ char secret (e.g. `openssl rand -base64 32`)
   - `NEXT_PUBLIC_APP_URL` — Your Vercel URL (e.g. `https://capsule-vibe96.vercel.app`)
   - `GEMINI_API_KEY` *(optional)* — Live Gemini 2.5 Flash poetic letter writer (built-in Atelier writer works with zero keys)
   - `STRIPE_SECRET_KEY` & `STRIPE_WEBHOOK_SECRET` *(optional)* — Live Stripe billing (Demo Unlock works with zero keys)
4. **Click Deploy!**
   - `vercel.json` runs `npm run vercel-build`, which automatically generates Prisma Client, pushes the PostgreSQL schema to Neon, **seeds all 4 luxury showcase Demo Capsules + the Demo Studio account**, and builds Next.js!

---

## 2. Local Development (Docker Postgres or Neon)

Prerequisites: **Node.js 20+** and **npm 10+**.

```bash
cp .env.example .env
# Paste your Neon DATABASE_URL (or start local Postgres via: docker compose up -d postgres)
npm ci
npm run setup
npm run dev
```

Open **http://localhost:3000**:
- Showcase demos: `/c/paris-escape-demo`, `/c/birthday-heirloom-demo`, `/c/conservatory-gala-demo`, `/c/vip-client-demo`
- Demo Studio login: `/login` → **1-Click Enter Demo Studio** (`studio@vibe96.co` / `vibe96demo`)

---

## 3. Full Docker Deployment

```bash
cp .env.example .env
docker compose up -d --build
```

---

## 4. Stripe Webhook Setup (Optional Live Billing)

1. In Stripe Dashboard → **Developers → Webhooks**, add endpoint:
   `https://your-domain.com/api/webhooks/stripe`
2. Subscribe to `checkout.session.completed` and copy the signing secret into `STRIPE_WEBHOOK_SECRET`.
3. `/api/webhooks/stripe` fails closed (`503`) if `STRIPE_WEBHOOK_SECRET` is unset.

---

## 5. Verification Suite

```bash
BASE_URL=https://your-live-demo.vercel.app npm test
```
