import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  isTimeLocked,
  serializePublicCapsule,
  verifyPasscode,
} from "@/lib/security";

const interactSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("open"),
    passcode: z.string().max(80).optional(),
  }),
  z.object({
    action: z.literal("scratch"),
  }),
  z.object({
    action: z.literal("react"),
    senderName: z.string().min(1).max(60),
    emoji: z.string().min(1).max(12),
    note: z.string().min(1).max(400),
  }),
  z.object({
    action: z.literal("rsvp"),
    guestName: z.string().min(1).max(80),
    guestEmail: z.string().max(120).optional().default(""),
    status: z.enum(["ATTENDING", "DECLINED", "MAYBE"]),
    guests: z.number().int().min(1).max(12).default(1),
    note: z.string().max(300).optional().default(""),
  }),
]);

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ip = getClientIp(req);
    const { id } = await context.params;

    const rl = checkRateLimit(`interact:${ip}:${id}`, 20, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many attempts. Please wait ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const capsule = await prisma.capsule.findFirst({
      where: { OR: [{ id }, { slug: id }] },
    });

    if (!capsule) {
      return NextResponse.json({ error: "Capsule not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = interactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid interaction payload" },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (data.action === "open") {
      if (isTimeLocked(capsule.unlockAt)) {
        return NextResponse.json(
          { error: "This Capsule is scheduled to unlock later." },
          { status: 403 }
        );
      }

      if (capsule.passcode) {
        const ok = await verifyPasscode(data.passcode || "", capsule.passcode);
        if (!ok) {
          return NextResponse.json(
            { error: "That secret passphrase didn't match. Try again!" },
            { status: 403 }
          );
        }
      }

      const updated = await prisma.capsule.update({
        where: { id: capsule.id },
        data: {
          viewCount: { increment: 1 },
          firstOpenedAt: capsule.firstOpenedAt ?? new Date(),
        },
      });

      // Return the unlocked full content strictly after server-side verification
      return NextResponse.json({
        ok: true,
        viewCount: updated.viewCount,
        capsule: serializePublicCapsule(updated, false),
      });
    }

    if (data.action === "scratch") {
      await prisma.capsule.update({
        where: { id: capsule.id },
        data: {
          scratchedAt: capsule.scratchedAt ?? new Date(),
        },
      });
      return NextResponse.json({ ok: true });
    }

    if (data.action === "react") {
      const reaction = await prisma.reaction.create({
        data: {
          capsuleId: capsule.id,
          senderName: data.senderName.trim(),
          emoji: data.emoji,
          note: data.note.trim(),
        },
      });
      return NextResponse.json({
        ok: true,
        reaction: {
          ...reaction,
          createdAt: reaction.createdAt.toISOString(),
        },
      });
    }

    const rsvp = await prisma.rsvp.create({
      data: {
        capsuleId: capsule.id,
        guestName: data.guestName.trim(),
        guestEmail: data.guestEmail.trim(),
        status: data.status,
        guests: data.guests,
        note: data.note.trim(),
      },
    });
    return NextResponse.json({
      ok: true,
      rsvp: {
        ...rsvp,
        createdAt: rsvp.createdAt.toISOString(),
      },
    });
  } catch (err) {
    console.error("Interact error:", err);
    return NextResponse.json(
      { error: "Could not record interaction." },
      { status: 500 }
    );
  }
}
