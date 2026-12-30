import type { Metadata } from "next";
import { getAllAdvisors } from "@/lib/repository";
import { AdvisoryClient } from "@/components/AdvisoryClient";

export const metadata: Metadata = {
  title: "Private Advisory",
  description:
    "Cross-border acquisition advisory, confidential mandates, and senior managing partners across New York, London, and Geneva.",
};

export const dynamic = "force-dynamic";

export default async function AdvisoryPage() {
  const advisors = await getAllAdvisors();
  return <AdvisoryClient advisors={advisors} />;
}
