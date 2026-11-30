import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getBrandSettings } from "@/lib/brand";
import { getCurrentUser } from "@/lib/auth";

const brandSchema = z.object({
  brandName: z.string().min(1).max(40),
  studioLabel: z.string().max(40),
  tagline: z.string().min(4).max(180),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  watermarkCta: z.string().min(2).max(80),
  luxuryPriceCents: z.number().int().min(99).max(99900),
  passPriceCents: z.number().int().min(499).max(99900),
});

export async function GET() {
  const brand = await getBrandSettings();
  return NextResponse.json({ brand });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to edit studio branding." },
      { status: 401 }
    );
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Only Studio Admins can update global white-label branding." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = brandSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check brand fields and hex accent color." },
        { status: 400 }
      );
    }

    const updated = await prisma.brandSettings.upsert({
      where: { id: "default" },
      update: parsed.data,
      create: { id: "default", ...parsed.data },
    });

    return NextResponse.json({ brand: updated });
  } catch (err) {
    console.error("Brand update error:", err);
    return NextResponse.json(
      { error: "Failed to save brand settings." },
      { status: 500 }
    );
  }
}
