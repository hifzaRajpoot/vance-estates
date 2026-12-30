"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Lock, Mail, MapPin, Phone } from "lucide-react";
import { useEstate } from "@/components/EstateProvider";
import { InquiryType, OfficeCity } from "@/types/estate";
import { Reveal, RevealText } from "@/components/MotionPrimitives";
import { formatShortVolume } from "@/lib/currency";

const OFFICES: {
  city: OfficeCity;
  address: string;
  phone: string;
  email: string;
  timezoneLabel: string;
  ianaZone: string;
}[] = [
  {
    city: "New York",
    address: "712 Fifth Avenue, Penthouse Suite, NY 10019",
    phone: "+1 (212) 555-0194",
    email: "newyork@vance-estates.com",
    timezoneLabel: "Eastern Time (EST/EDT)",
    ianaZone: "America/New_York",
  },
  {
    city: "London",
    address: "28 Mount Street, Mayfair, London W1K 2TH",
    phone: "+44 20 7946 0821",
    email: "london@vance-estates.com",
    timezoneLabel: "British Time (GMT/BST)",
    ianaZone: "Europe/London",
  },
  {
    city: "Geneva",
    address: "42 Rue du Rhône, 6th Floor, 1204 Geneva",
    phone: "+41 22 555 0418",
    email: "geneva@vance-estates.com",
    timezoneLabel: "Central European Time (CET)",
    ianaZone: "Europe/Zurich",
  },
];

interface OfficeLiveStatus {
  isOpen: boolean;
  localTime: string;
}

function computeOfficeStatus(ianaZone: string): OfficeLiveStatus {
  const now = new Date();
  const hourStr = new Intl.DateTimeFormat("en-US", {
    timeZone: ianaZone,
    hour: "numeric",
    hour12: false,
  }).format(now);
  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: ianaZone,
    weekday: "short",
  }).format(now);
  const localTime = new Intl.DateTimeFormat("en-US", {
    timeZone: ianaZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(now);

  const hour = Number(hourStr);
  const isWeekday = weekday !== "Sat" && weekday !== "Sun";
  const isOpen = isWeekday && hour >= 9 && hour < 18;
  return { isOpen, localTime };
}

export function ContactClient() {
  const { currency } = useEstate();
  const [officeStatuses, setOfficeStatuses] = useState<Record<string, OfficeLiveStatus>>({});

  useEffect(() => {
    const update = () => {
      const next: Record<string, OfficeLiveStatus> = {};
      for (const office of OFFICES) {
        next[office.city] = computeOfficeStatus(office.ianaZone);
      }
      setOfficeStatuses(next);
    };
    Promise.resolve().then(update);
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, []);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [preferredOffice, setPreferredOffice] = useState<OfficeCity>("New York");
  const [inquiryType, setInquiryType] = useState<InquiryType>("Acquisition Advisory");
  const [budgetTier, setBudgetTier] = useState("$20M – $50M");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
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
          preferredOffice,
          inquiryType,
          preferredCurrency: currency,
          budgetTier,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Please verify all required fields.");
      } else {
        setConfirmedRef(data.inquiry?.id ?? "VE-OFFICE");
        setFullName("");
        setEmail("");
        setPhone("");
        setMessage("");
      }
    } catch {
      setError("Unable to reach the advisory server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F1F5F9] pt-28 min-h-screen">
      <section className="bg-white border-b border-slate-200/80 pb-14 pt-4">
        <div className="mx-auto max-w-7xl px-6 sm:px-8 space-y-3">
          <RevealText immediate>
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#0EA5E9]/10 text-[#0284C7] text-xs font-semibold">
              Global Offices
            </span>
          </RevealText>
          <RevealText immediate delay={0.06}>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#0F172A] tracking-tight">
              Contact Vance Estates
            </h1>
          </RevealText>
          <RevealText immediate delay={0.12}>
            <p className="text-base text-[#475569] max-w-2xl leading-relaxed">
              Speak directly with our senior partners across New York, London, and Geneva for viewings, valuations, or off-market sourcing.
            </p>
          </RevealText>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 sm:px-8 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <Reveal className="lg:col-span-7 bg-white border border-slate-200/80 p-8 sm:p-10 rounded-3xl shadow-[0_20px_50px_-22px_rgba(15,23,42,0.12)]">
          {confirmedRef ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#0EA5E9]/12 text-[#0284C7] flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="font-display text-3xl font-bold text-[#0F172A]">
                Inquiry received
              </h2>
              <p className="text-sm text-[#475569] max-w-md mx-auto">
                Our {preferredOffice} advisory office has logged your request and will respond shortly.
              </p>
              <p className="text-xs font-mono text-[#0284C7]">
                REF: {confirmedRef.slice(0, 8).toUpperCase()}
              </p>
              <button
                type="button"
                onClick={() => setConfirmedRef(null)}
                className="mt-3 px-7 py-2.5 rounded-full bg-[#0284C7] text-white text-sm font-semibold hover:bg-[#0EA5E9] cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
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
              <div>
                <p className="text-xs font-semibold text-[#0284C7] flex items-center gap-1.5 mb-1">
                  <Lock className="w-3.5 h-3.5" /> Confidential Inquiry
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
                  Request private consultation
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-full-name" className="block text-xs font-medium text-[#475569] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="contact-full-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full bg-[#F1F5F9] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#0284C7] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-[#475569] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className="w-full bg-[#F1F5F9] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#0284C7] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-phone" className="block text-xs font-medium text-[#475569] mb-1.5">
                    Telephone
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 / +44 / +41"
                    className="w-full bg-[#F1F5F9] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#0284C7] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="contact-office" className="block text-xs font-medium text-[#475569] mb-1.5">
                    Preferred Office
                  </label>
                  <select
                    id="contact-office"
                    value={preferredOffice}
                    onChange={(e) => setPreferredOffice(e.target.value as OfficeCity)}
                    className="w-full bg-[#F1F5F9] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#0284C7] focus:outline-none"
                  >
                    <option value="New York">New York</option>
                    <option value="London">London</option>
                    <option value="Geneva">Geneva</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-inquiry-type" className="block text-xs font-medium text-[#475569] mb-1.5">
                    Inquiry Type
                  </label>
                  <select
                    id="contact-inquiry-type"
                    value={inquiryType}
                    onChange={(e) => setInquiryType(e.target.value as InquiryType)}
                    className="w-full bg-[#F1F5F9] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#0284C7] focus:outline-none"
                  >
                    <option value="Acquisition Advisory">Acquisition Advisory</option>
                    <option value="Private Viewing">Private Viewing</option>
                    <option value="Off-Market Access">Off-Market Access</option>
                    <option value="Property Dossier">Property Dossier</option>
                    <option value="Valuation">Valuation</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="contact-budget" className="block text-xs font-medium text-[#475569] mb-1.5">
                    Target Budget ({currency})
                  </label>
                  <select
                    id="contact-budget"
                    value={budgetTier}
                    onChange={(e) => setBudgetTier(e.target.value)}
                    className="w-full bg-[#F1F5F9] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#0284C7] focus:outline-none"
                  >
                    <option value="$10M – $20M">
                      {formatShortVolume(10_000_000, currency)} – {formatShortVolume(20_000_000, currency)}
                    </option>
                    <option value="$20M – $50M">
                      {formatShortVolume(20_000_000, currency)} – {formatShortVolume(50_000_000, currency)}
                    </option>
                    <option value="$50M – $100M">
                      {formatShortVolume(50_000_000, currency)} – {formatShortVolume(100_000_000, currency)}
                    </option>
                    <option value="$100M+">
                      {formatShortVolume(100_000_000, currency)}+
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-medium text-[#475569] mb-1.5">
                  Requirements *
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share preferred cities, architecture style, or timeline..."
                  className="w-full bg-[#F1F5F9] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#0284C7] focus:outline-none resize-none"
                />
              </div>

              {error && (
                <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-4 py-2.5">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#0284C7] text-white text-sm font-semibold hover:bg-[#0EA5E9] transition-colors cursor-pointer disabled:opacity-50 shadow-sm"
              >
                {submitting ? "Submitting..." : "Send Confidential Inquiry"}
              </button>
            </form>
          )}
        </Reveal>

        <div className="lg:col-span-5 space-y-5">
          {OFFICES.map((office) => {
            const status = officeStatuses[office.city];
            const isOpen = status?.isOpen ?? false;
            return (
              <Reveal
                key={office.city}
                className="p-6 bg-white border border-slate-200/80 rounded-2xl card-lift space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-2xl font-bold text-[#0F172A]">
                    {office.city}
                  </h3>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      isOpen
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200/80"
                        : "bg-slate-100 text-[#475569] border border-slate-200/80"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isOpen ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
                      }`}
                    />
                    {status ? (isOpen ? "Open Now" : "By Appointment") : "By Appointment"}
                  </span>
                </div>
                <p className="text-xs text-[#475569]">
                  {office.timezoneLabel}
                  {status?.localTime ? ` · ${status.localTime} local` : ""}
                </p>
                <div className="pt-2 space-y-2 text-sm text-[#475569]">
                  <p className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" />
                    <span>{office.address}</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-[#0284C7] shrink-0" />
                    <span className="text-[#0F172A] font-medium">{office.phone}</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-[#0284C7] shrink-0" />
                    <span>{office.email}</span>
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>
    </div>
  );
}
