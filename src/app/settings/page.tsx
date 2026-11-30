import { getBrandSettings } from "@/lib/brand";
import { getCurrentUser } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { BrandSettingsClient } from "@/components/BrandSettingsClient";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const [brand, user] = await Promise.all([
    getBrandSettings(),
    getCurrentUser(),
  ]);

  return (
    <div className="min-h-screen bg-[#0B0A0E]">
      <Navbar brand={brand} />
      <BrandSettingsClient initialBrand={brand} isSignedIn={Boolean(user)} />
    </div>
  );
}
