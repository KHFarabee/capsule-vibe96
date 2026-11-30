import { NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";

/**
 * Verified Stripe webhook handler.
 * Fails closed when STRIPE_SECRET_KEY or STRIPE_WEBHOOK_SECRET is unset.
 */
export async function POST(req: Request) {
  const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();

  if (!stripeKey || !webhookSecret) {
    return NextResponse.json(
      { error: "Stripe webhook secret is not configured." },
      { status: 503 }
    );
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header." },
      { status: 400 }
    );
  }

  const rawBody = await req.text();
  const stripe = new Stripe(stripeKey);

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch {
    return NextResponse.json(
      { error: "Invalid Stripe webhook signature." },
      { status: 400 }
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const tier = session.metadata?.tier;
    const capsuleId = session.metadata?.capsuleId;
    const userId = session.metadata?.userId;

    if (tier === "OCCASIONS_PASS" && userId) {
      await prisma.user.update({
        where: { id: userId },
        data: { plan: "OCCASIONS_PASS" },
      });
    }

    if (capsuleId) {
      await prisma.capsule.update({
        where: { id: capsuleId },
        data: { isLuxury: true, hideBranding: true },
      });
    }
  }

  return NextResponse.json({ received: true });
}
