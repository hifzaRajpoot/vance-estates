import type { Metadata } from "next";
import { getAllProperties } from "@/lib/repository";
import { EuropeClient } from "@/components/EuropeClient";

export const metadata: Metadata = {
  title: "European Collection",
  description:
    "Trophy villas, lakeside estates, and private residences across Cap-Ferrat, Lake Como, Geneva, Mayfair, and the Cotswolds.",
};

export const dynamic = "force-dynamic";

export default async function EuropePage() {
  const properties = await getAllProperties();
  return <EuropeClient properties={properties} />;
}
