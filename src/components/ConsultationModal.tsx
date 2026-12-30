"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Lock, X } from "lucide-react";
import { useEstate } from "@/components/EstateProvider";
import { Currency, InquiryType, OfficeCity } from "@/types/estate";
import { MODERN_SPRING } from "@/components/MotionPrimitives";
import { lockBodyScroll } from "@/lib/scrollLock";

const OFFICES: OfficeCity[] = ["New York", "London", "Geneva"];
const TYPES: InquiryType[] = [
  "Private Viewing",
  "Property Dossier",
  "Acquisition Advisory",
  "Off-Market Access",
  "Valuation",
];

function ConsultationForm({
  initialOffice,
  initialType,
  propertySlug,
  propertyTitle,
  currency,
  closeConsultation,
}: {
  initialOffice: OfficeCity;
  initialType: InquiryType;
  propertySlug?: string;
  propertyTitle?: string;
  currency: Currency;
  closeConsultation: () => void;
}) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [preferredOffice, setPreferredOffice] = useState<OfficeCity>(initialOffice);
  const [inquiryType, setInquiryType] = useState<InquiryType>(initialType);
  const [preferredDate, setPreferredDate] = useState("");
  const [message, setMessage] = useState(() =>
    propertyTitle
      ? `I would like to arrange a confidential ${initialType.toLowerCase()} for ${propertyTitle}.`
      : ""
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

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
          preferredDate: preferredDate || undefined,
          propertySlug: propertySlug ?? null,
          propertyTitle: propertyTitle ?? null,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to send inquiry. Please try again.");
      } else {
        setSubmittedId(data.inquiry?.id ?? "VE-CONFIRMED");
        setFullName("");
        setEmail("");
        setPhone("");
        setPreferredDate("");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="py-8 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-full bg-[#0EA5E9]/12 border border-[#0284C7]/30 flex items-center justify-center text-[#0284C7]">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <h3 className="font-display text-2xl font-bold text-[#0F172A]">
          Request received
        </h3>
        <p className="text-sm text-[#475569] max-w-md mx-auto leading-relaxed">
          A senior advisor from our{" "}
          <span className="text-[#0284C7] font-semibold">{preferredOffice}</span>{" "}
          office will follow up discreetly within two business hours.
        </p>
        <p className="text-xs font-mono text-[#0284C7]">
          REF: {submittedId.slice(0, 8).toUpperCase()}
        </p>
        <div className="pt-3">
          <button
            type="button"
            onClick={closeConsultation}
            className="px-7 py-2.5 rounded-full bg-[#0284C7] text-white text-sm font-semibold hover:bg-[#0EA5E9] cursor-pointer"
          >
            Back to Portfolio
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="modal-full-name" className="block text-xs font-medium text-[#475569] mb-1.5">
            Full Name *
          </label>
          <input
            id="modal-full-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Alex Morgan"
            className="w-full bg-[#F1F5F9] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#0284C7] focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="modal-email" className="block text-xs font-medium text-[#475569] mb-1.5">
            Email Address *
          </label>
          <input
            id="modal-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="w-full bg-[#F1F5F9] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#0284C7] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="modal-phone" className="block text-xs font-medium text-[#475569] mb-1.5">
            Telephone (Optional)
          </label>
          <input
            id="modal-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+1 / +44 / +41"
            className="w-full bg-[#F1F5F9] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#0284C7] focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="modal-preferred-date" className="block text-xs font-medium text-[#475569] mb-1.5">
            Preferred Date
          </label>
          <input
            id="modal-preferred-date"
            type="date"
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            className="w-full bg-[#F1F5F9] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#0284C7] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="modal-office" className="block text-xs font-medium text-[#475569] mb-1.5">
            Advisory Office
          </label>
          <select
            id="modal-office"
            value={preferredOffice}
            onChange={(e) => setPreferredOffice(e.target.value as OfficeCity)}
            className="w-full bg-[#F1F5F9] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#0284C7] focus:outline-none"
          >
            {OFFICES.map((office) => (
              <option key={office} value={office}>
                {office}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="modal-inquiry-type" className="block text-xs font-medium text-[#475569] mb-1.5">
            Inquiry Type
          </label>
          <select
            id="modal-inquiry-type"
            value={inquiryType}
            onChange={(e) => setInquiryType(e.target.value as InquiryType)}
            className="w-full bg-[#F1F5F9] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#0284C7] focus:outline-none"
          >
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="modal-message" className="block text-xs font-medium text-[#475569] mb-1.5">
          Notes &amp; Requirements *
        </label>
        <textarea
          id="modal-message"
          required
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us your preferred timeline, markets, or viewing instructions..."
          className="w-full bg-[#F1F5F9] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#0284C7] focus:outline-none resize-none"
        />
      </div>

      {error && (
        <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-4 py-2.5">
          {error}
        </p>
      )}

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-xs text-[#475569]">
          Protected under NDA-ready client confidentiality.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="px-7 py-3 rounded-full bg-[#0284C7] text-white text-sm font-semibold hover:bg-[#0EA5E9] transition-colors cursor-pointer disabled:opacity-50 shadow-sm"
        >
          {submitting ? "Submitting..." : "Submit Request"}
        </button>
      </div>
    </form>
  );
}

export function ConsultationModal() {
  const { consultationOpen, closeConsultation, consultationTarget, currency } =
    useEstate();

  useEffect(() => {
    if (!consultationOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeConsultation();
    };
    window.addEventListener("keydown", onKeyDown);
    const unlock = lockBodyScroll();
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      unlock();
    };
  }, [consultationOpen, closeConsultation]);

  const formKey = `${consultationTarget?.propertySlug ?? "general"}-${
    consultationTarget?.inquiryType ?? "Private Viewing"
  }-${consultationTarget?.preferredOffice ?? "New York"}`;

  return (
    <AnimatePresence>
      {consultationOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="consultation-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeConsultation}
            className="absolute inset-0 bg-slate-900/45 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.98 }}
            transition={MODERN_SPRING}
            className="relative z-10 w-full max-w-2xl bg-white text-[#0F172A] border border-slate-200 rounded-3xl shadow-[0_32px_90px_-20px_rgba(15,23,42,0.28)] max-h-[92vh] overflow-y-auto"
          >
            <div className="px-6 sm:px-8 pt-7 pb-5 border-b border-slate-100 flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#0EA5E9]/10 text-[#0284C7] text-[11px] font-semibold mb-2">
                  <Lock className="w-3 h-3" /> Private Client Office
                </span>
                <h2
                  id="consultation-modal-title"
                  className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]"
                >
                  {consultationTarget?.propertyTitle
                    ? consultationTarget.propertyTitle
                    : "Confidential Inquiry"}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeConsultation}
                className="w-9 h-9 rounded-full bg-[#F1F5F9] border border-slate-200 flex items-center justify-center text-[#0F172A] hover:border-[#0284C7] hover:text-[#0284C7] transition-colors cursor-pointer shrink-0"
                aria-label="Close inquiry dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-6 sm:px-8 py-6">
              <ConsultationForm
                key={formKey}
                initialOffice={consultationTarget?.preferredOffice ?? "New York"}
                initialType={consultationTarget?.inquiryType ?? "Private Viewing"}
                propertySlug={consultationTarget?.propertySlug}
                propertyTitle={consultationTarget?.propertyTitle}
                currency={currency}
                closeConsultation={closeConsultation}
              />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
