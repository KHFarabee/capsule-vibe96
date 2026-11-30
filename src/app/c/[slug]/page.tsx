import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getBrandSettings } from "@/lib/brand";
import { isTimeLocked, serializePublicCapsule } from "@/lib/security";
import { CapsuleExperience } from "@/components/CapsuleExperience";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const capsule = await prisma.capsule.findFirst({
    where: { OR: [{ slug }, { id: slug }] },
  });
  const brand = await getBrandSettings();

  if (!capsule) {
    return { title: `Capsule Not Found · ${brand.brandName}` };
  }

  const title = `For ${capsule.recipientName} — A Private ${capsule.occasion} Capsule`;
  const description = `${capsule.senderName} hand-sealed a private ${capsule.occasion.toLowerCase()} experience for ${capsule.recipientName}. Tap to break the wax seal.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function PublicCapsulePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [capsule, brand] = await Promise.all([
    prisma.capsule.findFirst({
      where: { OR: [{ slug }, { id: slug }] },
    }),
    getBrandSettings(),
  ]);

  if (!capsule) {
    notFound();
  }

  // Strictly redact sensitive letter/gift content on SSR when passcode or time-locked!
  const redact = Boolean(capsule.passcode) || isTimeLocked(capsule.unlockAt);

  return (
    <CapsuleExperience
      brand={brand}
      capsule={serializePublicCapsule(capsule, redact)}
    />
  );
}
