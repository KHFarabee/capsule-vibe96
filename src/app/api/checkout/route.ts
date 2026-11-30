import { NextResponse } from "next/server";
import Stripe from "stripe";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getBrandSettings } from "@/lib/brand";

const checkoutSchema = z.object({
  tier: z.enum(["LUXURY_SINGLE", "OCCASIONS_PASS"]),
  capsuleId: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid tier" }, { status: 400 });
    }

    const { tier, capsuleId } = parsed.data;
    const brand = await getBrandSettings();
    const user = await getCurrentUser();
    const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";

    // If live Stripe key is configured, launch real Stripe Checkout
    if (stripeKey) {
      const stripe = new Stripe(stripeKey);
      const isPass = tier === "OCCASIONS_PASS";
      const session = await stripe.checkout.sessions.create({
        mode: isPass ? "subscription" : "payment",
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: "usd",
              unit_amount: isPass
                ? brand.passPriceCents
                : brand.luxuryPriceCents,
              ...(isPass ? { recurring: { interval: "year" } } : {}),
              product_data: {
                name: isPass
                  ? `${brand.brandName} Occasions Pass (Annual)`
                  : `${brand.brandName} Luxury Edition Upgrade`,
                description: isPass
                  ? "Unlimited Luxury themes, voice notes, custom foil & zero watermark all year."
                  : "Unlock all Luxury themes, custom foil, voice notes & white-label mode for this Capsule.",
              },
            },
          },
        ],
        metadata: {
          tier,
          capsuleId: capsuleId || "",
          userId: user?.id || "",
        },
        success_url: `${appUrl}/dashboard?upgraded=1`,
        cancel_url: `${appUrl}/pricing?cancelled=1`,
      });

      return NextResponse.json({ mode: "stripe", url: session.url });
    }

    // Graceful instant Studio Demo Unlock when STRIPE_SECRET_KEY is not configured
    if (tier === "OCCASIONS_PASS" && user) {
      await prisma.user.update({
        where: { id: user.id },
        data: { plan: "OCCASIONS_PASS" },
      });
    }

    if (capsuleId) {
      await prisma.capsule.update({
        where: { id: capsuleId },
        data: { isLuxury: true, hideBranding: true },
      });
    }

    return NextResponse.json({
      mode: "demo_unlocked",
      message:
        "Luxury tier activated in Studio Demo Mode! Add STRIPE_SECRET_KEY to .env for live card billing.",
    });
  } catch (err) {
    console.error("Checkout error:", err);
    return NextResponse.json(
      { error: "Unable to initiate checkout." },
      { status: 500 }
    );
  }
}
