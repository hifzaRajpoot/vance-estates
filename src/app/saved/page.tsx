import type { Metadata } from "next";
import { getAllProperties } from "@/lib/repository";
import { SavedClient } from "@/components/SavedClient";

export const metadata: Metadata = {
  title: "Saved Shortlist",
  description:
    "Review and compare your shortlisted architectural residences across the US, UK, and Europe.",
};

export const dynamic = "force-dynamic";

export default async function SavedPage() {
  const properties = await getAllProperties();
  return <SavedClient allProperties={properties} />;
}
