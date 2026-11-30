"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Eye,
  Sparkles,
  Heart,
  CalendarCheck,
  Copy,
  Check,
  ExternalLink,
  Trash2,
  Crown,
  QrCode,
  Lock,
} from "lucide-react";
import type { CapsuleData } from "@/lib/types";
import { getTheme } from "@/lib/themes";
import { ShareKeepsakeCard } from "./ShareKeepsakeCard";

export function DashboardClient({
  userName,
  userPlan,
  brandName,
  initialCapsules,
}: {
  userName: string;
  userPlan: string;
  brandName: string;
  initialCapsules: CapsuleData[];
}) {
  const [capsules, setCapsules] = useState<CapsuleData[]>(initialCapsules);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [qrCapsule, setQrCapsule] = useState<CapsuleData | null>(null);

  const totalViews = capsules.reduce((sum, c) => sum + c.viewCount, 0);
  const totalScratched = capsules.filter((c) => Boolean(c.scratchedAt)).length;
  const totalReactions = capsules.reduce(
    (sum, c) => sum + (c.reactions?.length || 0),
    0
  );
  const totalRsvps = capsules.reduce(
    (sum, c) => sum + (c.rsvps?.length || 0),
    0
  );

  async function handleCopy(slug: string, id: string) {
    const url = `${window.location.origin}/c/${slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this sealed Capsule permanently?")) return;
    const res = await fetch(`/api/capsules/${id}`, { method: "DELETE" });
    if (res.ok) {
      setCapsules((prev) => prev.filter((c) => c.id !== id));
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#E5C890]">
            Sender Studio
          </p>
          <h1 className="mt-1 font-serif text-4xl font-semibold text-[#FAF4E8]">
            Welcome, {userName}
          </h1>
          <div className="mt-2 inline-flex items-center gap-2 text-xs text-white/60">
            <Crown className="h-3.5 w-3.5 text-[#E5C890]" />
            <span>
              Plan:{" "}
              <strong className="text-[#F5E0A3]">
                {userPlan === "OCCASIONS_PASS"
                  ? "Occasions Pass (Unlimited Luxury)"
                  : "Free Classic"}
              </strong>
            </span>
          </div>
        </div>

        <Link
          href="/create"
          className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-xs font-bold text-[#1A1205] shadow-lg shadow-[#D4AF37]/20 transition hover:brightness-110"
          style={{
            background:
              "linear-gradient(135deg, #F5E0A3 0%, #D4AF37 55%, #B88829 100%)",
          }}
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Craft New Capsule</span>
        </Link>
      </div>

      {/* KPI STRIP */}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Capsules Sealed", value: capsules.length, icon: Sparkles },
          { label: "Total Unwraps", value: totalViews, icon: Eye },
          {
            label: "Foil Cards Revealed",
            value: totalScratched,
            icon: CalendarCheck,
          },
          {
            label: "Reactions & RSVPs",
            value: totalReactions + totalRsvps,
            icon: Heart,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-3xl border border-white/10 bg-[#14111A] p-5"
            >
              <div className="flex items-center justify-between text-white/50">
                <span className="text-xs font-medium">{kpi.label}</span>
                <Icon className="h-4 w-4 text-[#E5C890]" />
              </div>
              <p className="mt-3 font-serif text-4xl font-semibold text-[#FAF4E8]">
                {kpi.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* CAPSULES LIST */}
      <div className="mt-10 space-y-5">
        <h2 className="font-serif text-2xl font-semibold text-[#FAF4E8]">
          Your Sealed Capsules
        </h2>

        {capsules.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/15 bg-[#131019] p-12 text-center">
            <p className="font-serif text-2xl text-white/85">
              No Capsules Sealed Yet
            </p>
            <p className="mt-2 text-xs text-white/55">
              Craft your first wax-sealed digital gift or invitation in 60
              seconds.
            </p>
            <Link
              href="/create"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#D4AF37] px-6 py-2.5 text-xs font-bold text-[#1A1205]"
            >
              <Plus className="h-4 w-4" />
              <span>Open Composer Studio</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {capsules.map((cap) => {
              const t = getTheme(cap.theme);
              return (
                <div
                  key={cap.id}
                  className="rounded-3xl border border-white/10 bg-[#14111A] p-6 shadow-xl"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div
                        className="wax-seal flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-serif text-lg font-bold"
                        style={{ background: t.waxBg, color: t.waxText }}
                      >
                        {cap.waxMonogram}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-serif text-xl font-semibold text-[#FAF4E8]">
                            For {cap.recipientName}
                          </span>
                          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-medium text-white/70">
                            {cap.occasion}
                          </span>
                          {cap.hasPasscode && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#D4AF37]/15 px-2 py-0.5 text-[10px] font-medium text-[#F5E0A3]">
                              <Lock className="h-2.5 w-2.5" />
                              <span>Locked</span>
                            </span>
                          )}
                          {cap.scratchedAt ? (
                            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                              ✦ Foil Revealed
                            </span>
                          ) : cap.firstOpenedAt ? (
                            <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200">
                              Unwrapped ({cap.viewCount}×)
                            </span>
                          ) : (
                            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-medium text-white/60">
                              Sealed
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-white/55">
                          {cap.headline} · {t.name}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setQrCapsule(cap)}
                        title="Printable QR Keepsake Card"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/70 hover:border-[#D4AF37]/50 hover:text-[#F5E0A3]"
                      >
                        <QrCode className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(cap.slug, cap.id)}
                        title="Copy private share link"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/70 hover:border-[#D4AF37]/50 hover:text-[#F5E0A3]"
                      >
                        {copiedId === cap.id ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <Link
                        href={`/c/${cap.slug}`}
                        title="Open live capsule"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/70 hover:border-[#D4AF37]/50 hover:text-[#F5E0A3]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                      {!cap.isDemo && (
                        <button
                          type="button"
                          onClick={() => handleDelete(cap.id)}
                          title="Delete capsule"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/45 hover:border-rose-500/40 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Reactions Feed */}
                  {cap.reactions && cap.reactions.length > 0 && (
                    <div className="mt-4 space-y-2 border-t border-white/10 pt-4">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E5C890]">
                        Recipient Reactions ({cap.reactions.length})
                      </p>
                      {cap.reactions.slice(0, 3).map((r) => (
                        <div
                          key={r.id}
                          className="flex items-start gap-2.5 rounded-xl bg-white/[0.03] px-3 py-2 text-xs"
                        >
                          <span className="text-base">{r.emoji}</span>
                          <div>
                            <span className="font-semibold text-white">
                              {r.senderName}:{" "}
                            </span>
                            <span className="text-white/70">{r.note}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Event RSVPs */}
                  {cap.rsvps && cap.rsvps.length > 0 && (
                    <div className="mt-4 space-y-2 border-t border-white/10 pt-4">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-300">
                        Event RSVPs ({cap.rsvps.length})
                      </p>
                      {cap.rsvps.map((r) => (
                        <div
                          key={r.id}
                          className="flex items-center justify-between rounded-xl bg-white/[0.03] px-3 py-2 text-xs"
                        >
                          <div>
                            <span className="font-semibold text-white">
                              {r.guestName}
                            </span>{" "}
                            <span className="text-white/50">
                              ({r.guests} {r.guests === 1 ? "guest" : "guests"})
                            </span>
                            {r.note && (
                              <p className="text-[11px] text-white/50">
                                {r.note}
                              </p>
                            )}
                          </div>
                          <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                            {r.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* PRINTABLE QR KEEPSAKE MODAL */}
      {qrCapsule && (
        <ShareKeepsakeCard
          capsule={qrCapsule}
          brandName={brandName}
          onClose={() => setQrCapsule(null)}
        />
      )}
    </div>
  );
}
