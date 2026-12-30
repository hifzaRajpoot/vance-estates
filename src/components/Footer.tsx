"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { VanceLogo } from "@/components/VanceLogo";
import { useEstate } from "@/components/EstateProvider";

const OFFICES = [
  {
    city: "New York",
    address: "712 Fifth Avenue, Penthouse Suite",
    region: "Manhattan, NY 10019",
    phone: "+1 (212) 555-0194",
  },
  {
    city: "London",
    address: "28 Mount Street, Mayfair",
    region: "London W1K 2TH, UK",
    phone: "+44 20 7946 0821",
  },
  {
    city: "Geneva",
    address: "42 Rue du Rhône, 6th Floor",
    region: "1204 Geneva, Switzerland",
    phone: "+41 22 555 0418",
  },
];

export function Footer() {
  const { openConsultation } = useEstate();
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), website }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ ok: false, text: data.error ?? "Please enter a valid email." });
      } else {
        setFeedback({
          ok: true,
          text: data.message ?? "Subscribed to quarterly architectural briefings.",
        });
        setEmail("");
      }
    } catch {
      setFeedback({ ok: false, text: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#F1F5F9] text-[#0F172A] border-t border-slate-200/80">
      <div className="mx-auto max-w-7xl px-6 sm:px-8 pt-20 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-14 border-b border-slate-200">
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" className="inline-block" aria-label="Vance Estates Home">
              <VanceLogo className="h-10 w-auto" />
            </Link>
            <p className="text-sm leading-relaxed text-[#475569] max-w-sm">
              A modern private brokerage representing architecturally significant residences across the United States, United Kingdom, and Continental Europe.
            </p>
            <div className="pt-1">
              <p className="text-xs font-semibold text-[#0F172A] mb-2.5">
                Market Dispatches &amp; Off-Market Alerts
              </p>
              {feedback?.ok ? (
                <div className="flex items-center gap-2 text-xs font-medium text-[#0284C7]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{feedback.text}</span>
                </div>
              ) : (
                <form
                  onSubmit={handleSubscribe}
                  className="flex items-center max-w-sm bg-white border border-slate-200 rounded-full pl-4 pr-1.5 py-1 focus-within:border-[#0284C7] focus-within:ring-2 focus-within:ring-[#0EA5E9]/15 transition-all"
                >
                  <label htmlFor="footer-newsletter-email" className="sr-only">
                    Email address for quarterly briefings
                  </label>
                  <input
                    id="footer-newsletter-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full bg-transparent text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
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
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-8 h-8 rounded-full bg-[#0284C7] text-white flex items-center justify-center hover:bg-[#0EA5E9] transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                    aria-label="Subscribe to market dispatches"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
              {feedback && !feedback.ok && (
                <p className="mt-2 text-xs text-rose-600">{feedback.text}</p>
              )}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#0F172A]">
              Portfolio
            </h3>
            <ul className="space-y-2.5 text-sm text-[#475569]">
              <li>
                <Link href="/residences" className="hover:text-[#0284C7] transition-colors">
                  All Residences
                </Link>
              </li>
              <li>
                <Link href="/residences?region=US" className="hover:text-[#0284C7] transition-colors">
                  United States
                </Link>
              </li>
              <li>
                <Link href="/residences?region=UK" className="hover:text-[#0284C7] transition-colors">
                  United Kingdom
                </Link>
              </li>
              <li>
                <Link href="/europe" className="hover:text-[#0284C7] transition-colors">
                  Europe Collection
                </Link>
              </li>
              <li>
                <Link href="/residences?status=Off-Market" className="hover:text-[#0284C7] transition-colors">
                  Off-Market Vault
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#0F172A]">
              Brokerage
            </h3>
            <ul className="space-y-2.5 text-sm text-[#475569]">
              <li>
                <Link href="/advisory" className="hover:text-[#0284C7] transition-colors">
                  Advisory &amp; Process
                </Link>
              </li>
              <li>
                <Link href="/journal" className="hover:text-[#0284C7] transition-colors">
                  The Vance Journal
                </Link>
              </li>
              <li>
                <Link href="/saved" className="hover:text-[#0284C7] transition-colors">
                  Client Shortlist
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#0284C7] transition-colors">
                  Contact Offices
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openConsultation({ inquiryType: "Valuation" })}
                  className="hover:text-[#0284C7] transition-colors cursor-pointer"
                >
                  Private Valuation
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#0F172A]">
              Global Offices
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3.5">
              {OFFICES.map((office) => (
                <div
                  key={office.city}
                  className="bg-white/80 border border-slate-200/80 rounded-2xl px-4 py-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#0F172A]">{office.city}</p>
                    <p className="text-xs font-medium text-[#0284C7]">{office.phone}</p>
                  </div>
                  <p className="text-xs text-[#475569] mt-0.5">
                    {office.address}, {office.region}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-7 flex flex-col lg:flex-row items-center justify-between gap-4 text-xs text-[#475569]">
          <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4 text-center md:text-left">
            <p suppressHydrationWarning>
              © {new Date().getFullYear()} Vance Estates International. All rights reserved.
            </p>
            <span className="hidden md:inline text-slate-300">|</span>
            <p className="inline-flex flex-wrap items-center justify-center gap-1.5 text-[#475569]">
              <span>Designed &amp; Developed by</span>
              <span className="text-[#0284C7] font-semibold">Hifza</span>
              <span className="text-slate-300">|</span>
              <span className="font-medium text-[#0F172A]">Veloce Web Studio</span>
            </p>
          </div>
          <p className="text-[11px] font-medium text-[#475569]">
            New York · London · Geneva · Indicative FX Rates
          </p>
        </div>
      </div>
    </footer>
  );
}
