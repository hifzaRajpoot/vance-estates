import type { Metadata } from "next";
import { Suspense } from "react";
import { getAllProperties } from "@/lib/repository";
import { PropertiesClient } from "@/components/PropertiesClient";

export const metadata: Metadata = {
  title: "Portfolio",
  description:
    "Explore the complete Vance Estates architectural luxury real estate portfolio across the US, UK, and Europe.",
};

export const dynamic = "force-dynamic";

export default async function PropertiesPage() {
  const properties = await getAllProperties();

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F1F5F9] pt-36 text-center text-[#0284C7] font-display font-bold text-xl">
          Loading Portfolio...
        </div>
      }
    >
      <PropertiesClient initialProperties={properties} />
    </Suspense>
  );
}
