# How to Set Up & Deploy Capsule

This guide covers clean-machine installation across **Local + Docker PostgreSQL**, **Full Docker Compose**, **Linux VPS (PM2 + Nginx)**, and **Vercel + Neon/Supabase**.

## Prerequisites
- **Node.js `20+`** and **`npm 10+`**
- **PostgreSQL `16+`** (Docker, local Postgres, Neon, or Supabase)
- **Docker** (optional, for containerized Postgres or full-stack deployment)

---

## 1. Local Clean-Machine Setup (Node.js + Docker PostgreSQL)

```bash
# 1. Enter the app folder and create .env
cd "Node Project"
cp .env.example .env
```

Edit `Node Project/.env` and set these **3 required values**:
- `POSTGRES_PASSWORD` — strong random password (`openssl rand -hex 16`)
- `DATABASE_URL` — `postgresql://capsule:<POSTGRES_PASSWORD>@127.0.0.1:5432/capsule_db?schema=public`
- `JWT_SECRET` — strong 32+ character secret (`openssl rand -base64 32`)

```bash
# 2. Start PostgreSQL 16 bound to localhost
docker compose -f ../docker-compose.yml --env-file .env up -d postgres

# 3. Restore exact-pinned dependencies
npm ci

# 4. Generate Prisma client & apply versioned PostgreSQL migrations
npx prisma generate
npx prisma migrate deploy

# 5. (Optional — Local/Demo ONLY) Seed 4 showcase demos + demo studio account
SEED_DEMO_PASSWORD="<choose-8+-char-password>" npm run db:seed

# 6. Build and run
npm run build
npm run start
```

### First Admin Login & White-Label Branding
- On a clean production database, visit **`/login` → Create free account**. The first registered account is automatically promoted to **`ADMIN`**.
- Sign in and open **`/settings`** to live-customize your **Platform Brand Name**, **Studio Label**, **Tagline**, **Signature Accent Color**, **Viral Watermark CTA**, and **Pricing** with zero code changes.

---

## 2. Full Docker Compose Deployment (App + Migrations + Postgres)

From the archive root (after configuring `Node Project/.env`):

```bash
docker compose --env-file "Node Project/.env" up -d postgres
docker compose --env-file "Node Project/.env" --profile tools run --rm migrate
docker compose --env-file "Node Project/.env" up -d --build web
```

---

## 3. Linux VPS Deployment (PM2 + Nginx)

1. Provision PostgreSQL 16+ and create database `capsule_db`.
2. Copy `Node Project/` onto your server, configure `.env` with `DATABASE_URL`, `JWT_SECRET`, and `NEXT_PUBLIC_APP_URL="https://your-domain.com"`.
3. Install, migrate, and build:
   ```bash
   npm ci
   npx prisma generate
   npx prisma migrate deploy
   npm run build
   PORT=3000 pm2 start npm --name "capsule" -- start
   ```
4. Reverse-proxy HTTPS traffic from Nginx (`https://your-domain.com`) to `http://127.0.0.1:3000`.

---

## 4. Serverless Deployment (Vercel + Neon / Supabase)

1. Create a PostgreSQL database on [neon.tech](https://neon.tech) or [supabase.com](https://supabase.com).
2. Run migrations once from your terminal against your production `DATABASE_URL`:
   ```bash
   DATABASE_URL="<your-neon-url>" npx prisma migrate deploy
   ```
3. Import your repository in [vercel.com/new](https://vercel.com/new), set `DATABASE_URL`, `JWT_SECRET` (32+ chars), and `NEXT_PUBLIC_APP_URL`, and deploy.
4. *(Optional)* Configure Stripe Checkout (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` pointing to `/api/webhooks/stripe`) and Gemini AI letter drafting (`GEMINI_API_KEY`).

---

## 5. Verification

```bash
cd "Node Project"
npm run typecheck
npm run build
BASE_URL=http://localhost:3000 SEED_DEMO_PASSWORD="<your-seed-password>" npm test
```
