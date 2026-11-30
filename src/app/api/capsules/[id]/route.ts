import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isTimeLocked, serializePublicCapsule } from "@/lib/security";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const [capsule, user] = await Promise.all([
    prisma.capsule.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      include: {
        reactions: { orderBy: { createdAt: "desc" } },
        rsvps: { orderBy: { createdAt: "desc" } },
      },
    }),
    getCurrentUser(),
  ]);

  if (!capsule) {
    return NextResponse.json({ error: "Capsule not found" }, { status: 404 });
  }

  const isOwner = Boolean(
    user && (capsule.userId === user.id || user.role === "ADMIN")
  );
  const locked =
    !isOwner && (Boolean(capsule.passcode) || isTimeLocked(capsule.unlockAt));

  return NextResponse.json({
    capsule: {
      ...serializePublicCapsule(capsule, locked),
      ...(isOwner
        ? {
            reactions: capsule.reactions.map((r) => ({
              ...r,
              createdAt: r.createdAt.toISOString(),
            })),
            rsvps: capsule.rsvps.map((r) => ({
              ...r,
              createdAt: r.createdAt.toISOString(),
            })),
          }
        : {}),
    },
  });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.capsule.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (existing.userId !== user.id && user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.capsule.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
