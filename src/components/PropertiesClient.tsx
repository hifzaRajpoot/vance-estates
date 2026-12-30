"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Bath,
  BedDouble,
  Check,
  Grid3X3,
  Heart,
  List,
  Maximize2,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import Link from "next/link";
import { Property } from "@/types/estate";
import { PropertyCard } from "@/components/PropertyCard";
import {
  MODERN_SPRING,
  PriceDisplay,
  RevealText,
  StaggerGrid,
  StaggerItem,
} from "@/components/MotionPrimitives";
import { useEstate } from "@/components/EstateProvider";
import { formatArea, formatShortVolume } from "@/lib/currency";

interface PropertiesClientProps {
  initialProperties: Property[];
}

const REGIONS = ["All", "US", "UK", "Europe"];
const TYPES = ["All", "Penthouse", "Villa", "Estate", "Townhouse", "Chalet", "Manor"];
const STATUSES = ["All", "Available", "Exclusive", "Off-Market"];

export function PropertiesClient({ initialProperties }: PropertiesClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { currency, isSaved, toggleSaved, isCompared, toggleCompare } = useEstate();

  const region = searchParams.get("region") ?? "All";
  const type = searchParams.get("type") ?? "All";
  const status = searchParams.get("status") ?? "All";
  const search = searchParams.get("search") ?? "";
  const beds = searchParams.get("beds") ?? "0";
  const sort = searchParams.get("sort") ?? "featured";
  const minPrice = searchParams.get("minPrice") ?? "";
  const maxPrice = searchParams.get("maxPrice") ?? "";
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchDraft, setSearchDraft] = useState(search);
  const [prevUrlSearch, setPrevUrlSearch] = useState(search);

  // Sync draft when the URL search param changes externally (e.g., clicking Navbar "Residences").
  if (prevUrlSearch !== search) {
    setPrevUrlSearch(search);
    setSearchDraft(search);
  }

  const [properties, setProperties] = useState<Property[]>(initialProperties);

  const requestKey = useMemo(() => {
    const params = new URLSearchParams();
    if (region !== "All") params.set("region", region);
    if (type !== "All") params.set("type", type);
    if (status !== "All") params.set("status", status);
    if (search.trim()) params.set("search", search.trim());
    if (beds !== "0") params.set("beds", beds);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (sort !== "featured") params.set("sort", sort);
    return params.toString();
  }, [region, type, status, search, beds, minPrice, maxPrice, sort]);

  // Skip redundant mount fetch when SSR already returned unfiltered initialProperties.
  const [loadedKey, setLoadedKey] = useState<string>("");

  const updateParam = useCallback(
    (key: string, value: string, defaultValue: string) => {
      const next = new URLSearchParams(searchParams.toString());
      if (!value || value === defaultValue) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  // Debounce search text updates by 250ms to prevent jitter and API spam.
  useEffect(() => {
    if (searchDraft === search) return;
    const timer = window.setTimeout(() => {
      updateParam("search", searchDraft.trim(), "");
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchDraft, search, updateParam]);

  const setRegion = (val: string) => updateParam("region", val, "All");
  const setType = (val: string) => updateParam("type", val, "All");
  const setStatus = (val: string) => updateParam("status", val, "All");
  const setBeds = (val: string) => updateParam("beds", val, "0");
  const setSort = (val: string) => updateParam("sort", val, "featured");

  const priceBand =
    minPrice === "45000000"
      ? "over-45"
      : minPrice === "30000000" && maxPrice === "45000000"
      ? "30-45"
      : maxPrice === "30000000" && !minPrice
      ? "under-30"
      : "all";

  const setPriceBand = (band: string) => {
    const next = new URLSearchParams(searchParams.toString());
    next.delete("minPrice");
    next.delete("maxPrice");
    if (band === "under-30") next.set("maxPrice", "30000000");
    if (band === "30-45") {
      next.set("minPrice", "30000000");
      next.set("maxPrice", "45000000");
    }
    if (band === "over-45") next.set("minPrice", "45000000");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const loading = loadedKey !== requestKey;

  useEffect(() => {
    if (requestKey === loadedKey) return;
    const controller = new AbortController();
    fetch(`/api/properties${requestKey ? `?${requestKey}` : ""}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { properties?: Property[] } | null) => {
        if (data?.properties) {
          setProperties(data.properties);
        }
        setLoadedKey(requestKey);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setProperties(initialProperties);
          setLoadedKey(requestKey);
        }
      });

    return () => controller.abort();
  }, [requestKey, loadedKey, initialProperties]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (region !== "All") count++;
    if (type !== "All") count++;
    if (status !== "All") count++;
    if (beds !== "0") count++;
    if (search.trim()) count++;
    if (minPrice || maxPrice) count++;
    return count;
  }, [region, type, status, beds, search, minPrice, maxPrice]);

  const clearFilters = () => {
    setSearchDraft("");
    router.replace(pathname, { scroll: false });
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] pt-28">
      {/* Crisp Architectural Header */}
      <section className="bg-white border-b border-slate-200/80 pb-12 pt-4">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3">
              <RevealText immediate>
                <span className="inline-block px-3 py-1 rounded-full bg-[#0EA5E9]/10 text-[#0284C7] text-xs font-semibold">
                  Global Portfolio
                </span>
              </RevealText>
              <RevealText immediate delay={0.06}>
                <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#0F172A] tracking-tight">
                  Private Residences
                </h1>
              </RevealText>
              <RevealText immediate delay={0.12}>
                <p className="text-sm sm:text-base text-[#475569] max-w-2xl leading-relaxed">
                  Explore architectural homes across New York, Beverly Hills, Aspen, Mayfair, Kensington, the Cotswolds, Cap-Ferrat, Lake Como, and Geneva.
                </p>
              </RevealText>
            </div>

            <div className="shrink-0 glass-ice px-6 py-4 rounded-2xl text-left lg:text-right">
              <p className="font-display text-3xl font-extrabold text-[#0284C7]">
                {properties.length}
              </p>
              <p className="text-xs font-medium text-[#475569]">
                Matching Listings ({currency})
              </p>
            </div>
          </div>

          {/* Unified Rounded Frosted-Glass Control Bar */}
          <div className="mt-8 bg-white/90 backdrop-blur-md border border-slate-200 rounded-2xl p-4 shadow-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-center">
              <div className="sm:col-span-2 lg:col-span-3 relative">
                <Search className="w-4 h-4 text-[#0284C7] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchDraft}
                  onChange={(e) => setSearchDraft(e.target.value)}
                  placeholder="Search city or name..."
                  aria-label="Search residences"
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200/80 rounded-xl focus:bg-white focus:border-[#0284C7] focus:outline-none"
                />
              </div>

              <div className="lg:col-span-2">
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  aria-label="Region filter"
                  className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200/80 rounded-xl focus:bg-white focus:border-[#0284C7] focus:outline-none cursor-pointer"
                >
                  {REGIONS.map((r) => (
                    <option key={r} value={r}>
                      {r === "All"
                        ? "All Regions"
                        : r === "US"
                        ? "United States"
                        : r === "UK"
                        ? "United Kingdom"
                        : "Europe"}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  aria-label="Property type filter"
                  className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200/80 rounded-xl focus:bg-white focus:border-[#0284C7] focus:outline-none cursor-pointer"
                >
                  {TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t === "All" ? "All Types" : t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-1">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  aria-label="Availability filter"
                  className="w-full px-2.5 py-2.5 text-sm bg-slate-50 border border-slate-200/80 rounded-xl focus:bg-white focus:border-[#0284C7] focus:outline-none cursor-pointer"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s === "All" ? "Status" : s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-1">
                <select
                  value={beds}
                  onChange={(e) => setBeds(e.target.value)}
                  aria-label="Minimum bedrooms"
                  className="w-full px-2.5 py-2.5 text-sm bg-slate-50 border border-slate-200/80 rounded-xl focus:bg-white focus:border-[#0284C7] focus:outline-none cursor-pointer"
                >
                  <option value="0">Beds</option>
                  <option value="5">5+</option>
                  <option value="6">6+</option>
                  <option value="7">7+</option>
                  <option value="8">8+</option>
                </select>
              </div>

              <div className="lg:col-span-2">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Sort residences"
                  className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200/80 rounded-xl focus:bg-white focus:border-[#0284C7] focus:outline-none cursor-pointer"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-desc">Price: High–Low</option>
                  <option value="price-asc">Price: Low–High</option>
                  <option value="area-desc">Largest Area</option>
                  <option value="newest">Newest Built</option>
                </select>
              </div>

              <div className="lg:col-span-1 flex items-center justify-end gap-1.5">
                <div className="flex items-center bg-slate-50 border border-slate-200/80 rounded-xl p-1">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    aria-label="Grid view"
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      viewMode === "grid"
                        ? "bg-[#0F172A] text-white"
                        : "text-[#475569] hover:text-[#0F172A]"
                    }`}
                  >
                    <Grid3X3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    aria-label="List view"
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      viewMode === "list"
                        ? "bg-[#0F172A] text-white"
                        : "text-[#475569] hover:text-[#0F172A]"
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#0284C7]" />
                  {loading ? "Updating portfolio..." : `Showing ${properties.length} residences`}
                </span>
                <select
                  value={priceBand}
                  onChange={(e) => setPriceBand(e.target.value)}
                  aria-label="Price range filter"
                  className="px-2.5 py-1 text-xs font-medium bg-slate-50 border border-slate-200/80 rounded-full focus:border-[#0284C7] focus:outline-none cursor-pointer"
                >
                  <option value="all">Price: Any ({currency})</option>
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
              {activeFiltersCount > 0 && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-sky-50 text-[#0284C7] font-semibold hover:bg-sky-100 transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" /> Reset Filters ({activeFiltersCount})
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Results Grid / Split List */}
      <section className="mx-auto max-w-7xl px-6 sm:px-8 py-12 sm:py-16">
        {properties.length === 0 ? (
          <div className="text-center py-20 bg-white border border-slate-200 rounded-3xl space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
              No residences match those filters
            </h2>
            <p className="text-sm text-[#475569] max-w-md mx-auto">
              Adjust your search criteria or connect with our brokerage desk for off-market options.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-2 px-6 py-2.5 rounded-full bg-[#0284C7] text-white text-sm font-semibold cursor-pointer hover:bg-[#0EA5E9]"
            >
              Show All Residences
            </button>
          </div>
        ) : viewMode === "grid" ? (
          <StaggerGrid
            key={`${requestKey}-${properties.length}`}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {properties.map((property) => (
              <StaggerItem key={property.slug}>
                <PropertyCard property={property} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        ) : (
          <div className="space-y-5">
            {properties.map((property) => {
              const saved = isSaved(property.slug);
              const compared = isCompared(property.slug);
              return (
                <motion.article
                  key={property.slug}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={MODERN_SPRING}
                  className="group grid grid-cols-1 md:grid-cols-12 bg-white border border-slate-200/80 rounded-3xl p-3 gap-4 card-lift"
                >
                  <Link
                    href={`/properties/${property.slug}`}
                    className="md:col-span-5 relative aspect-[16/10] md:aspect-auto overflow-hidden rounded-2xl bg-[#F1F5F9]"
                  >
                    <img
                      src={property.heroImage}
                      alt={property.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 text-[#0F172A] text-[11px] font-semibold">
                      {property.status}
                    </span>
                  </Link>
                  <div className="md:col-span-7 p-3 sm:p-5 flex flex-col justify-between gap-5">
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs font-semibold text-[#0284C7]">
                            {property.region} · {property.neighborhood}, {property.city}
                          </p>
                          <Link href={`/properties/${property.slug}`}>
                            <h2 className="mt-1 font-display text-2xl font-bold text-[#0F172A] group-hover:text-[#0284C7] transition-colors">
                              {property.title}
                            </h2>
                          </Link>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleCompare(property.slug)}
                            className={`inline-flex items-center gap-1 px-3 h-8 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                              compared
                                ? "bg-[#0284C7] text-white"
                                : "bg-[#F1F5F9] text-[#0F172A] hover:text-[#0284C7]"
                            }`}
                          >
                            {compared ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                            {compared ? "Added" : "Compare"}
                          </button>
                          <button
                            type="button"
                            onClick={() => void toggleSaved(property.slug)}
                            className="w-8 h-8 rounded-full bg-[#F1F5F9] flex items-center justify-center hover:text-[#0284C7] cursor-pointer"
                            aria-label={saved ? "Remove from shortlist" : "Save to shortlist"}
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${
                                saved ? "fill-[#0284C7] text-[#0284C7]" : "text-[#475569]"
                              }`}
                            />
                          </button>
                        </div>
                      </div>
                      <p className="mt-2.5 text-sm text-[#475569] leading-relaxed">
                        {property.description}
                      </p>
                    </div>
                    <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="font-display text-2xl font-bold text-[#0F172A]">
                          <PriceDisplay
                            amountUsd={property.priceUsd}
                            currency={currency}
                            priceOnRequest={property.priceOnRequest}
                          />
                        </p>
                        <div className="mt-1 flex items-center gap-3 text-xs text-[#475569]">
                          <span className="inline-flex items-center gap-1">
                            <BedDouble className="w-3.5 h-3.5 text-[#0284C7]" />
                            {property.bedrooms} Beds
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Bath className="w-3.5 h-3.5 text-[#0284C7]" />
                            {property.bathrooms} Baths
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Maximize2 className="w-3 h-3" />
                            {formatArea(property.interiorSqft, currency)}
                          </span>
                        </div>
                      </div>
                      <Link
                        href={`/properties/${property.slug}`}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0F172A] text-white text-xs font-semibold hover:bg-[#0284C7] transition-colors"
                      >
                        View Details <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
