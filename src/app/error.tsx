"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw } from "lucide-react";
import { VanceLogo } from "@/components/VanceLogo";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Vance Estates] Route error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-[#0F172A] flex flex-col items-center justify-center px-6 text-center space-y-6 pt-28 pb-20">
      <VanceLogo className="h-11 w-auto" />
      <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
        <AlertCircle className="w-3.5 h-3.5" />
        Temporary Portfolio Issue
      </span>
      <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
        Something went wrong
      </h1>
      <p className="text-sm sm:text-base text-[#475569] max-w-md leading-relaxed">
        We encountered an unexpected error loading this view. Please retry or return to the main residence collection.
      </p>
      {error.digest && (
        <p className="text-xs font-mono text-[#475569]">
          Reference: {error.digest}
        </p>
      )}
      <div className="pt-2 flex flex-wrap gap-3 justify-center">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#0284C7] text-white text-sm font-semibold hover:bg-[#0EA5E9] transition-colors shadow-sm cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Try Again
        </button>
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
