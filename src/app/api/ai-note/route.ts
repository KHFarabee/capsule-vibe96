import { NextResponse } from "next/server";
import { z } from "zod";
import { generatePoeticNote } from "@/lib/note-writer";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const schema = z.object({
  recipientName: z.string().max(80).default(""),
  senderName: z.string().max(80).default(""),
  occasion: z.string().max(60).default("Birthday"),
  tone: z
    .enum(["Heartfelt", "Poetic", "Playful", "Luxury VIP"])
    .default("Heartfelt"),
  hint: z.string().max(240).optional(),
});

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`ai-note:${ip}`, 18, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Please wait ${rl.retryAfterSec}s before drafting again.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid note parameters" },
        { status: 400 }
      );
    }
    const result = await generatePoeticNote(parsed.data);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Could not draft letter right now." },
      { status: 500 }
    );
  }
}
