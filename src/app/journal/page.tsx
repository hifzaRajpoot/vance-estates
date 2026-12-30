import type { Metadata } from "next";
import { Suspense } from "react";
import { getJournalArticles } from "@/lib/repository";
import { JournalClient } from "@/components/JournalClient";

export const metadata: Metadata = {
  title: "Market Journal",
  description:
    "Editorial dispatches, prime real estate intelligence, cross-border tax framing, and currency insights from Vance Estates.",
};

export const dynamic = "force-dynamic";

export default async function JournalPage() {
  const articles = await getJournalArticles();
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F1F5F9] pt-36 text-center text-[#0284C7] font-display font-bold text-xl">
          Loading Journal...
        </div>
      }
    >
      <JournalClient articles={articles} />
    </Suspense>
  );
}
