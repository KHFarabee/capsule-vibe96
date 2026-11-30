import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  clearSessionCookie,
  getCurrentUser,
  setSessionCookie,
} from "@/lib/auth";
import { isDemoLoginEnabled } from "@/lib/env";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const authSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("login"),
    email: z.string().email(),
    password: z.string().min(6),
  }),
  z.object({
    action: z.literal("register"),
    name: z.string().min(2).max(60),
    email: z.string().email(),
    password: z.string().min(8).max(100),
  }),
  z.object({
    action: z.literal("demo"),
  }),
  z.object({
    action: z.literal("logout"),
  }),
]);

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({
    user,
    demoLoginEnabled: isDemoLoginEnabled(),
  });
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`auth:${ip}`, 25, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many requests. Please wait ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = authSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check your details and try again." },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (data.action === "logout") {
      await clearSessionCookie();
      return NextResponse.json({ ok: true });
    }

    if (data.action === "demo") {
      if (!isDemoLoginEnabled()) {
        return NextResponse.json(
          {
            error:
              "1-Click Demo login is disabled on this deployment. Sign in with your studio credentials or create an account.",
          },
          { status: 403 }
        );
      }

      const demoUser = await prisma.user.findUnique({
        where: { email: "studio@vibe96.co" },
      });
      if (!demoUser) {
        return NextResponse.json(
          {
            error:
              "Demo studio account is not seeded. Run SEED_DEMO_PASSWORD=... npm run db:seed locally.",
          },
          { status: 404 }
        );
      }

      await setSessionCookie({
        userId: demoUser.id,
        email: demoUser.email,
        name: demoUser.name,
        role: demoUser.role,
      });
      return NextResponse.json({
        user: {
          id: demoUser.id,
          email: demoUser.email,
          name: demoUser.name,
          plan: demoUser.plan,
          role: demoUser.role,
        },
      });
    }

    if (data.action === "register") {
      const email = data.email.toLowerCase().trim();
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        return NextResponse.json(
          { error: "An account with this email already exists." },
          { status: 409 }
        );
      }

      const count = await prisma.user.count();
      const passwordHash = await bcrypt.hash(data.password, 10);
      const user = await prisma.user.create({
        data: {
          email,
          name: data.name.trim(),
          passwordHash,
          role: count === 0 ? "ADMIN" : "USER",
        },
      });

      await setSessionCookie({
        userId: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      });

      return NextResponse.json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          plan: user.plan,
          role: user.role,
        },
      });
    }

    const email = data.email.toLowerCase().trim();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        plan: user.plan,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Auth error:", err);
    return NextResponse.json(
      { error: "Authentication request failed." },
      { status: 500 }
    );
  }
}
