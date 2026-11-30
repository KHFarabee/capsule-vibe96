import { getBrandSettings } from "@/lib/brand";
import { Navbar } from "@/components/Navbar";
import { CapsuleComposer } from "@/components/CapsuleComposer";

export const dynamic = "force-dynamic";

export default async function CreatePage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string }>;
}) {
  const [brand, query] = await Promise.all([
    getBrandSettings(),
    searchParams,
  ]);

  return (
    <div className="min-h-screen bg-[#0B0A0E]">
      <Navbar brand={brand} />
      <CapsuleComposer brand={brand} initialPreset={query.template} />
    </div>
  );
}
