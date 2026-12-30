"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  KeyRound,
  Landmark,
  Mail,
  Phone,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { Advisor } from "@/types/estate";
import {
  MODERN_SPRING,
  MotionSection,
  Reveal,
  RevealText,
  StaggerGrid,
  StaggerItem,
} from "@/components/MotionPrimitives";
import { useEstate } from "@/components/EstateProvider";
import { formatShortVolume } from "@/lib/currency";

const SERVICES = [
  {
    icon: KeyRound,
    title: "Off-Market Origination",
    description:
      "Bilateral introductions to unlisted penthouses and estates across Mayfair, Billionaires' Row, Cap-Ferrat, and Lake Geneva.",
  },
  {
    icon: Compass,
    title: "Cross-Border Acquisition",
    description:
      "Unified strategy aligning US, UK, and European legal review, FX timing, and residency milestones.",
  },
  {
    icon: Landmark,
    title: "Private Banking Access",
    description:
      "Direct introductions to mortgage, Lombard lending, and structured liquidity desks in New York, London, and Zurich.",
  },
  {
    icon: ShieldCheck,
    title: "Architectural Diligence",
    description:
      "Technical assessments covering heritage listings, structural provenance, acoustics, and sustainability ratings.",
  },
  {
    icon: Scale,
    title: "Portfolio Valuation",
    description:
      "Institutional appraisals for estate planning, generational transfers, and family office balance sheets.",
  },
  {
    icon: Building2,
    title: "Private Disposals",
    description:
      "Discreet placement strategies protecting owner privacy while reaching pre-qualified global buyers.",
  },
];

const TIMELINE_STEPS = [
  {
    number: "01",
    phase: "Discovery & Mandate",
    duration: "Week 1",
    title: "Confidential Principal Briefing",
    summary:
      "Align on architectural criteria, lifestyle goals, tax domicile, target currency exposure, and privacy protocols with your senior partner.",
    deliverables: [
      "NDA-protected acquisition brief",
      "USD / GBP / EUR parity modeling",
      "Dedicated managing partner assignment",
    ],
  },
  {
    number: "02",
    phase: "Origination",
    duration: "Weeks 2 – 5",
    title: "Off-Market Vault Access & Tours",
    summary:
      "Activate bilateral owner networks across New York, London, Geneva, Lake Como, and the Riviera to curate a private shortlist.",
    deliverables: [
      "Uncirculated dossiers & floor plans",
      "Chauffeured or aviation-synced viewings",
      "Live 4K virtual walkthroughs on demand",
    ],
  },
  {
    number: "03",
    phase: "Diligence & Structuring",
    duration: "Weeks 6 – 8",
    title: "Architectural & Legal Verification",
    summary:
      "Independent engineers, heritage architects, and tax counsel audit every structural and legal detail prior to exchange.",
    deliverables: [
      "Heritage, zoning & envelope audit",
      "Private bank mortgage term sheets",
      "Trust or SPV ownership structuring",
    ],
  },
  {
    number: "04",
    phase: "Closing & Stewardship",
    duration: "Week 9+",
    title: "Seamless Handover & Care",
    summary:
      "From closing settlement and art logistics to staffing and annual portfolio reporting, support continues long after handover.",
    deliverables: [
      "Multi-jurisdiction closing coordination",
      "Architect & estate manager introductions",
      "Annual portfolio valuation updates",
    ],
  },
];

const OFFICES = [
  {
    city: "New York" as const,
    subtitle: "North America HQ",
    address: "712 Fifth Avenue, Penthouse Suite, NY 10019",
    phone: "+1 (212) 555-0194",
    hours: "By Appointment · EST",
  },
  {
    city: "London" as const,
    subtitle: "UK Flagship",
    address: "28 Mount Street, Mayfair, London W1K 2TH",
    phone: "+44 20 7946 0821",
    hours: "By Appointment · GMT/BST",
  },
  {
    city: "Geneva" as const,
    subtitle: "European Office",
    address: "42 Rue du Rhône, 6th Floor, 1204 Geneva",
    phone: "+41 22 555 0418",
    hours: "By Appointment · CET",
  },
];

export function AdvisoryClient({ advisors }: { advisors: Advisor[] }) {
  const { currency, openConsultation } = useEstate();
  const [activeStep, setActiveStep] = useState(0);
  const currentStep = TIMELINE_STEPS[activeStep];

  return (
    <div className="bg-white pt-28">
      {/* Bright Advisory Header */}
      <section className="pb-16 pt-4 bg-white arch-ice-glow border-b border-slate-200/80">
        <div className="mx-auto max-w-7xl px-6 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <RevealText immediate>
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#0EA5E9]/10 text-[#0284C7] text-xs font-semibold">
                Private Advisory
              </span>
            </RevealText>
            <RevealText immediate delay={0.06}>
              <h1 className="font-display text-4xl sm:text-6xl font-extrabold text-[#0F172A] leading-[1.06] tracking-tight">
                Data-driven brokerage for global principals.
              </h1>
            </RevealText>
            <RevealText immediate delay={0.12}>
              <p className="text-base text-[#475569] max-w-xl leading-relaxed">
                Vance Estates combines architectural connoisseurship with modern financial analytics to guide buyers, sellers, and family offices across the US, UK, and Europe.
              </p>
            </RevealText>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => openConsultation({ inquiryType: "Acquisition Advisory" })}
                className="px-7 py-3 rounded-full bg-[#0284C7] text-white text-sm font-semibold hover:bg-[#0EA5E9] transition-colors cursor-pointer shadow-sm"
              >
                Retain an Advisor
              </button>
              <Link
                href="/residences"
                className="px-7 py-3 rounded-full bg-[#F1F5F9] text-[#0F172A] text-sm font-semibold hover:text-[#0284C7] transition-colors"
              >
                Explore Portfolio
              </Link>
            </div>
          </div>
          <Reveal delay={0.15} className="lg:col-span-5 aspect-[4/3] rounded-3xl overflow-hidden shadow-[0_24px_60px_-20px_rgba(15,23,42,0.16)]">
            <img
              src="/images/estate-living-marble.jpg"
              alt="Minimalist architectural living room"
              className="w-full h-full object-cover"
            />
          </Reveal>
        </div>
      </section>

      {/* 4-Step Horizontal Advisory Timeline on Soft Cool Mist */}
      <MotionSection className="py-20 sm:py-24 bg-[#F1F5F9] border-b border-slate-200/80">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
                Process Timeline
              </span>
              <h2 className="mt-1.5 font-display text-3xl sm:text-5xl font-bold text-[#0F172A]">
                Four steps from brief to closing
              </h2>
            </div>
            <p className="text-sm text-[#475569] max-w-md">
              Select any stage below to inspect timeline deliverables and partner responsibilities.
            </p>
          </div>

          <div
            className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8"
            role="tablist"
            aria-label="Advisory process steps"
          >
            {/* Crisp Sky Blue connector line */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-10 left-12 right-12 h-[2px] bg-gradient-to-r from-[#0284C7]/25 via-[#0EA5E9] to-[#0284C7]/25 z-0"
            />
            {TIMELINE_STEPS.map((step, idx) => {
              const isActive = idx === activeStep;
              return (
                <button
                  key={step.number}
                  type="button"
                  role="tab"
                  id={`advisory-tab-${step.number}`}
                  aria-selected={isActive}
                  aria-controls={`advisory-panel-${step.number}`}
                  onClick={() => setActiveStep(idx)}
                  className={`relative z-10 text-left p-6 rounded-2xl border transition-all duration-300 cursor-pointer ${
                    isActive
                      ? "bg-white border-sky-500 shadow-sm ring-1 ring-sky-500/20"
                      : "bg-slate-50 border-slate-200/70 hover:bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center font-display text-sm font-bold ${
                        isActive
                          ? "bg-[#0284C7] text-white"
                          : "bg-white border border-slate-200 text-[#0284C7]"
                      }`}
                    >
                      {step.number}
                    </span>
                    <span className="text-xs font-medium text-[#475569]">
                      {step.duration}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#0284C7] mb-1">
                    {step.phase}
                  </p>
                  <h3 className="font-display text-lg font-bold text-[#0F172A] leading-snug">
                    {step.title}
                  </h3>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep.number}
              id={`advisory-panel-${currentStep.number}`}
              role="tabpanel"
              aria-labelledby={`advisory-tab-${currentStep.number}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={MODERN_SPRING}
              className="bg-slate-50 border border-slate-200/80 rounded-3xl p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-xs"
            >
              <div className="lg:col-span-7 space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-white border border-sky-200 text-xs font-semibold text-[#0284C7]">
                  Step {currentStep.number} · {currentStep.duration}
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
                  {currentStep.title}
                </h3>
                <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                  {currentStep.summary}
                </p>
              </div>
              <div className="lg:col-span-5 space-y-3 border-t lg:border-t-0 lg:border-l border-slate-200 pt-6 lg:pt-0 lg:pl-8">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0F172A]">
                  Key Deliverables
                </p>
                {currentStep.deliverables.map((item) => (
                  <div key={item} className="flex items-start gap-2.5 text-sm text-[#475569]">
                    <CheckCircle2 className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => openConsultation({ inquiryType: "Acquisition Advisory" })}
                  className="pt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] hover:text-[#0F172A] cursor-pointer"
                >
                  Start Step {currentStep.number} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </MotionSection>

      {/* Capabilities */}
      <MotionSection className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <div className="max-w-xl mb-12">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
              Capabilities
            </span>
            <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#0F172A]">
              End-to-end representation
            </h2>
          </div>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <StaggerItem key={service.title}>
                  <div className="h-full p-7 bg-[#F1F5F9]/70 border border-slate-200/80 rounded-2xl card-lift space-y-3">
                    <div className="w-11 h-11 rounded-2xl bg-white text-[#0284C7] border border-slate-200 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#0F172A]">
                      {service.title}
                    </h3>
                    <p className="text-sm text-[#475569] leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </MotionSection>

      {/* Partners */}
      <MotionSection className="py-20 bg-[#F1F5F9] border-t border-slate-200/80">
        <div className="mx-auto max-w-7xl px-6 sm:px-8 space-y-16">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
              Leadership
            </span>
            <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#0F172A] mb-10">
              Managing Partners
            </h2>
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {advisors.map((advisor) => (
                <StaggerItem key={advisor.slug}>
                  <div className="h-full p-7 bg-white border border-slate-200/80 rounded-3xl card-lift flex flex-col justify-between gap-6">
                    <div>
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="flex items-center gap-4">
                          {advisor.avatarImage ? (
                            <img
                              src={advisor.avatarImage}
                              alt={advisor.name}
                              className="w-16 h-16 rounded-full object-cover object-top border-2 border-white shadow-sm ring-1 ring-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="w-16 h-16 rounded-full bg-[#0EA5E9]/12 text-[#0284C7] font-display font-bold text-lg flex items-center justify-center shrink-0">
                              {advisor.avatarInitials}
                            </div>
                          )}
                          <div>
                            <h3 className="font-display text-xl font-bold text-[#0F172A]">
                              {advisor.name}
                            </h3>
                            <p className="text-xs font-medium text-[#0284C7]">
                              {advisor.title}
                            </p>
                          </div>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-[#F1F5F9] text-xs font-semibold text-[#475569]">
                          {advisor.office}
                        </span>
                      </div>
                      <p className="text-sm text-[#475569] leading-relaxed">
                        {advisor.bio}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {advisor.specialties.map((spec) => (
                          <span
                            key={spec}
                            className="px-2.5 py-1 rounded-full bg-[#F1F5F9] text-[11px] font-medium text-[#0F172A]"
                          >
                            {spec}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 text-xs">
                      <div className="space-y-1 text-[#475569]">
                        <p className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-[#0284C7]" /> {advisor.phone}
                        </p>
                        <p className="flex items-center gap-2">
                          <Mail className="w-3.5 h-3.5 text-[#0284C7]" /> {advisor.email}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[11px] text-[#475569]">Volume</p>
                        <p className="font-display text-xl font-bold text-[#0F172A]">
                          {formatShortVolume(advisor.salesVolumeUsd, currency)}+
                        </p>
                      </div>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {OFFICES.map((office) => (
              <div
                key={office.city}
                className="p-7 bg-white border border-slate-200/80 rounded-2xl card-lift space-y-2.5"
              >
                <p className="text-xs font-semibold text-[#0284C7]">{office.subtitle}</p>
                <h3 className="font-display text-2xl font-bold text-[#0F172A]">{office.city}</h3>
                <p className="text-sm text-[#475569]">{office.address}</p>
                <p className="text-sm font-semibold text-[#0F172A]">{office.phone}</p>
                <p className="text-xs text-[#475569]">{office.hours}</p>
                <button
                  type="button"
                  onClick={() =>
                    openConsultation({
                      preferredOffice: office.city,
                      inquiryType: "Acquisition Advisory",
                    })
                  }
                  className="pt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] hover:text-[#0F172A] cursor-pointer"
                >
                  Book Visit <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </MotionSection>
    </div>
  );
}
