import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  Gift,
  Mic,
  Music,
  Heart,
  Layers,
  ShieldCheck,
  Crown,
  QrCode,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getBrandSettings } from "@/lib/brand";
import { CAPSULE_THEMES, getTheme } from "@/lib/themes";
import { formatPrice } from "@/lib/types";
import { Navbar } from "@/components/Navbar";
import { HeroInteractiveEnvelope } from "@/components/HeroInteractiveEnvelope";
import { AmbientParticles } from "@/components/AmbientParticles";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [brand, demos] = await Promise.all([
    getBrandSettings(),
    prisma.capsule.findMany({
      where: { isDemo: true },
      orderBy: { createdAt: "asc" },
      take: 4,
    }),
  ]);

  return (
    <div className="min-h-screen bg-[#0B0A0E] text-[#F7EFE0]">
      <Navbar brand={brand} />

      {/* HERO SECTION WITH LIVING AMBIENT GOLD PARTICLES */}
      <section className="relative overflow-hidden border-b border-white/[0.07]">
        <AmbientParticles color="#E5C890" secondaryColor="#FFF6DC" count={30} />
        <div className="pointer-events-none absolute left-1/2 top-0 h-[560px] w-[820px] -translate-x-1/2 rounded-full bg-[#D4AF37]/[0.09] blur-[140px]" />

        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 sm:py-22 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E5C890]/30 bg-[#D4AF37]/10 px-3.5 py-1.5 text-xs font-medium text-[#F5E0A3]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Luxury Digital Gifting, Reveals &amp; Invitations</span>
            </div>

            <h1 className="mt-6 font-serif text-5xl font-semibold leading-[1.05] tracking-tight text-[#FAF4E8] sm:text-6xl lg:text-[68px]">
              Don&apos;t Send a Boring Link.{" "}
              <span className="gold-text italic">
                Send an Unwrapping Ritual.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/68 sm:text-lg">
              {brand.tagline} Turn any gift card, concert ticket, love letter,
              or VIP invite into a 60-second wax-sealed experience with
              scratch-off metallic foil, Polaroid stacks, printable QR cards,
              and ambient sound.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/create"
                className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold text-[#1A1205] shadow-xl shadow-[#D4AF37]/25 transition hover:brightness-110 active:scale-95"
                style={{
                  background:
                    "linear-gradient(135deg, #F5E0A3 0%, #D4AF37 55%, #B88829 100%)",
                }}
              >
                <Sparkles className="h-4 w-4" />
                <span>Craft a Capsule in 60s</span>
              </Link>
              <Link
                href="/c/paris-escape-demo"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-medium text-white transition hover:border-[#E5C890]/50 hover:bg-white/[0.08]"
              >
                <span>Unwrap Live Demo</span>
                <ArrowRight className="h-4 w-4 text-[#E5C890]" />
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/55">
              <span>✦ Zero App Download</span>
              <span>✦ Mobile Touch &amp; Haptics</span>
              <span>✦ Printable HD QR Cards</span>
              <span>✦ Passcode &amp; Time-Lock Encryption</span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <HeroInteractiveEnvelope />
          </div>
        </div>
      </section>

      {/* OCCASION RIBBON */}
      <div className="border-b border-white/[0.06] bg-[#100D16] py-3.5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-7 gap-y-2 px-4 text-[11px] font-medium uppercase tracking-[0.22em] text-[#E5C890]/75">
          <span>✦ Birthday Surprises</span>
          <span>✦ Weekend Trip Reveals</span>
          <span>✦ Wedding &amp; Gala RSVPs</span>
          <span>✦ VIP Client Gifting</span>
          <span>✦ Concert Tickets</span>
          <span>✦ Secret Love Letters</span>
        </div>
      </div>

      {/* LIVE CURATED SHOWCASE */}
      <section
        id="showcase"
        className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#E5C890]">
              Interactive Gallery
            </p>
            <h2 className="mt-2 font-serif text-4xl font-semibold text-[#FAF4E8]">
              Unwrap Live Demo Capsules
            </h2>
            <p className="mt-2 max-w-xl text-sm text-white/60">
              Click any sealed capsule below to break the wax seal, swipe the
              Polaroids, and scratch the brushed metallic foil yourself.
            </p>
          </div>
          <Link
            href="/create"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5E0A3] hover:underline"
          >
            <span>Start from a blank canvas</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {demos.map((demo) => {
            const t = getTheme(demo.theme);
            const templateKey =
              demo.revealType === "EVENT_RSVP"
                ? "wedding"
                : demo.occasion.includes("VIP")
                ? "vip"
                : demo.occasion.includes("Birthday")
                ? "birthday"
                : "travel";

            return (
              <div
                key={demo.id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#131019] transition duration-300 hover:-translate-y-1.5 hover:border-[#D4AF37]/45 hover:shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
              >
                <div
                  className="relative flex h-44 flex-col items-center justify-center p-5 text-center paper-grain"
                  style={{ background: t.stageBg }}
                >
                  <span
                    className="absolute right-3 top-3 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                    style={{
                      borderColor: t.envelopeBorder,
                      color: t.envelopeText,
                      background: t.isDark
                        ? "rgba(0,0,0,0.32)"
                        : "rgba(255,255,255,0.55)",
                    }}
                  >
                    {demo.occasion}
                  </span>

                  <div
                    className="wax-seal flex h-14 w-14 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-110"
                    style={{ background: t.waxBg }}
                  >
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-full border font-serif text-lg font-bold"
                      style={{
                        borderColor: t.waxRing,
                        color: t.waxText,
                      }}
                    >
                      {demo.waxMonogram}
                    </span>
                  </div>
                  <p
                    className="mt-3 font-serif text-lg font-semibold"
                    style={{ color: t.envelopeText }}
                  >
                    For {demo.recipientName}
                  </p>
                  <p
                    className="text-[11px] opacity-70"
                    style={{ color: t.envelopeText }}
                  >
                    {t.name}
                  </p>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-serif text-xl font-semibold text-[#FAF4E8]">
                    {demo.headline}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-white/55">
                    {demo.message}
                  </p>

                  <div className="mt-auto flex items-center gap-2 pt-5">
                    <Link
                      href={`/c/${demo.slug}`}
                      className="flex-1 rounded-xl bg-white/10 py-2.5 text-center text-xs font-semibold text-[#F5E0A3] transition hover:bg-[#D4AF37] hover:text-[#1A1205]"
                    >
                      Unwrap Live →
                    </Link>
                    <Link
                      href={`/create?template=${templateKey}`}
                      className="rounded-xl border border-white/10 px-3 py-2.5 text-xs text-white/65 transition hover:border-white/25 hover:text-white"
                      title="Use this style as a template"
                    >
                      Remix
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 5 HANDCRAFTED THEMES PALETTE STRIP */}
        <div className="mt-14 rounded-3xl border border-white/10 bg-[#131019] p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E5C890]">
                5 Signature Stationery Editions
              </p>
              <p className="mt-1 text-sm text-white/65">
                Every theme pairs bespoke color grading, wax embossing, ambient
                particles &amp; confetti palettes.
              </p>
            </div>
            <Link
              href="/create"
              className="text-xs font-semibold text-[#F5E0A3] hover:underline"
            >
              Try all 5 live in Composer →
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {Object.values(CAPSULE_THEMES).map((t) => (
              <Link
                key={t.id}
                href="/create"
                className="group rounded-2xl border border-white/10 p-3.5 transition hover:border-[#D4AF37]/45"
                style={{ background: t.stageBg }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex -space-x-1.5">
                    {t.swatch.map((hex, i) => (
                      <span
                        key={i}
                        className="h-4 w-4 rounded-full border border-white/30"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  {t.isLuxury && (
                    <Crown className="h-3.5 w-3.5" style={{ color: t.accent }} />
                  )}
                </div>
                <p
                  className="mt-3 font-serif text-base font-semibold"
                  style={{ color: t.envelopeText }}
                >
                  {t.name}
                </p>
                <p
                  className="mt-0.5 text-[10px] opacity-70"
                  style={{ color: t.envelopeText }}
                >
                  {t.tagline}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SIGNATURE CRAFT BENTO */}
      <section className="border-y border-white/[0.07] bg-[#0F0C14]/70 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#E5C890]">
              Engineered for Goosebumps &amp; Virality
            </p>
            <h2 className="mt-2 font-serif text-4xl font-semibold text-[#FAF4E8]">
              Every Detail Feels Hand-Crafted
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Gift,
                title: "HTML5 Metallic Scratch-Off Foil",
                desc: "Recipients physically scratch away champagne gold, rose gold, silver, or iridescent prism foil to unveil gift codes, tickets, or secrets.",
              },
              {
                icon: Music,
                title: "Tactile Audio & Ambient Soundscapes",
                desc: "Synthesized wax crack, cotton paper slide, and gentle Rhodes piano chords—100% Web Audio with zero loading lag and instant auditioning.",
              },
              {
                icon: Layers,
                title: "Swipeable Polaroid Memory Stacks",
                desc: "Attach up to 4 cherished photos with handwritten captions and date stamps that glide smoothly with a thumb swipe or tap.",
              },
              {
                icon: QrCode,
                title: "Printable HD QR Keepsake Cards",
                desc: "Export a 1080×1350 luxury card with a scannable QR code to slip inside bouquets, gift boxes, or post directly to Instagram Stories.",
              },
              {
                icon: Mic,
                title: "Voice Notes, Reactions & Live RSVPs",
                desc: "Record a 30-second voice memo in the browser, draft notes with AI, and receive instant thank-you reactions & guest RSVPs in your dashboard.",
              },
              {
                icon: ShieldCheck,
                title: "Server-Sealed Privacy & White-Label",
                desc: "Bcrypt passcode encryption, server-enforced timed countdown locks, dynamic social OG cards, and live studio white-labeling.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-3xl border border-white/10 bg-[#14111B] p-6 transition hover:border-[#D4AF37]/35"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#F5E0A3]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-serif text-2xl font-semibold text-[#FAF4E8]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/60">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SIMPLE VIRAL PRICING TEASER */}
      <section className="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2.2rem] border border-[#E5C890]/25 bg-gradient-to-b from-[#1A1426] to-[#110E18] p-8 shadow-2xl sm:p-12">
          <div className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-semibold text-[#F5E0A3]">
            <Heart className="h-3.5 w-3.5" />
            <span>Free to Start · Impulse-Friendly Luxury Upgrades</span>
          </div>
          <h2 className="mt-4 font-serif text-4xl font-semibold text-[#FAF4E8] sm:text-5xl">
            Make Someone&apos;s Whole Week in 60 Seconds
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-white/65">
            Start free with Classic themes, upgrade any special moment to Luxury
            Edition for{" "}
            <strong className="text-[#F5E0A3]">
              {formatPrice(brand.luxuryPriceCents)}
            </strong>
            , or unlock unlimited celebrations all year for{" "}
            <strong className="text-[#F5E0A3]">
              {formatPrice(brand.passPriceCents)}/yr
            </strong>
            .
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/create"
              className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold text-[#1A1205] shadow-lg shadow-[#D4AF37]/25 transition hover:brightness-110"
              style={{
                background:
                  "linear-gradient(135deg, #F5E0A3 0%, #D4AF37 55%, #B88829 100%)",
              }}
            >
              <Sparkles className="h-4 w-4" />
              <span>Create Your First Capsule Free</span>
            </Link>
            <Link
              href="/pricing"
              className="rounded-full border border-white/15 px-6 py-3.5 text-sm font-medium text-white/85 transition hover:border-white/30 hover:bg-white/5"
            >
              View All Plans
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/[0.08] py-10 text-center text-xs text-white/45">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <p className="font-serif text-base text-white/75">
            {brand.brandName}{" "}
            <span className="text-xs font-sans uppercase tracking-[0.2em] text-[#E5C890]/70">
              {brand.studioLabel}
            </span>
          </p>
          <div className="flex flex-wrap justify-center gap-6">
            <Link href="/create" className="hover:text-white">
              Composer
            </Link>
            <Link href="/dashboard" className="hover:text-white">
              Dashboard
            </Link>
            <Link href="/pricing" className="hover:text-white">
              Pricing
            </Link>
            <Link href="/settings" className="hover:text-white">
              White-Label Studio
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
