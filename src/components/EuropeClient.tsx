"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Globe2 } from "lucide-react";
import { Property } from "@/types/estate";
import { PropertyCard } from "@/components/PropertyCard";
import {
  MODERN_SPRING,
  MotionSection,
  PriceDisplay,
  Reveal,
  RevealText,
} from "@/components/MotionPrimitives";
import { useEstate } from "@/components/EstateProvider";
import { formatArea } from "@/lib/currency";

const ENCLAVE_FILTERS = [
  "All",
  "Cap-Ferrat",
  "Lake Como",
  "Geneva",
  "Mayfair",
  "Cotswolds",
] as const;

type EnclaveFilter = (typeof ENCLAVE_FILTERS)[number];

export function EuropeClient({ properties }: { properties: Property[] }) {
  const { currency, openConsultation } = useEstate();
  const [enclave, setEnclave] = useState<EnclaveFilter>("All");

  const europeanPortfolio = useMemo(
    () => properties.filter((p) => p.region === "Europe" || p.region === "UK"),
    [properties]
  );

  const filtered = useMemo(() => {
    if (enclave === "All") return europeanPortfolio;
    const key = enclave.toLowerCase();
    return europeanPortfolio.filter(
      (p) =>
        p.city.toLowerCase().includes(key) ||
        p.neighborhood.toLowerCase().includes(key) ||
        p.addressDisplay.toLowerCase().includes(key)
    );
  }, [europeanPortfolio, enclave]);

  const flagshipCapFerrat =
    europeanPortfolio.find((p) => p.slug === "villa-aurelia-cap-ferrat") ??
    europeanPortfolio[0];
  const flagshipGeneva =
    europeanPortfolio.find((p) => p.slug === "chateau-bellevue-geneva") ??
    europeanPortfolio[1];

  return (
    <div className="bg-white pt-28">
      {/* Bright Split Europe Header */}
      <section className="relative pb-16 pt-4 bg-white arch-ice-glow border-b border-slate-200/80">
        <div className="mx-auto max-w-7xl px-6 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <RevealText immediate>
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0EA5E9]/10 text-[#0284C7] text-xs font-semibold">
                <Globe2 className="w-3.5 h-3.5" />
                Europe &amp; United Kingdom
              </span>
            </RevealText>

            <RevealText immediate delay={0.06}>
              <h1 className="font-display text-4xl sm:text-6xl font-extrabold text-[#0F172A] leading-[1.05] tracking-tight">
                Coastal villas, lakefront estates &amp; Mayfair residences.
              </h1>
            </RevealText>

            <RevealText immediate delay={0.12}>
              <p className="text-base text-[#475569] max-w-xl leading-relaxed">
                Curated architectural holdings across Cap-Ferrat, Lake Como, Geneva, Mayfair, Kensington, and the Cotswolds—advised directly by our London and Geneva partners.
              </p>
            </RevealText>

            <Reveal delay={0.18} className="pt-1 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  openConsultation({
                    preferredOffice: "Geneva",
                    inquiryType: "Off-Market Access",
                  })
                }
                className="px-6 py-3 rounded-full bg-[#0284C7] text-white text-sm font-semibold hover:bg-[#0EA5E9] transition-colors cursor-pointer shadow-sm"
              >
                Request European Vault
              </button>
              <Link
                href="/residences"
                className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-[#F1F5F9] text-[#0F172A] text-sm font-semibold hover:text-[#0284C7] transition-colors"
              >
                All Global Listings <ArrowRight className="w-4 h-4" />
              </Link>
            </Reveal>
          </div>

          <Reveal delay={0.15} className="lg:col-span-5">
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-[0_24px_60px_-20px_rgba(15,23,42,0.18)] hover:-translate-y-1 transition-all duration-300">
              <img
                src="/images/estate-modern-dusk.jpg"
                alt="Contemporary white coastal estate in Europe"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-white/88 backdrop-blur-md rounded-2xl p-4 flex items-center justify-between shadow-sm">
                <div>
                  <p className="text-[11px] font-semibold text-[#0284C7]">Active Collection</p>
                  <p className="font-display text-lg font-bold text-[#0F172A]">
                    {europeanPortfolio.length} European &amp; UK Estates
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#0F172A] text-white text-[11px] font-semibold">
                  {currency}
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Enclave Filter Pills & Grid */}
      <MotionSection className="py-16 sm:py-24 bg-[#F1F5F9]">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
                Enclaves
              </span>
              <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#0F172A]">
                Filter by destination
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 bg-white p-1.5 rounded-full border border-slate-200/80">
              {ENCLAVE_FILTERS.map((item) => {
                const active = enclave === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setEnclave(item)}
                    className={`relative px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      active ? "text-white" : "text-[#475569] hover:text-[#0F172A]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="europe-enclave-pill"
                        transition={MODERN_SPRING}
                        className="absolute inset-0 rounded-full bg-[#0284C7]"
                      />
                    )}
                    <span className="relative z-10">
                      {item === "All" ? "All Europe & UK" : item}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={enclave}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={MODERN_SPRING}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filtered.map((property) => (
                <PropertyCard key={property.slug} property={property} />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </MotionSection>

      {/* Editorial Alternating Spotlights */}
      {flagshipCapFerrat && flagshipGeneva && (
        <section className="py-20 sm:py-24 bg-white">
          <div className="mx-auto max-w-7xl px-6 sm:px-8 space-y-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-slate-50/70 border border-slate-200/70 rounded-3xl p-4 sm:p-6 shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
              <Reveal className="lg:col-span-7 aspect-[16/10] rounded-2xl overflow-hidden">
                <img
                  src={flagshipCapFerrat.images[1] ?? flagshipCapFerrat.heroImage}
                  alt={`${flagshipCapFerrat.title} coastal terrace`}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </Reveal>
              <div className="lg:col-span-5 space-y-4 px-2">
                <span className="inline-block px-3 py-1 rounded-full bg-[#0EA5E9]/10 text-[#0284C7] text-xs font-semibold">
                  Côte d&apos;Azur Spotlight
                </span>
                <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A]">
                  {flagshipCapFerrat.title}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {flagshipCapFerrat.description}
                </p>
                <div className="flex gap-6 pt-3 border-t border-slate-100">
                  <div>
                    <p className="text-xs text-[#475569]">Price ({currency})</p>
                    <p className="font-display text-xl font-bold text-[#0F172A]">
                      <PriceDisplay amountUsd={flagshipCapFerrat.priceUsd} currency={currency} />
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#475569]">Interior</p>
                    <p className="font-display text-xl font-bold text-[#0284C7]">
                      {formatArea(flagshipCapFerrat.interiorSqft, currency)}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/properties/${flagshipCapFerrat.slug}`}
                  className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-[#0F172A] text-white text-xs font-semibold hover:bg-[#0284C7] transition-colors mt-2"
                >
                  Open Dossier <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-slate-50/70 border border-slate-200/70 rounded-3xl p-4 sm:p-6 shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
              <div className="lg:col-span-5 order-2 lg:order-1 space-y-4 px-2">
                <span className="inline-block px-3 py-1 rounded-full bg-[#0EA5E9]/10 text-[#0284C7] text-xs font-semibold">
                  Lake Geneva Spotlight
                </span>
                <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A]">
                  {flagshipGeneva.title}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {flagshipGeneva.description}
                </p>
                <div className="flex gap-6 pt-3 border-t border-slate-100">
                  <div>
                    <p className="text-xs text-[#475569]">Price ({currency})</p>
                    <p className="font-display text-xl font-bold text-[#0F172A]">
                      <PriceDisplay amountUsd={flagshipGeneva.priceUsd} currency={currency} />
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#475569]">Interior</p>
                    <p className="font-display text-xl font-bold text-[#0284C7]">
                      {formatArea(flagshipGeneva.interiorSqft, currency)}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/properties/${flagshipGeneva.slug}`}
                  className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-[#0284C7] text-white text-xs font-semibold hover:bg-[#0EA5E9] transition-colors mt-2"
                >
                  Open Dossier <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
              <Reveal className="lg:col-span-7 order-1 lg:order-2 aspect-[16/10] rounded-2xl overflow-hidden">
                <img
                  src={flagshipGeneva.images[1] ?? flagshipGeneva.heroImage}
                  alt={`${flagshipGeneva.title} architectural living pavilion`}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </Reveal>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
