import type { Metadata } from "next";
import Script from "next/script";
import {
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
  Caveat,
} from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Capsule by Vibe96 — Interactive Luxury Digital Gift & Reveal Studio",
  description:
    "Craft unforgettable digital gifts, wax-sealed letters, gold-foil scratch-off reveals, and interactive invitations in 60 seconds.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} ${caveat.variable}`}
    >
      <body className="min-h-screen bg-[#0B0A0E] text-[#F7EFE0] font-sans antialiased selection:bg-[#D4AF37]/30 selection:text-[#FFF8E7]">
        {children}
        <Script
          src="https://vibe96.com/js/v96-demo.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
