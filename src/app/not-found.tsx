import Link from "next/link";
import { VanceLogo } from "@/components/VanceLogo";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F1F5F9] text-[#0F172A] flex flex-col items-center justify-center px-6 text-center space-y-6 pt-28">
      <VanceLogo className="h-11 w-auto" />
      <span className="px-3.5 py-1 rounded-full bg-[#0EA5E9]/10 text-[#0284C7] text-xs font-semibold tracking-wide">
        404 · Listing Unavailable
      </span>
      <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">
        Residence not found
      </h1>
      <p className="text-sm sm:text-base text-[#475569] max-w-md leading-relaxed">
        The residence dossier you requested may have been placed off-market or moved within our private portfolio.
      </p>
      <div className="pt-2 flex flex-wrap gap-3 justify-center">
        <Link
          href="/residences"
          className="px-7 py-3 rounded-full bg-[#0284C7] text-white text-sm font-semibold hover:bg-[#0EA5E9] transition-colors shadow-sm"
        >
          Browse Residences
        </Link>
        <Link
          href="/"
          className="px-7 py-3 rounded-full bg-white border border-slate-200 text-[#0F172A] text-sm font-semibold hover:border-[#0284C7] transition-colors"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
