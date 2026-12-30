"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Bath,
  BedDouble,
  Check,
  Heart,
  MapPin,
  Maximize2,
  Plus,
} from "lucide-react";
import { Property } from "@/types/estate";
import { useEstate } from "@/components/EstateProvider";
import { formatArea } from "@/lib/currency";
import { MODERN_SPRING, PriceDisplay } from "@/components/MotionPrimitives";

interface PropertyCardProps {
  property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const { currency, isSaved, toggleSaved, isCompared, toggleCompare } = useEstate();
  const saved = isSaved(property.slug);
  const compared = isCompared(property.slug);

  return (
    <motion.article
      whileHover={{ y: -5 }}
      transition={MODERN_SPRING}
      className="group flex flex-col h-full bg-white rounded-2xl p-2.5 border border-slate-200/70 card-lift"
    >
      {/* Rounded-2xl Image Container */}
      <div className="relative aspect-[16/11] overflow-hidden rounded-xl bg-[#F1F5F9]">
        <Link href={`/properties/${property.slug}`} className="block w-full h-full">
          <img
            src={property.heroImage}
            alt={`${property.title} in ${property.city}`}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-106"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/35 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
        </Link>

        {/* Top status & action pills */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md shadow-xs ${
              property.status === "Off-Market"
                ? "bg-[#0F172A]/85 text-white"
                : property.status === "Exclusive"
                ? "bg-[#0284C7]/90 text-white"
                : "bg-white/88 text-[#0F172A]"
            }`}
          >
            {property.status}
          </span>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleCompare(property.slug);
              }}
              className={`inline-flex items-center gap-1 px-2.5 h-8 rounded-full backdrop-blur-md text-[11px] font-semibold transition-all cursor-pointer shadow-xs ${
                compared
                  ? "bg-[#0284C7] text-white"
                  : "bg-white/88 text-[#0F172A] hover:bg-white hover:text-[#0284C7]"
              }`}
              aria-label={compared ? "Remove from compare" : "Add to compare"}
            >
              {compared ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
              <span>{compared ? "Added" : "Compare"}</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                void toggleSaved(property.slug);
              }}
              className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/88 backdrop-blur-md text-[#0F172A] hover:bg-white hover:text-[#0284C7] transition-all cursor-pointer shadow-xs"
              aria-label={saved ? "Remove from shortlist" : "Save to shortlist"}
            >
              <Heart
                className={`w-3.5 h-3.5 ${
                  saved ? "fill-[#0284C7] text-[#0284C7]" : ""
                }`}
              />
            </button>
          </div>
        </div>

        {/* Floating Frosted Glass Price Tag */}
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between pointer-events-none">
          <div className="px-3.5 py-1.5 rounded-full bg-white/85 backdrop-blur-md text-slate-900 shadow-sm border border-white/60">
            <p className="font-display text-base sm:text-lg font-bold leading-none tracking-tight">
              <PriceDisplay
                amountUsd={property.priceUsd}
                currency={currency}
                priceOnRequest={property.priceOnRequest}
              />
            </p>
          </div>

          <span className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-[#0F172A] opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 shadow-sm">
            <ArrowUpRight className="w-4 h-4 text-[#0284C7]" />
          </span>
        </div>
      </div>

      {/* Editorial Body */}
      <div className="px-2.5 pt-4 pb-2 flex flex-col flex-1 gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#475569] mb-1.5">
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
              <span className="truncate">
                {property.neighborhood}, {property.city}
              </span>
            </span>
            <span className="shrink-0 text-[11px] font-medium text-[#0284C7] bg-[#0EA5E9]/10 px-2 py-0.5 rounded-full">
              {property.propertyType}
            </span>
          </div>

          <Link href={`/properties/${property.slug}`} className="block">
            <h3 className="font-display text-xl font-bold text-[#0F172A] leading-snug tracking-tight group-hover:text-[#0284C7] transition-colors">
              {property.title}
            </h3>
          </Link>

          <p className="mt-1.5 text-sm text-[#475569] leading-relaxed line-clamp-2">
            {property.subtitle}
          </p>
        </div>

        {/* Pill Amenity Badges — pinned evenly to bottom */}
        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3 border-t border-slate-100">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F1F5F9] text-xs font-medium text-[#0F172A]">
            <BedDouble className="w-3.5 h-3.5 text-[#0284C7]" />
            {property.bedrooms} Beds
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F1F5F9] text-xs font-medium text-[#0F172A]">
            <Bath className="w-3.5 h-3.5 text-[#0284C7]" />
            {property.bathrooms} Baths
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F1F5F9] text-xs font-medium text-[#0F172A]">
            <Maximize2 className="w-3 h-3 text-[#475569]" />
            {formatArea(property.interiorSqft, currency)}
          </span>
        </div>
      </div>
    </motion.article>
  );
}
