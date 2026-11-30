import { ImageResponse } from "next/og";
import { prisma } from "@/lib/prisma";
import { getTheme } from "@/lib/themes";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const capsule = await prisma.capsule.findFirst({
    where: { OR: [{ slug }, { id: slug }] },
  });

  const theme = getTheme(capsule?.theme || "midnight-velvet");
  const recipient = capsule?.recipientName || "Someone Special";
  const sender = capsule?.senderName || "A Friend";
  const occasion = capsule?.occasion || "Private Surprise";
  const monogram = (capsule?.waxMonogram || "V").slice(0, 3);

  const occasionLine = `A PRIVATE ${occasion.toUpperCase()} CAPSULE`;
  const recipientLine = `For ${recipient}`;
  const senderLine = `Hand-sealed by ${sender} · Tap to Break the Wax Seal`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: theme.isDark
            ? `linear-gradient(145deg, ${theme.swatch[0]} 0%, #07060A 100%)`
            : `linear-gradient(145deg, #FAF4E8 0%, ${theme.swatch[0]} 100%)`,
          padding: "48px",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            position: "absolute",
            top: "28px",
            right: "28px",
            bottom: "28px",
            left: "28px",
            border: `2px solid ${theme.accent}`,
            borderRadius: "28px",
            opacity: 0.45,
          }}
        />

        {/* Wax Seal Medallion */}
        <div
          style={{
            width: "116px",
            height: "116px",
            borderRadius: "9999px",
            background: theme.accent,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "5px solid rgba(255,248,225,0.55)",
            boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
            fontSize: "48px",
            fontWeight: 700,
            color: "#1F1403",
            fontFamily: "Georgia, serif",
          }}
        >
          {monogram}
        </div>

        <div
          style={{
            display: "flex",
            marginTop: "28px",
            fontSize: "20px",
            letterSpacing: "6px",
            textTransform: "uppercase",
            color: theme.accent,
            fontWeight: 600,
          }}
        >
          {occasionLine}
        </div>

        <div
          style={{
            display: "flex",
            marginTop: "14px",
            fontSize: "68px",
            fontWeight: 700,
            color: theme.envelopeText,
            fontFamily: "Georgia, serif",
            textAlign: "center",
          }}
        >
          {recipientLine}
        </div>

        <div
          style={{
            display: "flex",
            marginTop: "14px",
            fontSize: "28px",
            color: theme.isDark
              ? "rgba(255,255,255,0.72)"
              : "rgba(35,28,22,0.72)",
            fontFamily: "Georgia, serif",
            fontStyle: "italic",
          }}
        >
          {senderLine}
        </div>
      </div>
    ),
    { ...size }
  );
}
