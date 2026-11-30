import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getBrandSettings } from "@/lib/brand";
import { safeParsePhotos } from "@/lib/types";
import { Navbar } from "@/components/Navbar";
import { DashboardClient } from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [user, brand] = await Promise.all([
    getCurrentUser(),
    getBrandSettings(),
  ]);

  if (!user) {
    redirect("/login");
  }

  const rows = await prisma.capsule.findMany({
    where: { userId: user.id },
    include: {
      reactions: { orderBy: { createdAt: "desc" } },
      rsvps: { orderBy: { createdAt: "desc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  const capsules = rows.map((c) => ({
    id: c.id,
    slug: c.slug,
    theme: c.theme,
    foilStyle: c.foilStyle,
    soundscape: c.soundscape,
    waxMonogram: c.waxMonogram,
    occasion: c.occasion,
    recipientName: c.recipientName,
    senderName: c.senderName,
    headline: c.headline,
    message: c.message,
    signature: c.signature,
    photos: safeParsePhotos(c.photosJson),
    voiceNoteData: c.voiceNoteData,
    revealType: c.revealType,
    revealLabel: c.revealLabel,
    revealTitle: c.revealTitle,
    revealValue: c.revealValue,
    revealSubtitle: c.revealSubtitle,
    revealCtaUrl: c.revealCtaUrl,
    hasPasscode: Boolean(c.passcode),
    unlockAt: c.unlockAt ? c.unlockAt.toISOString() : null,
    isLuxury: c.isLuxury,
    hideBranding: c.hideBranding,
    isDemo: c.isDemo,
    viewCount: c.viewCount,
    firstOpenedAt: c.firstOpenedAt ? c.firstOpenedAt.toISOString() : null,
    scratchedAt: c.scratchedAt ? c.scratchedAt.toISOString() : null,
    createdAt: c.createdAt.toISOString(),
    reactions: c.reactions.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    })),
    rsvps: c.rsvps.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    })),
  }));

  return (
    <div className="min-h-screen bg-[#0B0A0E]">
      <Navbar brand={brand} />
      <DashboardClient
        userName={user.name}
        userPlan={user.plan}
        brandName={brand.brandName}
        initialCapsules={capsules}
      />
    </div>
  );
}
