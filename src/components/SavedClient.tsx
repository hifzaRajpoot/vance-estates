"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { Property } from "@/types/estate";
import { useEstate } from "@/components/EstateProvider";
import { PropertyCard } from "@/components/PropertyCard";
import { RevealText } from "@/components/MotionPrimitives";
import { formatArea, formatPrice } from "@/lib/currency";

export function SavedClient({ allProperties }: { allProperties: Property[] }) {
  const { savedSlugs, currency, openConsultation } = useEstate();

  const savedProperties = useMemo(
    () => allProperties.filter((p) => savedSlugs.includes(p.slug)),
    [allProperties, savedSlugs]
  );

  return (
    <div className="min-h-screen bg-[#F1F5F9] pt-28">
      <section className="bg-white border-b border-slate-200/80 pb-12 pt-4">
        <div className="mx-auto max-w-7xl px-6 sm:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-2">
            <RevealText immediate>
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#0EA5E9]/10 text-[#0284C7] text-xs font-semibold">
                Private Shortlist
              </span>
            </RevealText>
            <RevealText immediate delay={0.06}>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#0F172A] tracking-tight">
                Saved residences ({savedProperties.length})
              </h1>
            </RevealText>
          </div>
          {savedProperties.length > 0 && (
            <button
              type="button"
              onClick={() =>
                openConsultation({
                  inquiryType: "Private Viewing",
                  propertyTitle: `Shortlist of ${savedProperties.length} Residences`,
                })
              }
              className="px-6 py-3 rounded-full bg-[#0284C7] text-white text-sm font-semibold hover:bg-[#0EA5E9] transition-colors cursor-pointer shadow-sm"
            >
              Inquire on Shortlist
            </button>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 sm:px-8 py-14">
        {savedProperties.length === 0 ? (
          <div className="text-center py-20 bg-white border border-slate-200 rounded-3xl space-y-4">
            <Heart className="w-10 h-10 text-[#0284C7] mx-auto" />
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
              Your shortlist is empty
            </h2>
            <p className="text-sm text-[#475569] max-w-md mx-auto">
              Tap the heart icon on any residence to save it here and compare key metrics side-by-side.
            </p>
            <Link
              href="/residences"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#0284C7] text-white text-sm font-semibold hover:bg-[#0EA5E9] transition-colors"
            >
              Explore Residences <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedProperties.map((p) => (
                <PropertyCard key={p.slug} property={p} />
              ))}
            </div>

            {savedProperties.length >= 2 && (
              <div className="bg-white border border-slate-200 rounded-3xl overflow-x-auto shadow-xs">
                <table className="w-full text-left text-sm min-w-[640px]">
                  <thead className="bg-[#F1F5F9] text-[#475569] text-xs font-semibold">
                    <tr>
                      <th className="px-6 py-4">Residence</th>
                      <th className="px-6 py-4">Location</th>
                      <th className="px-6 py-4">Price ({currency})</th>
                      <th className="px-6 py-4">Beds / Baths</th>
                      <th className="px-6 py-4">Interior</th>
                      <th className="px-6 py-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {savedProperties.map((p) => (
                      <tr key={p.slug} className="hover:bg-[#F1F5F9]/50">
                        <td className="px-6 py-4 font-display font-bold text-[#0F172A]">
                          <Link href={`/properties/${p.slug}`} className="hover:text-[#0284C7]">
                            {p.title}
                          </Link>
                        </td>
                        <td className="px-6 py-4 text-[#475569]">
                          {p.city}, {p.country}
                        </td>
                        <td className="px-6 py-4 font-semibold text-[#0F172A]">
                          {formatPrice(p.priceUsd, currency, {
                            priceOnRequest: p.priceOnRequest,
                          })}
                        </td>
                        <td className="px-6 py-4 text-[#475569]">
                          {p.bedrooms} / {p.bathrooms}
                        </td>
                        <td className="px-6 py-4 text-[#475569]">
                          {formatArea(p.interiorSqft, currency)}
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#0EA5E9]/10 text-[#0284C7] text-xs font-semibold">
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
