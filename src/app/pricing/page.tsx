import { getBrandSettings } from "@/lib/brand";
import { Navbar } from "@/components/Navbar";
import { PricingClient } from "@/components/PricingClient";

export const dynamic = "force-dynamic";

export default async function PricingPage() {
  const brand = await getBrandSettings();
  return (
    <div className="min-h-screen bg-[#0B0A0E]">
      <Navbar brand={brand} />
      <PricingClient brand={brand} />
    </div>
  );
}
