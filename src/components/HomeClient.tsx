"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Compass,
  KeyRound,
  Landmark,
  MapPin,
  Search,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { Advisor, JournalArticle, Property } from "@/types/estate";
import { PropertyCard } from "@/components/PropertyCard";
import {
  AnimatedCounter,
  MODERN_SPRING,
  MotionSection,
  PriceDisplay,
  Reveal,
  RevealText,
  StaggerGrid,
  StaggerItem,
} from "@/components/MotionPrimitives";
import { useEstate } from "@/components/EstateProvider";
import { formatArea, formatShortVolume } from "@/lib/currency";

interface HomeClientProps {
  properties: Property[];
  advisors: Advisor[];
  articles: JournalArticle[];
}

const MARKET_TABS = [
  { id: "US", label: "United States" },
  { id: "UK", label: "United Kingdom" },
  { id: "Europe", label: "Europe" },
  { id: "Off-Market", label: "Off-Market" },
] as const;

type MarketTabId = (typeof MARKET_TABS)[number]["id"];

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Define Brief",
    copy: "Align on architecture, lifestyle, privacy criteria, and target currency across USD, GBP, or EUR.",
    icon: Compass,
  },
  {
    step: "02",
    title: "Private Access",
    copy: "Unlock vetted off-market penthouses, villas, and estates before they reach public portals.",
    icon: KeyRound,
  },
  {
    step: "03",
    title: "Diligence & Finance",
    copy: "Coordinate architectural inspections, legal review, and private-bank mortgage modeling.",
    icon: Landmark,
  },
  {
    step: "04",
    title: "Seamless Closing",
    copy: "Execute discreetly across borders with ongoing portfolio stewardship after handover.",
    icon: ShieldCheck,
  },
];

export function HomeClient({ properties, advisors, articles }: HomeClientProps) {
  const router = useRouter();
  const { currency, openConsultation } = useEstate();

  const [mode, setMode] = useState<"All" | "Off-Market">("All");
  const [cityQuery, setCityQuery] = useState("");
  const [priceRange, setPriceRange] = useState("all");
  const [marketTab, setMarketTab] = useState<MarketTabId>("Europe");

  const bentoHero1 =
    properties.find((p) => p.slug === "villa-aurelia-cap-ferrat") ?? properties[0];
  const bentoHero2 =
    properties.find((p) => p.slug === "the-belvedere-penthouse") ?? properties[1];
  const bentoHero3 =
    properties.find((p) => p.slug === "red-mountain-glass-chalet") ?? properties[2];

  const tabProperties = useMemo(() => {
    if (marketTab === "Off-Market") {
      return properties.filter((p) => p.status === "Off-Market");
    }
    return properties.filter((p) => p.region === marketTab);
  }, [properties, marketTab]);

  // Sum only publicly priced listings so confidential estates are never leaked.
  const listedVolumeUsd = useMemo(
    () =>
      properties.reduce(
        (sum, p) => (p.priceOnRequest ? sum : sum + p.priceUsd),
        0
      ),
    [properties]
  );

  const partnerCareerVolumeUsd = useMemo(
    () => advisors.reduce((sum, a) => sum + a.salesVolumeUsd, 0),
    [advisors]
  );

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (cityQuery.trim()) params.set("search", cityQuery.trim());
    if (priceRange === "under-30") params.set("maxPrice", "30000000");
    if (priceRange === "30-45") {
      params.set("minPrice", "30000000");
      params.set("maxPrice", "45000000");
    }
    if (priceRange === "over-45") params.set("minPrice", "45000000");
    if (mode === "Off-Market") params.set("status", "Off-Market");
    const qs = params.toString();
    router.push(qs ? `/residences?${qs}` : "/residences");
  };

  return (
    <div className="bg-white">
      {/* ================= SPLIT BENTO HERO ================= */}
      <section className="relative pt-28 pb-16 sm:pt-32 sm:pb-24 bg-white arch-ice-glow overflow-hidden">
        <div className="absolute inset-0 arch-grid-subtle opacity-60 pointer-events-none" />

        <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-7">
            <RevealText immediate>
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0EA5E9]/10 border border-[#0284C7]/20 text-[#0284C7] text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-[#0EA5E9]" />
                Global Private Brokerage
              </span>
            </RevealText>

            <RevealText immediate delay={0.08}>
              <h1 className="font-display text-4xl sm:text-6xl font-extrabold text-[#0F172A] leading-[1.04] tracking-[-0.035em]">
                Architectural homes for modern global living.
              </h1>
            </RevealText>

            <RevealText immediate delay={0.16}>
              <p className="text-base sm:text-lg text-[#475569] max-w-xl leading-relaxed">
                Discover curated penthouses, coastal villas, and off-market family estates across New York, London, and Continental Europe—powered by transparent multi-currency analytics.
              </p>
            </RevealText>

            {/* Clean Inline Search Pill */}
            <motion.form
              onSubmit={handleHeroSearch}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...MODERN_SPRING, delay: 0.24 }}
              className="bg-white border border-slate-200/90 rounded-3xl p-2 shadow-[0_20px_50px_-22px_rgba(15,23,42,0.18)] space-y-2 sm:space-y-0"
            >
              {/* Portfolio Scope segmented top row inside pill */}
              <div className="flex items-center gap-1 px-2 pt-1 pb-2 border-b border-slate-100">
                {(["All", "Off-Market"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setMode(option)}
                    className={`relative px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      mode === option ? "text-white" : "text-[#475569] hover:text-[#0F172A]"
                    }`}
                  >
                    {mode === option && (
                      <motion.span
                        layoutId="hero-mode-pill"
                        transition={MODERN_SPRING}
                        className="absolute inset-0 rounded-full bg-[#0F172A]"
                      />
                    )}
                    <span className="relative z-10">
                      {option === "All" ? "For Sale" : "Off-Market"}
                    </span>
                  </button>
                ))}
                <span className="ml-auto text-[11px] font-medium text-[#475569] pr-2 hidden sm:inline">
                  Indicative FX · <span className="text-[#0284C7] font-semibold">{currency}</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-1.5">
                <div className="sm:col-span-5 flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-[#F1F5F9]/80 focus-within:bg-[#F1F5F9] transition-colors">
                  <MapPin className="w-4 h-4 text-[#0284C7] shrink-0" />
                  <input
                    type="text"
                    value={cityQuery}
                    onChange={(e) => setCityQuery(e.target.value)}
                    placeholder="City or enclave..."
                    aria-label="Search by city or enclave"
                    className="w-full bg-transparent text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-4 px-3 py-2.5 rounded-2xl bg-[#F1F5F9]/80">
                  <select
                    value={priceRange}
                    onChange={(e) => setPriceRange(e.target.value)}
                    aria-label="Price Range"
                    className="w-full bg-transparent text-sm text-[#0F172A] focus:outline-none cursor-pointer"
                  >
                    <option value="all">Any Price</option>
                    <option value="under-30">
                      Under {formatShortVolume(30000000, currency)}
                    </option>
                    <option value="30-45">
                      {formatShortVolume(30000000, currency)} – {formatShortVolume(45000000, currency)}
                    </option>
                    <option value="over-45">
                      {formatShortVolume(45000000, currency)}+
                    </option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="sm:col-span-3 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#0284C7] text-white text-sm font-semibold hover:bg-[#0EA5E9] transition-colors cursor-pointer shadow-sm"
                >
                  <Search className="w-4 h-4" />
                  <span>Search</span>
                </button>
              </div>
            </motion.form>

            {/* Quick Trust Strip */}
            <Reveal delay={0.32} className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#475569]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#0284C7]" />
                64% historical off-market closings
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#0284C7]" />
                New York · London · Geneva
              </span>
              <Link
                href="/europe"
                className="inline-flex items-center gap-1 font-semibold text-[#0284C7] hover:text-[#0EA5E9] transition-colors"
              >
                Explore Europe <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </Reveal>
          </div>

          {/* Right Column: Asymmetric 3-Photo Bento Grid */}
          {bentoHero1 && bentoHero2 && bentoHero3 && (
            <div className="lg:col-span-6 relative">
              <div className="grid grid-cols-12 grid-rows-2 gap-3.5 h-[430px] sm:h-[520px]">
                {/* Primary Tall Photo */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ ...MODERN_SPRING, delay: 0.14 }}
                  className="col-span-7 row-span-2 relative rounded-3xl overflow-hidden shadow-[0_24px_60px_-20px_rgba(15,23,42,0.2)] group"
                >
                  <Link href={`/properties/${bentoHero1.slug}`} className="block w-full h-full">
                    <img
                      src={bentoHero1.heroImage}
                      alt={bentoHero1.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-slate-900/55 via-transparent to-transparent" />
                    <div className="absolute top-4 left-4 right-4 text-white">
                      <p className="text-[11px] font-medium text-sky-200">{bentoHero1.city}</p>
                      <p className="font-display text-lg font-bold leading-tight">
                        {bentoHero1.title}
                      </p>
                    </div>
                  </Link>
                </motion.div>

                {/* Top Right Photo */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...MODERN_SPRING, delay: 0.24 }}
                  className="col-span-5 row-span-1 relative rounded-3xl overflow-hidden shadow-[0_18px_40px_-18px_rgba(15,23,42,0.18)] group"
                >
                  <Link href={`/properties/${bentoHero2.slug}`} className="block w-full h-full">
                    <img
                      src={bentoHero2.heroImage}
                      alt={bentoHero2.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/85 backdrop-blur-md text-[11px] font-bold text-[#0F172A]">
                      {bentoHero2.city}
                    </span>
                  </Link>
                </motion.div>

                {/* Bottom Right Photo */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...MODERN_SPRING, delay: 0.32 }}
                  className="col-span-5 row-span-1 relative rounded-3xl overflow-hidden shadow-[0_18px_40px_-18px_rgba(15,23,42,0.18)] group"
                >
                  <Link href={`/properties/${bentoHero3.slug}`} className="block w-full h-full">
                    <img
                      src={bentoHero3.heroImage}
                      alt={bentoHero3.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/85 backdrop-blur-md text-[11px] font-bold text-[#0F172A]">
                      {bentoHero3.city}
                    </span>
                  </Link>
                </motion.div>
              </div>

              {/* Floating Glass Stat Card */}
              <motion.div
                initial={{ opacity: 0, y: 18, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ ...MODERN_SPRING, delay: 0.42 }}
                className="mt-4 sm:mt-0 sm:absolute sm:bottom-5 sm:left-5 bg-white/92 backdrop-blur-xl rounded-2xl px-5 py-3.5 shadow-lg border border-white/60 flex items-center gap-3.5 w-fit"
              >
                <div className="w-10 h-10 rounded-xl bg-[#0EA5E9]/12 text-[#0284C7] flex items-center justify-center shrink-0">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-display text-xl font-extrabold text-[#0F172A] leading-none">
                    {formatShortVolume(listedVolumeUsd, currency)}
                  </p>
                  <p className="text-xs font-medium text-[#475569] mt-0.5">
                    Listed Portfolio Value
                  </p>
                </div>
              </motion.div>
            </div>
          )}
        </div>
      </section>

      {/* ================= STATS STRIP WITH DIVIDERS ================= */}
      <section className="bg-[#F1F5F9] border-y border-slate-200/80">
        <div className="mx-auto max-w-7xl px-6 sm:px-8 py-12 grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 lg:divide-x divide-slate-200">
          <Reveal className="lg:px-8 first:lg:pl-0">
            <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
              {formatShortVolume(partnerCareerVolumeUsd, currency)}+
            </p>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#475569] mt-1.5">
              Partner Career Volume
            </p>
          </Reveal>
          <Reveal delay={0.05} className="lg:px-8">
            <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#0284C7] tracking-tight">
              <AnimatedCounter value={properties.length} />
            </p>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#475569] mt-1.5">
              Published Live Listings
            </p>
          </Reveal>
          <Reveal delay={0.1} className="lg:px-8">
            <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
              <AnimatedCounter value={64} suffix="%" />
            </p>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#475569] mt-1.5">
              Historical Off-Market Closings
            </p>
          </Reveal>
          <Reveal delay={0.15} className="lg:px-8">
            <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
              <AnimatedCounter value={3} />{" "}
              <span className="text-base font-sans font-semibold text-[#475569]">Hubs</span>
            </p>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#475569] mt-1.5">
              New York · London · Geneva
            </p>
          </Reveal>
        </div>
      </section>

      {/* ================= KEY MARKETS (PILL TABS + ANIMATEPRESENCE) ================= */}
      <MotionSection className="py-20 sm:py-28 bg-white">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-xl">
              <RevealText>
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
                  Key Markets
                </span>
              </RevealText>
              <RevealText delay={0.06}>
                <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-[#0F172A] leading-tight">
                  Browse by region
                </h2>
              </RevealText>
              <RevealText delay={0.12}>
                <p className="mt-3 text-sm sm:text-base text-[#475569]">
                  Switch tabs to explore residences live, or click <span className="font-semibold text-[#0F172A]">+ Compare</span> on up to 3 listings.
                </p>
              </RevealText>
            </div>

            {/* Interactive Pill Tabs */}
            <div
              className="flex items-center gap-1.5 bg-[#F1F5F9] p-1.5 rounded-full border border-slate-200/80 overflow-x-auto no-scrollbar"
              role="tablist"
              aria-label="Filter key markets"
            >
              {MARKET_TABS.map((tab) => {
                const active = marketTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setMarketTab(tab.id)}
                    className={`relative px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      active ? "text-white" : "text-[#475569] hover:text-[#0F172A]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="market-active-pill"
                        transition={MODERN_SPRING}
                        className="absolute inset-0 rounded-full bg-[#0284C7] shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={marketTab}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={MODERN_SPRING}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {tabProperties.map((property) => (
                <PropertyCard key={property.slug} property={property} />
              ))}
            </motion.div>
          </AnimatePresence>

          <Reveal className="mt-12 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/residences"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#0F172A] text-white text-sm font-semibold hover:bg-[#0284C7] transition-colors"
            >
              View All {properties.length} Residences
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/europe"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#F1F5F9] text-[#0F172A] border border-slate-200 text-sm font-semibold hover:border-[#0284C7] hover:text-[#0284C7] transition-colors"
            >
              Explore Europe Collection
            </Link>
          </Reveal>
        </div>
      </MotionSection>

      {/* ================= 4-STEP HORIZONTAL ADVISORY TIMELINE ================= */}
      <MotionSection className="py-20 sm:py-28 bg-[#F1F5F9] border-y border-slate-200/80">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-xl">
              <RevealText>
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
                  How It Works
                </span>
              </RevealText>
              <RevealText delay={0.06}>
                <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-[#0F172A]">
                  Advisory designed for clarity
                </h2>
              </RevealText>
            </div>
            <Link
              href="/advisory"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0284C7] hover:text-[#0F172A] transition-colors"
            >
              Full Advisory Process <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Crisp Sky Blue horizontal connector line */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-11 left-12 right-12 h-[2px] bg-gradient-to-r from-[#0284C7]/30 via-[#0EA5E9] to-[#0284C7]/30 z-0"
            />
            {PROCESS_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.step} delay={idx * 0.06} className="relative z-10">
                  <div className="h-full bg-white rounded-2xl p-6 border border-slate-200/80 card-lift space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-11 h-11 rounded-2xl bg-[#0EA5E9]/12 text-[#0284C7] flex items-center justify-center border border-[#0284C7]/15">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-display text-2xl font-extrabold text-slate-200">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#0F172A]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#475569] leading-relaxed">
                      {item.copy}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </MotionSection>

      {/* ================= FEATURED ARCHITECTURE SPLIT ================= */}
      {bentoHero2 && (
        <MotionSection className="py-20 sm:py-28 bg-white">
          <div className="mx-auto max-w-7xl px-6 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <Reveal className="lg:col-span-7 relative aspect-[16/10] rounded-3xl overflow-hidden shadow-[0_24px_60px_-20px_rgba(15,23,42,0.18)] group">
              <img
                src={bentoHero2.images[1] ?? bentoHero2.heroImage}
                alt={`${bentoHero2.title} interior salon`}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute bottom-5 left-5 bg-white/88 backdrop-blur-md border border-white/70 rounded-2xl px-5 py-3 shadow-md">
                <p className="text-[11px] font-semibold text-[#0284C7]">
                  Featured Penthouse
                </p>
                <p className="font-display text-xl font-bold text-[#0F172A]">
                  <PriceDisplay amountUsd={bentoHero2.priceUsd} currency={currency} />
                </p>
              </div>
            </Reveal>

            <div className="lg:col-span-5 space-y-6">
              <RevealText>
                <span className="inline-block px-3 py-1 rounded-full bg-[#0EA5E9]/10 text-[#0284C7] text-xs font-semibold">
                  Spotlight Listing
                </span>
              </RevealText>
              <RevealText delay={0.06}>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] leading-tight">
                  {bentoHero2.title}
                </h2>
              </RevealText>
              <RevealText delay={0.12}>
                <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                  {bentoHero2.description}
                </p>
              </RevealText>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                <div className="bg-[#F1F5F9] rounded-2xl p-4">
                  <p className="text-xs text-[#475569]">Interior Area</p>
                  <p className="font-display text-lg font-bold text-[#0F172A] mt-0.5">
                    {formatArea(bentoHero2.interiorSqft, currency)}
                  </p>
                </div>
                <div className="bg-[#F1F5F9] rounded-2xl p-4">
                  <p className="text-xs text-[#475569]">Est. Prime Yield</p>
                  <p className="font-display text-lg font-bold text-[#0284C7] mt-0.5">
                    {bentoHero2.yieldEstimate ?? 3.4}% p.a.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href={`/properties/${bentoHero2.slug}`}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0284C7] text-white text-sm font-semibold hover:bg-[#0EA5E9] transition-colors shadow-sm"
                >
                  Open Property Dossier <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </MotionSection>
      )}

      {/* ================= ADVISORS & JOURNAL ================= */}
      <MotionSection className="py-20 bg-[#F1F5F9] border-t border-slate-200/80">
        <div className="mx-auto max-w-7xl px-6 sm:px-8 space-y-20">
          {/* Advisors */}
          <div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
                  Global Team
                </span>
                <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#0F172A]">
                  Managing Partners
                </h2>
              </div>
              <Link
                href="/advisory"
                className="text-sm font-semibold text-[#0284C7] hover:text-[#0F172A] inline-flex items-center gap-1"
              >
                All advisors <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {advisors.map((advisor) => (
                <StaggerItem key={advisor.slug}>
                  <div className="h-full bg-white rounded-2xl p-6 border border-slate-200/80 card-lift flex flex-col justify-between gap-5">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        {advisor.avatarImage ? (
                          <img
                            src={advisor.avatarImage}
                            alt={advisor.name}
                            className="w-14 h-14 rounded-full object-cover object-top border-2 border-white shadow-sm ring-1 ring-slate-200"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-full bg-[#0EA5E9]/12 text-[#0284C7] font-display font-bold flex items-center justify-center">
                            {advisor.avatarInitials}
                          </div>
                        )}
                        <span className="text-xs font-medium text-[#475569] bg-[#F1F5F9] px-2.5 py-1 rounded-full">
                          {advisor.office}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#0F172A]">
                        {advisor.name}
                      </h3>
                      <p className="text-xs font-medium text-[#0284C7] mt-0.5">
                        {advisor.title}
                      </p>
                      <p className="text-xs text-[#475569] mt-3 leading-relaxed line-clamp-3">
                        {advisor.bio}
                      </p>
                    </div>
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0F172A]">
                        {formatShortVolume(advisor.salesVolumeUsd, currency)}+
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          openConsultation({
                            preferredOffice: advisor.office,
                            inquiryType: "Acquisition Advisory",
                          })
                        }
                        className="text-xs font-semibold text-[#0284C7] hover:text-[#0F172A] cursor-pointer"
                      >
                        Connect →
                      </button>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>

          {/* Journal */}
          <div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
                  Research &amp; Insights
                </span>
                <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#0F172A]">
                  The Vance Journal
                </h2>
              </div>
              <Link
                href="/journal"
                className="text-sm font-semibold text-[#0284C7] hover:text-[#0F172A] inline-flex items-center gap-1"
              >
                All briefings <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {articles.map((article) => (
                <StaggerItem key={article.slug}>
                  <Link
                    href={`/journal?article=${article.slug}`}
                    className="group block h-full bg-white rounded-2xl p-2.5 border border-slate-200/80 card-lift"
                  >
                    <div className="aspect-[16/10] rounded-xl overflow-hidden bg-[#F1F5F9]">
                      <img
                        src={article.image}
                        alt={article.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-3.5 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#0284C7]">
                          {article.category}
                        </span>
                        <span className="text-[#475569]">{article.readTime}</span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug">
                        {article.title}
                      </h3>
                      <p className="text-sm text-[#475569] line-clamp-2">
                        {article.excerpt}
                      </p>
                    </div>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </div>
      </MotionSection>

      {/* ================= CLEAN ICE-BLUE CTA BANNER ================= */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-6xl px-6 sm:px-8">
          <Reveal className="glass-ice rounded-3xl p-10 sm:p-16 text-center space-y-5 shadow-[0_24px_60px_-24px_rgba(2,132,199,0.22)]">
            <span className="inline-block px-3.5 py-1 rounded-full bg-white border border-[#0284C7]/20 text-xs font-semibold text-[#0284C7]">
              Private Appointments Worldwide
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#0F172A] max-w-2xl mx-auto leading-tight">
              Start a confidential property search today.
            </h2>
            <p className="text-sm sm:text-base text-[#475569] max-w-xl mx-auto">
              Connect directly with our senior partners in New York, London, or Geneva for off-market access and private viewings.
            </p>
            <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => openConsultation({ inquiryType: "Acquisition Advisory" })}
                className="px-7 py-3.5 rounded-full bg-[#0284C7] text-white text-sm font-semibold hover:bg-[#0EA5E9] transition-colors cursor-pointer shadow-sm"
              >
                Schedule Private Inquiry
              </button>
              <Link
                href="/contact"
                className="px-7 py-3.5 rounded-full bg-white border border-slate-200 text-[#0F172A] text-sm font-semibold hover:border-[#0284C7] hover:text-[#0284C7] transition-colors"
              >
                Office Directory
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
