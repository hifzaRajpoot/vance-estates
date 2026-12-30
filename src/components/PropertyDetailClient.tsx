"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Calculator,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  Landmark,
  Lock,
  Mail,
  MapPin,
  Maximize2,
  Phone,
  Plus,
  Share2,
  Trees,
  X,
} from "lucide-react";
import { Advisor, Currency, Property } from "@/types/estate";
import { useEstate } from "@/components/EstateProvider";
import { convertFromUsd, formatArea, formatCurrencyAmount } from "@/lib/currency";
import { PropertyCard } from "@/components/PropertyCard";
import {
  MODERN_SPRING,
  PriceDisplay,
  Reveal,
  RevealText,
} from "@/components/MotionPrimitives";
import { lockBodyScroll } from "@/lib/scrollLock";

interface PropertyDetailClientProps {
  property: Property;
  advisor: Advisor;
  similarProperties: Property[];
}

const CURRENCIES: Currency[] = ["USD", "GBP", "EUR"];

export function PropertyDetailClient({
  property,
  advisor,
  similarProperties,
}: PropertyDetailClientProps) {
  const {
    currency,
    setCurrency,
    isSaved,
    toggleSaved,
    isCompared,
    toggleCompare,
    openConsultation,
  } = useEstate();

  const saved = isSaved(property.slug);
  const compared = isCompared(property.slug);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const copiedTimerRef = useRef<number | null>(null);

  const [downPct, setDownPct] = useState(35);
  const [ratePct, setRatePct] = useState(5.25);
  const [termYears, setTermYears] = useState(25);
  const [assumedBudgetUsd, setAssumedBudgetUsd] = useState(30000000);

  const gallery = property.images.length > 0 ? property.images : [property.heroImage];

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") {
        setActiveImageIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
      }
      if (e.key === "ArrowRight") {
        setActiveImageIdx((prev) => (prev + 1) % gallery.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    const unlock = lockBodyScroll();
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      unlock();
    };
  }, [lightboxOpen, gallery.length]);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [message, setMessage] = useState(
    `I would like to receive the private dossier and arrange a viewing for ${property.title}.`
  );
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const financing = useMemo(() => {
    const baseUsd = property.priceOnRequest ? assumedBudgetUsd : property.priceUsd;
    const totalPrice = convertFromUsd(baseUsd, currency);
    const downPayment = Math.round((totalPrice * downPct) / 100);
    const loanPrincipal = totalPrice - downPayment;
    const monthlyRate = ratePct / 100 / 12;
    const months = termYears * 12;
    const monthlyPayment =
      monthlyRate === 0
        ? Math.round(loanPrincipal / months)
        : Math.round(
            (loanPrincipal * (monthlyRate * Math.pow(1 + monthlyRate, months))) /
              (Math.pow(1 + monthlyRate, months) - 1)
          );
    const yieldPct = property.yieldEstimate ?? 3.2;
    const annualRental = Math.round((totalPrice * yieldPct) / 100);
    return { totalPrice, downPayment, loanPrincipal, monthlyPayment, annualRental, yieldPct };
  }, [property.priceUsd, property.priceOnRequest, assumedBudgetUsd, property.yieldEstimate, downPct, ratePct, termYears, currency]);

  const fmt = (amount: number) => formatCurrencyAmount(amount, currency);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
      copiedTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copiedTimerRef.current = null;
      }, 2200);
    } catch {
      // Ignore
    }
  };

  const handleInlineSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          website,
          preferredOffice: advisor.office,
          inquiryType: "Private Viewing",
          preferredCurrency: currency,
          propertySlug: property.slug,
          propertyTitle: property.title,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to send inquiry.");
      } else {
        setSubmittedRef(data.inquiry?.id ?? "CONFIRMED");
        setFullName("");
        setEmail("");
        setPhone("");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white pt-26">
      {/* Action Bar */}
      <div className="mx-auto max-w-7xl px-6 sm:px-8 pb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/residences"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0284C7] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Residences
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="#financing-estimator"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0EA5E9]/10 text-[#0284C7] text-xs font-semibold hover:bg-[#0284C7] hover:text-white transition-colors"
          >
            <Calculator className="w-3.5 h-3.5" /> Calculator
          </a>
          <button
            type="button"
            onClick={() => toggleCompare(property.slug)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              compared
                ? "bg-[#0284C7] text-white"
                : "bg-[#F1F5F9] text-[#0F172A] hover:text-[#0284C7]"
            }`}
          >
            {compared ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            {compared ? "Comparing" : "Compare"}
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F1F5F9] text-[#0F172A] text-xs font-semibold hover:text-[#0284C7] transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#0284C7]" /> : <Share2 className="w-3.5 h-3.5" />}
            {copied ? "Copied" : "Share"}
          </button>
          <button
            type="button"
            onClick={() => void toggleSaved(property.slug)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F1F5F9] text-[#0F172A] text-xs font-semibold hover:text-[#0284C7] transition-colors cursor-pointer"
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                saved ? "fill-[#0284C7] text-[#0284C7]" : ""
              }`}
            />
            {saved ? "Saved" : "Save"}
          </button>
        </div>
      </div>

      {/* Gallery */}
      <section className="mx-auto max-w-7xl px-6 sm:px-8 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={`Open full gallery for ${property.title}`}
            className="lg:col-span-8 relative aspect-[16/10] overflow-hidden rounded-3xl group cursor-pointer bg-[#F1F5F9]"
          >
            <img
              src={gallery[activeImageIdx]}
              alt={`${property.title} view ${activeImageIdx + 1}`}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-103"
            />
            <span className="absolute bottom-4 right-4 px-3.5 py-1.5 rounded-full bg-white/88 backdrop-blur-md text-[#0F172A] text-xs font-semibold shadow-sm">
              Open Gallery ({activeImageIdx + 1}/{gallery.length})
            </span>
          </button>

          <div className="lg:col-span-4 grid grid-cols-4 lg:grid-cols-2 gap-3.5">
            {gallery.slice(0, 4).map((src, idx) => (
              <button
                key={src + idx}
                type="button"
                onClick={() => setActiveImageIdx(idx)}
                aria-label={`View photo ${idx + 1} of ${property.title}`}
                aria-pressed={activeImageIdx === idx}
                className={`relative aspect-[4/3] lg:aspect-auto overflow-hidden rounded-2xl cursor-pointer border-2 transition-all ${
                  activeImageIdx === idx
                    ? "border-[#0284C7]"
                    : "border-transparent opacity-75 hover:opacity-100"
                }`}
              >
                <img
                  src={src}
                  alt={`${property.title} thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Title & Price */}
        <div className="pt-8 pb-6 border-b border-slate-200 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <RevealText immediate>
              <div className="flex flex-wrap items-center gap-2.5 mb-2.5">
                <span className="px-3 py-1 rounded-full bg-[#0284C7] text-white text-xs font-semibold">
                  {property.status}
                </span>
                <span className="text-sm text-[#475569] inline-flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-[#0284C7]" />
                  {property.addressDisplay}
                </span>
              </div>
            </RevealText>
            <RevealText immediate delay={0.06}>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#0F172A] tracking-tight">
                {property.title}
              </h1>
            </RevealText>
            <p className="mt-2 text-base text-[#475569] max-w-2xl">
              {property.subtitle}
            </p>
          </div>

          <div className="lg:text-right shrink-0">
            <p className="text-xs font-medium text-[#475569] mb-1">
              Offering Price ({currency})
            </p>
            <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
              <PriceDisplay
                amountUsd={property.priceUsd}
                currency={currency}
                priceOnRequest={property.priceOnRequest}
              />
            </p>
            {property.yieldEstimate && (
              <p className="text-xs font-semibold text-[#0284C7] mt-1">
                Est. Yield: {property.yieldEstimate}% p.a.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Sidebar */}
      <section className="mx-auto max-w-7xl px-6 sm:px-8 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-12">
          {/* Metrics */}
          <Reveal className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-[#F1F5F9] rounded-2xl p-5">
              <BedDouble className="w-5 h-5 text-[#0284C7] mb-2" />
              <p className="font-display text-2xl font-bold text-[#0F172A]">{property.bedrooms}</p>
              <p className="text-xs text-[#475569]">Bedrooms</p>
            </div>
            <div className="bg-[#F1F5F9] rounded-2xl p-5">
              <Bath className="w-5 h-5 text-[#0284C7] mb-2" />
              <p className="font-display text-2xl font-bold text-[#0F172A]">{property.bathrooms}</p>
              <p className="text-xs text-[#475569]">Bathrooms</p>
            </div>
            <div className="bg-[#F1F5F9] rounded-2xl p-5">
              <Maximize2 className="w-5 h-5 text-[#0284C7] mb-2" />
              <p className="font-display text-xl font-bold text-[#0F172A]">
                {formatArea(property.interiorSqft, currency)}
              </p>
              <p className="text-xs text-[#475569]">Interior Area</p>
            </div>
            <div className="bg-[#F1F5F9] rounded-2xl p-5">
              {property.lotAcres ? (
                <>
                  <Trees className="w-5 h-5 text-[#0284C7] mb-2" />
                  <p className="font-display text-2xl font-bold text-[#0F172A]">
                    {property.lotAcres} ac
                  </p>
                  <p className="text-xs text-[#475569]">Grounds</p>
                </>
              ) : (
                <>
                  <Calendar className="w-5 h-5 text-[#0284C7] mb-2" />
                  <p className="font-display text-2xl font-bold text-[#0F172A]">
                    {property.yearBuilt}
                  </p>
                  <p className="text-xs text-[#475569]">Completed</p>
                </>
              )}
            </div>
          </Reveal>

          {/* Overview */}
          <Reveal className="space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
              Architectural overview
            </h2>
            <p className="text-base text-[#475569] leading-relaxed">
              {property.description}
            </p>
            <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-100 text-sm">
              <div>
                <p className="text-xs text-[#475569]">Architect</p>
                <p className="font-semibold text-[#0F172A] mt-0.5">
                  {property.architect ?? "Private Atelier"}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#475569]">Year Built</p>
                <p className="font-semibold text-[#0F172A] mt-0.5">{property.yearBuilt}</p>
              </div>
              <div>
                <p className="text-xs text-[#475569]">Energy Rating</p>
                <p className="font-semibold text-[#0F172A] mt-0.5">
                  {property.energyRating ?? "A"}
                </p>
              </div>
            </div>
          </Reveal>

          {/* Highlights */}
          <Reveal className="space-y-4">
            <h3 className="font-display text-2xl font-bold text-[#0F172A]">
              Key highlights
            </h3>
            <ul className="space-y-2.5">
              {property.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 p-4 bg-[#F1F5F9]/75 rounded-2xl text-sm text-[#0F172A]"
                >
                  <CheckCircle2 className="w-4.5 h-4.5 text-[#0284C7] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          {/* Amenities */}
          <Reveal className="space-y-4">
            <h3 className="font-display text-2xl font-bold text-[#0F172A]">
              Amenities
            </h3>
            <div className="flex flex-wrap gap-2">
              {property.amenities.map((amenity) => (
                <span
                  key={amenity}
                  className="px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-medium text-[#0F172A]"
                >
                  {amenity}
                </span>
              ))}
            </div>
          </Reveal>

          {/* Frosted White / Sky-Blue Glass Mortgage & Investment Calculator */}
          <Reveal>
            <div
              id="financing-estimator"
              className="scroll-mt-28 glass-ice rounded-3xl p-7 sm:p-10 shadow-[0_24px_60px_-24px_rgba(2,132,199,0.2)] space-y-7"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] mb-1.5">
                    <Landmark className="w-4 h-4" /> Mortgage &amp; Investment Calculator
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
                    Estimate monthly ownership
                  </h3>
                </div>

                <div
                  className="inline-flex items-center bg-white border border-slate-200 rounded-full p-1 self-start shadow-xs"
                  role="group"
                  aria-label="Calculator Currency"
                >
                  {CURRENCIES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCurrency(c)}
                      className={`px-3.5 py-1.5 text-xs font-semibold rounded-full cursor-pointer ${
                        currency === c
                          ? "bg-[#0284C7] text-white"
                          : "text-[#475569] hover:text-[#0F172A]"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white/90 border border-[#0284C7]/20 rounded-2xl p-5 shadow-xs">
                  <p className="text-xs text-[#475569] mb-1">Est. Monthly Payment</p>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#0284C7]">
                    {fmt(financing.monthlyPayment)}
                  </p>
                </div>
                <div className="bg-white/90 border border-slate-200/80 rounded-2xl p-5">
                  <p className="text-xs text-[#475569] mb-1">
                    Down Payment ({downPct}%)
                  </p>
                  <p className="font-display text-2xl font-bold text-[#0F172A]">
                    {fmt(financing.downPayment)}
                  </p>
                </div>
                <div className="bg-white/90 border border-slate-200/80 rounded-2xl p-5">
                  <p className="text-xs text-[#475569] mb-1">
                    Est. Annual Yield ({financing.yieldPct}%)
                  </p>
                  <p className="font-display text-2xl font-bold text-[#0F172A]">
                    {fmt(financing.annualRental)}
                  </p>
                </div>
              </div>

              {property.priceOnRequest && (
                <div className="bg-white/90 border border-[#0284C7]/20 rounded-2xl p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <label htmlFor="calc-assumed-budget" className="font-semibold text-[#0F172A]">
                      Assumed Acquisition Budget (Confidential Listing)
                    </label>
                    <span className="font-bold text-[#0284C7]">
                      {fmt(convertFromUsd(assumedBudgetUsd, currency))}
                    </span>
                  </div>
                  <input
                    id="calc-assumed-budget"
                    type="range"
                    min={15000000}
                    max={65000000}
                    step={2500000}
                    value={assumedBudgetUsd}
                    onChange={(e) => setAssumedBudgetUsd(Number(e.target.value))}
                    aria-valuetext={fmt(convertFromUsd(assumedBudgetUsd, currency))}
                    className="w-full accent-[#0284C7] cursor-pointer"
                  />
                  <p className="text-[11px] text-[#475569]">
                    Exact asking price is available upon request from our Private Client Desk.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <div className="flex justify-between text-xs font-medium mb-2">
                    <label htmlFor="calc-down-payment" className="text-[#475569]">
                      Down Payment
                    </label>
                    <span className="text-[#0284C7] font-bold">{downPct}%</span>
                  </div>
                  <input
                    id="calc-down-payment"
                    type="range"
                    min={20}
                    max={75}
                    step={5}
                    value={downPct}
                    onChange={(e) => setDownPct(Number(e.target.value))}
                    aria-valuetext={`${downPct} percent`}
                    className="w-full accent-[#0284C7] cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-medium mb-2">
                    <label htmlFor="calc-interest-rate" className="text-[#475569]">
                      Interest Rate
                    </label>
                    <span className="text-[#0284C7] font-bold">
                      {ratePct.toFixed(2)}%
                    </span>
                  </div>
                  <input
                    id="calc-interest-rate"
                    type="range"
                    min={2.5}
                    max={8.0}
                    step={0.25}
                    value={ratePct}
                    onChange={(e) => setRatePct(Number(e.target.value))}
                    aria-valuetext={`${ratePct.toFixed(2)} percent`}
                    className="w-full accent-[#0284C7] cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-medium mb-2">
                    <label htmlFor="calc-loan-term" className="text-[#475569]">
                      Loan Term
                    </label>
                    <span className="text-[#0284C7] font-bold">{termYears} yrs</span>
                  </div>
                  <input
                    id="calc-loan-term"
                    type="range"
                    min={10}
                    max={30}
                    step={5}
                    value={termYears}
                    onChange={(e) => setTermYears(Number(e.target.value))}
                    aria-valuetext={`${termYears} years`}
                    className="w-full accent-[#0284C7] cursor-pointer"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-sky-100 flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
                <span>Loan Principal: <strong className="text-[#0F172A]">{fmt(financing.loanPrincipal)}</strong></span>
                <span>Synced live with global USD / GBP / EUR currency switcher.</span>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Sticky Advisor Inquiry Card */}
        <aside className="lg:col-span-4">
          <div className="sticky top-26 space-y-4">
            <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.14)] space-y-5">
              <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
                {advisor.avatarImage ? (
                  <img
                    src={advisor.avatarImage}
                    alt={advisor.name}
                    className="w-13 h-13 rounded-full object-cover object-top border-2 border-white shadow-sm ring-1 ring-slate-200 shrink-0"
                  />
                ) : (
                  <div className="w-13 h-13 rounded-full bg-[#0EA5E9]/12 text-[#0284C7] font-display font-bold flex items-center justify-center shrink-0">
                    {advisor.avatarInitials}
                  </div>
                )}
                <div>
                  <p className="text-[11px] font-semibold text-[#0284C7]">
                    {advisor.office} Desk
                  </p>
                  <h3 className="font-display text-lg font-bold text-[#0F172A]">
                    {advisor.name}
                  </h3>
                  <p className="text-xs text-[#475569]">{advisor.title}</p>
                </div>
              </div>

              {submittedRef ? (
                <div className="py-5 text-center space-y-2.5">
                  <CheckCircle2 className="w-10 h-10 text-[#0284C7] mx-auto" />
                  <h4 className="font-display text-xl font-bold text-[#0F172A]">
                    Inquiry received
                  </h4>
                  <p className="text-xs text-[#475569]">
                    {advisor.name}’s office will follow up shortly.
                  </p>
                  <p className="text-[11px] font-mono text-[#0284C7]">
                    REF: {submittedRef.slice(0, 8).toUpperCase()}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleInlineSubmit} className="space-y-3">
                  <p className="text-xs font-semibold text-[#0F172A] flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-[#0284C7]" /> Request Private Viewing
                  </p>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full name"
                    aria-label="Full name"
                    className="w-full bg-[#F1F5F9] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#0284C7] focus:outline-none"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    aria-label="Email address"
                    className="w-full bg-[#F1F5F9] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#0284C7] focus:outline-none"
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Telephone (optional)"
                    aria-label="Telephone number"
                    className="w-full bg-[#F1F5F9] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#0284C7] focus:outline-none"
                  />
                  <input
                    type="text"
                    name="website"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="sr-only"
                  />
                  <textarea
                    rows={3}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share preferred viewing dates or questions..."
                    aria-label="Inquiry message"
                    className="w-full bg-[#F1F5F9] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#0284C7] focus:outline-none resize-none"
                  />
                  {error && <p className="text-xs text-rose-600">{error}</p>}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 rounded-full bg-[#0284C7] text-white text-sm font-semibold hover:bg-[#0EA5E9] transition-colors cursor-pointer disabled:opacity-50 shadow-sm"
                  >
                    {submitting ? "Sending..." : "Request Private Dossier"}
                  </button>
                </form>
              )}

              <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-[#475569]">
                <a href={`tel:${advisor.phone}`} className="flex items-center gap-2 hover:text-[#0284C7]">
                  <Phone className="w-3.5 h-3.5 text-[#0284C7]" /> {advisor.phone}
                </a>
                <a href={`mailto:${advisor.email}`} className="flex items-center gap-2 hover:text-[#0284C7]">
                  <Mail className="w-3.5 h-3.5 text-[#0284C7]" /> {advisor.email}
                </a>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                openConsultation({
                  propertySlug: property.slug,
                  propertyTitle: property.title,
                  preferredOffice: advisor.office,
                  inquiryType: "Property Dossier",
                })
              }
              className="w-full py-3 rounded-full bg-[#F1F5F9] border border-slate-200 text-[#0F172A] text-xs font-semibold hover:border-[#0284C7] hover:text-[#0284C7] transition-colors cursor-pointer"
            >
              Schedule Live Video Tour
            </button>
          </div>
        </aside>
      </section>

      {/* Comparable Listings */}
      {similarProperties.length > 0 && (
        <section className="bg-[#F1F5F9] border-t border-slate-200 py-20">
          <div className="mx-auto max-w-7xl px-6 sm:px-8">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] mb-8">
              Similar residences
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {similarProperties.map((p) => (
                <PropertyCard key={p.slug} property={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={`${property.title} photo gallery`}
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxOpen(false);
            }}
            className="fixed inset-0 z-[120] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 cursor-pointer"
              aria-label="Close gallery"
            >
              <X className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() =>
                setActiveImageIdx((prev) => (prev - 1 + gallery.length) % gallery.length)
              }
              className="absolute left-4 sm:left-8 w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 cursor-pointer"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <motion.img
              key={activeImageIdx}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={MODERN_SPRING}
              src={gallery[activeImageIdx]}
              alt={`${property.title} full view`}
              className="max-h-[82vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl"
            />
            <button
              type="button"
              onClick={() => setActiveImageIdx((prev) => (prev + 1) % gallery.length)}
              className="absolute right-4 sm:right-8 w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 cursor-pointer"
              aria-label="Next image"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
