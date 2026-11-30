export interface NoteWriterInput {
  recipientName: string;
  senderName: string;
  occasion: string;
  tone: "Heartfelt" | "Poetic" | "Playful" | "Luxury VIP";
  hint?: string;
}

export interface NoteWriterResult {
  headline: string;
  message: string;
  signature: string;
  source: "gemini" | "atelier";
}

/**
 * Generates an emotionally resonant, bespoke letter for a Capsule.
 * Uses Gemini API when GEMINI_API_KEY is configured, and gracefully
 * falls back to an editorial curated writer so it always works out of the box.
 */
export async function generatePoeticNote(
  input: NoteWriterInput
): Promise<NoteWriterResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (apiKey) {
    try {
      const prompt = `Write a short, gorgeous luxury digital gift letter for a "${input.occasion}" capsule.
Recipient: ${input.recipientName || "Someone special"}
Sender: ${input.senderName || "Me"}
Tone: ${input.tone}
Context/Gift hint: ${input.hint || "A thoughtful surprise"}

Return ONLY valid JSON with keys: "headline" (3-6 evocative words), "message" (2 short paragraphs, 55-85 words total, warm, authentic, zero clichés), "signature" (e.g. "Always yours, Name").`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          apiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.85,
            },
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const parsed = JSON.parse(text);
          if (parsed.headline && parsed.message) {
            return {
              headline: String(parsed.headline),
              message: String(parsed.message),
              signature: String(
                parsed.signature || `Warmly, ${input.senderName || "Yours"}`
              ),
              source: "gemini",
            };
          }
        }
      }
    } catch {
      // Fall through to built-in Atelier writer
    }
  }

  return buildCuratedNote(input);
}

function buildCuratedNote(input: NoteWriterInput): NoteWriterResult {
  const to = input.recipientName.trim() || "You";
  const from = input.senderName.trim() || "Me";
  const hint = input.hint?.trim();
  const occasion = input.occasion.toLowerCase();

  if (input.tone === "Luxury VIP") {
    return {
      headline: `A Private Token of Appreciation`,
      message: `Dear ${to},\n\nWorking alongside you has been a genuine highlight of this season. Exceptional partnerships deserve more than a quick email, so we sealed a small gesture below${hint ? `—${hint}—` : " "}with our gratitude.\n\nThank you for your trust, taste, and momentum. Here is to everything we build next.`,
      signature: `With appreciation, ${from}`,
      source: "atelier",
    };
  }

  if (input.tone === "Playful") {
    return {
      headline: `Okay ${to}, Don't Panic—Just Scratch Below`,
      message: `I could have sent a normal text for ${occasion === "just because" ? "today" : `your ${occasion}`}, but honestly, you deserve a tiny bit of drama and gold foil.\n\n${hint ? `Consider this your official clue: ${hint}. ` : ""}Go ahead—scratch the card below before I accidentally spoil the surprise myself.`,
      signature: `Your favorite troublemaker, ${from}`,
      source: "atelier",
    };
  }

  if (input.tone === "Poetic") {
    return {
      headline: `Kept in Gold & Quiet Wonder`,
      message: `Dearest ${to},\n\nSome moments arrive too softly for ordinary messages—they ask for heavy paper, warm light, and a pause worth keeping. Today is one of those rare pages.\n\n${hint ? `Tucked beneath the foil waits a promise: ${hint}. ` : ""}May this new chapter meet you with beauty, unhurried mornings, and everything your heart has been quietly hoping for.`,
      signature: `Forever in your corner, ${from}`,
      source: "atelier",
    };
  }

  // Heartfelt default
  if (occasion.includes("travel")) {
    return {
      headline: `Pack Light—Adventure Awaits`,
      message: `Dearest ${to},\n\nYou have been working so hard, and there is no one I would rather steal away for a few unforgettable days than you.\n\n${hint ? `${hint} ` : ""}Clear your calendar, grab your favorite coat, and scratch the gold card below to see where we are headed next.`,
      signature: `Counting down the days, ${from}`,
      source: "atelier",
    };
  }

  if (occasion.includes("wedding") || occasion.includes("gala")) {
    return {
      headline: `You Are Cordially Invited`,
      message: `Dearest ${to},\n\nWe would be truly honored to celebrate an unforgettable evening surrounded by the people who mean the world to us.\n\n${hint ? `${hint} ` : ""}Scratch the foil seal below to reveal the full venue details and let us know if you can join us under the lights.`,
      signature: `With love & anticipation, ${from}`,
      source: "atelier",
    };
  }

  return {
    headline: `For ${to}, Sealed With Love`,
    message: `Happy ${input.occasion}, ${to}.\n\nI wanted to wrap a small piece of how much you mean to me into something you could actually open and keep—not just another notification that disappears in a minute.\n\n${hint ? `There is a little surprise waiting for you below (${hint}). ` : ""}Thank you for being effortlessly wonderful. Scratch the foil card below when you are ready.`,
    signature: `Always yours, ${from}`,
    source: "atelier",
  };
}
