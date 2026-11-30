-- Generated from prisma/schema.prisma via prisma migrate diff
-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "plan" TEXT NOT NULL DEFAULT 'FREE',
    "role" TEXT NOT NULL DEFAULT 'USER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Capsule" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "userId" TEXT,
    "theme" TEXT NOT NULL DEFAULT 'midnight-velvet',
    "foilStyle" TEXT NOT NULL DEFAULT 'champagne-gold',
    "soundscape" TEXT NOT NULL DEFAULT 'warm-piano',
    "waxMonogram" TEXT NOT NULL DEFAULT 'V',
    "occasion" TEXT NOT NULL DEFAULT 'Birthday',
    "recipientName" TEXT NOT NULL,
    "senderName" TEXT NOT NULL,
    "headline" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "signature" TEXT NOT NULL DEFAULT '',
    "photosJson" TEXT NOT NULL DEFAULT '[]',
    "voiceNoteData" TEXT,
    "revealType" TEXT NOT NULL DEFAULT 'GIFT_CODE',
    "revealLabel" TEXT NOT NULL DEFAULT 'Scratch to reveal your surprise',
    "revealTitle" TEXT NOT NULL DEFAULT 'Your Private Gift',
    "revealValue" TEXT NOT NULL DEFAULT '',
    "revealSubtitle" TEXT NOT NULL DEFAULT '',
    "revealCtaUrl" TEXT NOT NULL DEFAULT '',
    "passcode" TEXT,
    "unlockAt" TIMESTAMP(3),
    "isLuxury" BOOLEAN NOT NULL DEFAULT false,
    "hideBranding" BOOLEAN NOT NULL DEFAULT false,
    "isDemo" BOOLEAN NOT NULL DEFAULT false,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "firstOpenedAt" TIMESTAMP(3),
    "scratchedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Capsule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Reaction" (
    "id" TEXT NOT NULL,
    "capsuleId" TEXT NOT NULL,
    "senderName" TEXT NOT NULL,
    "emoji" TEXT NOT NULL DEFAULT '🥹',
    "note" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Reaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Rsvp" (
    "id" TEXT NOT NULL,
    "capsuleId" TEXT NOT NULL,
    "guestName" TEXT NOT NULL,
    "guestEmail" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'ATTENDING',
    "guests" INTEGER NOT NULL DEFAULT 1,
    "note" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Rsvp_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BrandSettings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "brandName" TEXT NOT NULL DEFAULT 'Capsule',
    "studioLabel" TEXT NOT NULL DEFAULT 'by Vibe96',
    "tagline" TEXT NOT NULL DEFAULT 'Turn digital gifts, invitations & surprises into unforgettable tactile unwrapping rituals.',
    "accentColor" TEXT NOT NULL DEFAULT '#D4AF37',
    "watermarkCta" TEXT NOT NULL DEFAULT 'Craft a Capsule for someone',
    "luxuryPriceCents" INTEGER NOT NULL DEFAULT 499,
    "passPriceCents" INTEGER NOT NULL DEFAULT 1900,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BrandSettings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Capsule_slug_key" ON "Capsule"("slug");

-- CreateIndex
CREATE INDEX "Capsule_userId_idx" ON "Capsule"("userId");

-- CreateIndex
CREATE INDEX "Capsule_createdAt_idx" ON "Capsule"("createdAt");

-- CreateIndex
CREATE INDEX "Reaction_capsuleId_createdAt_idx" ON "Reaction"("capsuleId", "createdAt");

-- CreateIndex
CREATE INDEX "Rsvp_capsuleId_createdAt_idx" ON "Rsvp"("capsuleId", "createdAt");

-- AddForeignKey
ALTER TABLE "Capsule" ADD CONSTRAINT "Capsule_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reaction" ADD CONSTRAINT "Reaction_capsuleId_fkey" FOREIGN KEY ("capsuleId") REFERENCES "Capsule"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Rsvp" ADD CONSTRAINT "Rsvp_capsuleId_fkey" FOREIGN KEY ("capsuleId") REFERENCES "Capsule"("id") ON DELETE CASCADE ON UPDATE CASCADE;
