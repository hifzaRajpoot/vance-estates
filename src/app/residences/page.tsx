import type { Metadata } from "next";
import { Suspense } from "react";
import { getAllProperties } from "@/lib/repository";
import { PropertiesClient } from "@/components/PropertiesClient";

export const metadata: Metadata = {
  title: "Private Residences",
  description:
    "Browse curated architectural residences and off-market estates across the United States, United Kingdom, and Europe.",
};

export const dynamic = "force-dynamic";

export default async function ResidencesPage() {
  const properties = await getAllProperties();

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F1F5F9] pt-36 text-center text-[#0284C7] font-display font-bold text-xl">
          Loading Residences...
        </div>
      }
    >
      <PropertiesClient initialProperties={properties} />
    </Suspense>
  );
}
