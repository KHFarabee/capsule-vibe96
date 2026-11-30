"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download, QrCode, Share2, Sparkles, X } from "lucide-react";
import type { CapsuleData } from "@/lib/types";
import { getTheme } from "@/lib/themes";
import { playSoftPop } from "@/lib/audio";

interface ShareKeepsakeCardProps {
  capsule: Pick<
    CapsuleData,
    | "slug"
    | "theme"
    | "waxMonogram"
    | "occasion"
    | "recipientName"
    | "senderName"
    | "headline"
  >;
  brandName?: string;
  onClose?: () => void;
  embedded?: boolean;
}

export function ShareKeepsakeCard({
  capsule,
  brandName = "Capsule",
  onClose,
  embedded = false,
}: ShareKeepsakeCardProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [downloading, setDownloading] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  const theme = getTheme(capsule.theme);
  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/c/${capsule.slug}`
      : `/c/${capsule.slug}`;

  useEffect(() => {
    setCanNativeShare(
      typeof navigator !== "undefined" && typeof navigator.share === "function"
    );
    QRCode.toDataURL(shareUrl, {
      width: 340,
      margin: 2,
      color: {
        dark: "#1B1512",
        light: "#FAF6EE",
      },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [shareUrl]);

  async function handleDownloadPng() {
    if (!qrDataUrl) return;
    setDownloading(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1350;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Luxury dark/light backdrop matching theme swatch
      const bgGrad = ctx.createLinearGradient(0, 0, 1080, 1350);
      bgGrad.addColorStop(0, theme.swatch[0]);
      bgGrad.addColorStop(1, theme.isDark ? "#07060A" : "#E5D8C5");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 1080, 1350);

      // Soft center radial aura
      const aura = ctx.createRadialGradient(540, 420, 40, 540, 420, 520);
      aura.addColorStop(0, "rgba(212, 175, 55, 0.24)");
      aura.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, 1080, 1350);

      // Double luxury editorial border
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 3;
      ctx.strokeRect(56, 56, 968, 1238);
      ctx.strokeStyle = "rgba(255,255,255,0.2)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(72, 72, 936, 1206);

      // Embossed wax medallion
      const medalGrad = ctx.createRadialGradient(520, 210, 10, 540, 230, 74);
      medalGrad.addColorStop(0, "#F5E0A3");
      medalGrad.addColorStop(0.6, theme.accent);
      medalGrad.addColorStop(1, "#7B5715");
      ctx.fillStyle = medalGrad;
      ctx.beginPath();
      ctx.arc(540, 230, 72, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(255,248,225,0.6)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(540, 230, 56, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#241704";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "bold 46px Georgia, serif";
      ctx.fillText((capsule.waxMonogram || "V").slice(0, 3), 540, 234);

      // Occasion & Recipient Typography
      ctx.fillStyle = theme.accent;
      ctx.font = "600 22px system-ui, -apple-system, sans-serif";
      ctx.fillText(
        `A PRIVATE ${capsule.occasion.toUpperCase()} CAPSULE`,
        540,
        355
      );

      ctx.fillStyle = theme.envelopeText;
      ctx.font = "600 74px Georgia, serif";
      ctx.fillText(`For ${capsule.recipientName}`, 540, 445);

      ctx.fillStyle = theme.isDark
        ? "rgba(255,255,255,0.68)"
        : "rgba(35,28,22,0.72)";
      ctx.font = "italic 34px Georgia, serif";
      ctx.fillText(`Hand-sealed by ${capsule.senderName}`, 540, 515);

      // Cream QR Container
      ctx.fillStyle = "#FAF6EE";
      ctx.beginPath();
      ctx.roundRect(350, 595, 380, 430, 32);
      ctx.fill();

      const qrImg = new Image();
      await new Promise<void>((resolve, reject) => {
        qrImg.onload = () => resolve();
        qrImg.onerror = reject;
        qrImg.src = qrDataUrl;
      });
      ctx.drawImage(qrImg, 390, 632, 300, 300);

      ctx.fillStyle = "#2A2018";
      ctx.font = "600 20px system-ui, -apple-system, sans-serif";
      ctx.fillText("SCAN TO BREAK THE WAX SEAL", 540, 982);

      // Footer signature
      ctx.fillStyle = theme.accent;
      ctx.font = "600 22px Georgia, serif";
      ctx.fillText(`✦  ${brandName}  ✦`, 540, 1148);

      ctx.fillStyle = theme.isDark
        ? "rgba(255,255,255,0.45)"
        : "rgba(35,28,22,0.5)";
      ctx.font = "400 20px monospace";
      const shortLink = shareUrl.replace(/^https?:\/\//, "");
      ctx.fillText(shortLink, 540, 1196);

      const link = document.createElement("a");
      link.download = `capsule-for-${capsule.recipientName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      playSoftPop();
    } finally {
      setDownloading(false);
    }
  }

  async function handleNativeShare() {
    if (!navigator.share) return;
    try {
      await navigator.share({
        title: `A Private ${capsule.occasion} Capsule for ${capsule.recipientName}`,
        text: `${capsule.senderName} hand-sealed a surprise for you ✨ Tap the wax seal to unwrap:`,
        url: shareUrl,
      });
    } catch {
      // User dismissed native share sheet
    }
  }

  const cardBody = (
    <div className="w-full max-w-sm rounded-3xl border border-[#E5C890]/30 bg-[#14111A] p-6 text-center shadow-2xl">
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E5C890]">
          <QrCode className="h-3.5 w-3.5" />
          <span>Printable QR Keepsake</span>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR card"
            className="rounded-full p-1 text-white/50 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Live Luxury Keepsake Card Preview */}
      <div
        className="mt-4 rounded-2xl border p-5 text-center shadow-inner paper-grain"
        style={{
          background: theme.stageBg,
          borderColor: theme.envelopeBorder,
        }}
      >
        <div
          className="wax-seal mx-auto flex h-12 w-12 items-center justify-center rounded-full font-serif text-lg font-bold"
          style={{ background: theme.waxBg, color: theme.waxText }}
        >
          {capsule.waxMonogram || "V"}
        </div>
        <p
          className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.22em]"
          style={{ color: theme.accent }}
        >
          {capsule.occasion} Capsule
        </p>
        <p
          className="mt-0.5 font-serif text-2xl font-semibold"
          style={{ color: theme.envelopeText }}
        >
          For {capsule.recipientName}
        </p>

        <div className="mx-auto mt-4 inline-block rounded-2xl bg-[#FAF6EE] p-3 shadow-lg">
          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrDataUrl}
              alt="Scannable Capsule QR Code"
              className="h-36 w-36 rounded-lg"
            />
          ) : (
            <div className="flex h-36 w-36 items-center justify-center text-xs text-stone-500">
              Generating QR...
            </div>
          )}
          <p className="mt-2 text-[9px] font-bold uppercase tracking-[0.18em] text-stone-700">
            Scan to Break Seal
          </p>
        </div>
      </div>

      <p className="mt-3 text-[11px] text-white/55">
        Print for a gift box or bouquet, or post directly to Instagram Stories.
      </p>

      <div className="mt-4 flex flex-col gap-2">
        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={!qrDataUrl || downloading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold text-[#1A1205] shadow-lg transition hover:brightness-110 disabled:opacity-50"
          style={{
            background:
              "linear-gradient(135deg, #F5E0A3 0%, #D4AF37 55%, #B88829 100%)",
          }}
        >
          <Download className="h-3.5 w-3.5" />
          <span>
            {downloading ? "Rendering HD Card..." : "Download HD Keepsake PNG"}
          </span>
        </button>

        {canNativeShare && (
          <button
            type="button"
            onClick={handleNativeShare}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] py-2.5 text-xs font-medium text-white transition hover:bg-white/10"
          >
            <Share2 className="h-3.5 w-3.5 text-[#E5C890]" />
            <span>Share via Device Sheet</span>
          </button>
        )}
      </div>

      {!embedded && (
        <div className="mt-3 flex items-center justify-center gap-1 text-[10px] text-white/40">
          <Sparkles className="h-3 w-3 text-[#E5C890]" />
          <span>1080 × 1350 Print &amp; Story Ready</span>
        </div>
      )}
    </div>
  );

  if (embedded) return cardBody;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div onClick={(e) => e.stopPropagation()}>{cardBody}</div>
    </div>
  );
}
