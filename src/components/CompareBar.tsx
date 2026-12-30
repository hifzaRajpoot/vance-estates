"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Columns3, Trash2, X } from "lucide-react";
import { Property } from "@/types/estate";
import { useEstate } from "@/components/EstateProvider";
import {
  convertFromUsd,
  formatArea,
  formatCurrencyAmount,
  formatPrice,
} from "@/lib/currency";
import { MODERN_SPRING, PriceDisplay } from "@/components/MotionPrimitives";
import { lockBodyScroll } from "@/lib/scrollLock";

export function CompareBar({ properties }: { properties: Property[] }) {
  const {
    compareSlugs,
    toggleCompare,
    clearCompare,
    reconcileValidSlugs,
    compareNotice,
    compareModalOpen,
    setCompareModalOpen,
    currency,
    openConsultation,
  } = useEstate();

  // Prune stale slugs from localStorage if any listing was removed/renamed.
  useEffect(() => {
    if (properties.length > 0) {
      reconcileValidSlugs(properties.map((p) => p.slug));
    }
  }, [properties, reconcileValidSlugs]);

  useEffect(() => {
    if (!compareModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCompareModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    const unlock = lockBodyScroll();
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      unlock();
    };
  }, [compareModalOpen, setCompareModalOpen]);

  const selected = compareSlugs
    .map((slug) => properties.find((p) => p.slug === slug))
    .filter((p): p is Property => Boolean(p));

  const formatPerUnit = (p: Property) => {
    if (p.priceOnRequest) return "Upon Request";
    const converted = convertFromUsd(p.priceUsd, currency);
    if (currency === "EUR") {
      const sqm = Math.max(1, Math.round(p.interiorSqft * 0.092903));
      return `${formatCurrencyAmount(Math.round(converted / sqm), currency)} / m²`;
    }
    return `${formatCurrencyAmount(
      Math.round(converted / Math.max(1, p.interiorSqft)),
      currency
    )} / sq ft`;
  };

  return (
    <>
      <AnimatePresence>
        {compareNotice && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={MODERN_SPRING}
            role="status"
            className="fixed bottom-28 left-1/2 -translate-x-1/2 z-[125] px-5 py-2.5 rounded-full bg-[#0F172A] text-white text-xs font-medium shadow-xl"
          >
            {compareNotice}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selected.length > 0 && !compareModalOpen && (
          <motion.div
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 80 }}
            transition={MODERN_SPRING}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[90] w-[calc(100%-1.5rem)] max-w-4xl bg-white/92 backdrop-blur-xl border border-slate-200 rounded-full shadow-[0_20px_50px_-15px_rgba(15,23,42,0.22)] px-4 sm:px-5 py-2.5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar">
                <div className="shrink-0 pr-2.5 border-r border-slate-200">
                  <p className="text-[11px] font-semibold text-[#0284C7] flex items-center gap-1.5">
                    <Columns3 className="w-3.5 h-3.5" /> Compare
                  </p>
                  <p className="text-[11px] text-[#475569]">
                    {selected.length} / 3 estates
                  </p>
                </div>

                {selected.map((item) => (
                  <div
                    key={item.slug}
                    className="flex items-center gap-2 bg-[#F1F5F9] border border-slate-200/80 pl-1 pr-2 py-1 rounded-full shrink-0"
                  >
                    <img
                      src={item.heroImage}
                      alt={item.title}
                      loading="lazy"
                      className="w-8 h-8 object-cover rounded-full"
                    />
                    <div className="max-w-[115px]">
                      <p className="text-[11px] font-semibold text-[#0F172A] truncate">
                        {item.title}
                      </p>
                      <p className="text-[10px] text-[#0284C7] font-medium truncate">
                        {formatPrice(item.priceUsd, currency, {
                          compact: true,
                          priceOnRequest: item.priceOnRequest,
                        })}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCompare(item.slug)}
                      className="text-slate-400 hover:text-[#0F172A] cursor-pointer"
                      aria-label={`Remove ${item.title}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                {Array.from({ length: Math.max(0, 3 - selected.length) }).map((_, i) => (
                  <div
                    key={`slot-${i}`}
                    className="hidden md:flex items-center justify-center px-4 h-9 border border-dashed border-slate-300 rounded-full text-[11px] text-slate-400 shrink-0"
                  >
                    + Add estate
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-end gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={clearCompare}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear
                </button>
                <button
                  type="button"
                  onClick={() => setCompareModalOpen(true)}
                  className="px-5 py-2 rounded-full bg-[#0284C7] text-white text-xs font-semibold hover:bg-[#0EA5E9] transition-colors cursor-pointer shadow-sm"
                >
                  Compare ({selected.length})
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {compareModalOpen && (
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="compare-modal-heading"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCompareModalOpen(false)}
              className="absolute inset-0 bg-slate-900/45 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={MODERN_SPRING}
              className="relative z-10 w-full max-w-6xl max-h-[92vh] overflow-y-auto bg-white text-[#0F172A] border border-slate-200 shadow-[0_32px_90px_-20px_rgba(15,23,42,0.3)] rounded-3xl"
            >
              <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-6 sm:px-8 py-5 border-b border-slate-200 flex items-center justify-between gap-4">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#0EA5E9]/10 text-[#0284C7] text-[11px] font-semibold mb-1">
                    Side-by-Side Analysis
                  </span>
                  <h2
                    id="compare-modal-heading"
                    className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]"
                  >
                    Compare Residences ({selected.length})
                  </h2>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setCompareModalOpen(false);
                      openConsultation({
                        inquiryType: "Acquisition Advisory",
                        propertyTitle: `Comparison Dossier: ${selected
                          .map((p) => p.title)
                          .join(", ")}`,
                      });
                    }}
                    className="hidden sm:inline-flex px-5 py-2 rounded-full bg-[#0284C7] text-white text-xs font-semibold hover:bg-[#0EA5E9] cursor-pointer"
                  >
                    Request Briefing
                  </button>
                  <button
                    type="button"
                    onClick={() => setCompareModalOpen(false)}
                    className="w-9 h-9 rounded-full bg-[#F1F5F9] border border-slate-200 flex items-center justify-center text-[#0F172A] hover:border-[#0284C7] cursor-pointer"
                    aria-label="Close comparison"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-6 sm:p-8 overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse">
                  <thead>
                    <tr>
                      <th className="w-44 text-left align-bottom pb-6 text-xs font-semibold text-[#475569]">
                        Specification
                      </th>
                      {selected.map((p) => (
                        <th key={p.slug} className="align-top pb-6 px-3 text-left font-normal">
                          <div className="space-y-3">
                            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-slate-200">
                              <img
                                src={p.heroImage}
                                alt={p.title}
                                loading="lazy"
                                className="w-full h-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => toggleCompare(p.slug)}
                                className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/90 border border-slate-200 flex items-center justify-center text-[#0F172A] hover:text-[#0284C7] cursor-pointer"
                                aria-label={`Remove ${p.title}`}
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <div>
                              <p className="text-[11px] font-semibold text-[#0284C7]">
                                {p.region} · {p.propertyType}
                              </p>
                              <Link
                                href={`/properties/${p.slug}`}
                                onClick={() => setCompareModalOpen(false)}
                                className="font-display text-lg font-bold text-[#0F172A] hover:text-[#0284C7] transition-colors inline-flex items-center gap-1"
                              >
                                {p.title}
                                <ArrowUpRight className="w-4 h-4 text-[#0284C7]" />
                              </Link>
                            </div>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    <tr>
                      <td className="py-4 text-xs font-medium text-[#475569]">
                        Offering Price ({currency})
                      </td>
                      {selected.map((p) => (
                        <td key={p.slug} className="py-4 px-3 font-display text-xl font-bold text-[#0F172A]">
                          <PriceDisplay
                            amountUsd={p.priceUsd}
                            currency={currency}
                            priceOnRequest={p.priceOnRequest}
                          />
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-4 text-xs font-medium text-[#475569]">
                        Value / Area
                      </td>
                      {selected.map((p) => (
                        <td key={p.slug} className="py-4 px-3 text-[#0F172A]">
                          {formatPerUnit(p)}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-4 text-xs font-medium text-[#475569]">
                        Location
                      </td>
                      {selected.map((p) => (
                        <td key={p.slug} className="py-4 px-3 text-[#475569]">
                          {p.neighborhood}, {p.city} ({p.country})
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-4 text-xs font-medium text-[#475569]">
                        Interior Size
                      </td>
                      {selected.map((p) => (
                        <td key={p.slug} className="py-4 px-3 text-[#0F172A] font-medium">
                          {formatArea(p.interiorSqft, currency)}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-4 text-xs font-medium text-[#475569]">
                        Bedrooms / Baths
                      </td>
                      {selected.map((p) => (
                        <td key={p.slug} className="py-4 px-3 text-[#0F172A]">
                          {p.bedrooms} Beds · {p.bathrooms} Baths
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-4 text-xs font-medium text-[#475569]">
                        Private Grounds
                      </td>
                      {selected.map((p) => (
                        <td key={p.slug} className="py-4 px-3 text-[#475569]">
                          {p.lotAcres ? `${p.lotAcres} acres` : "Sky Terrace"}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-4 text-xs font-medium text-[#475569]">
                        Est. Yield (p.a.)
                      </td>
                      {selected.map((p) => (
                        <td key={p.slug} className="py-4 px-3 text-[#0284C7] font-semibold">
                          {p.yieldEstimate ? `${p.yieldEstimate}%` : "—"}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-4 text-xs font-medium text-[#475569]">
                        Status / Built
                      </td>
                      {selected.map((p) => (
                        <td key={p.slug} className="py-4 px-3">
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#0EA5E9]/10 text-[#0284C7] text-[11px] font-semibold">
                            {p.status}
                          </span>
                          <span className="ml-2 text-xs text-[#475569]">
                            {p.yearBuilt}
                          </span>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
