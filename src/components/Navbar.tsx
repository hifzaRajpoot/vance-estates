"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Menu, X } from "lucide-react";
import { VanceLogo } from "@/components/VanceLogo";
import { useEstate } from "@/components/EstateProvider";
import { Currency } from "@/types/estate";
import { MODERN_SPRING } from "@/components/MotionPrimitives";

const NAV_LINKS = [
  { href: "/residences", label: "Residences" },
  { href: "/europe", label: "Europe" },
  { href: "/advisory", label: "Advisory" },
  { href: "/journal", label: "Journal" },
  { href: "/contact", label: "Contact" },
];

const CURRENCIES: Currency[] = ["USD", "GBP", "EUR"];

export function Navbar() {
  const pathname = usePathname();
  const { currency, setCurrency, savedSlugs, openConsultation } = useEstate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
  const mobileOpen = mobileOpenPath === pathname;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpenPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const isNavActive = (href: string) =>
    href === "/residences"
      ? pathname === "/residences" || pathname.startsWith("/properties")
      : pathname === href;

  return (
    <header className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] w-[94%] max-w-6xl">
      <div
        className={`h-16 px-4 sm:px-6 rounded-full bg-white/80 backdrop-blur-xl border border-slate-200/80 flex items-center justify-between gap-3 transition-shadow duration-300 ${
          scrolled
            ? "shadow-[0_14px_40px_-14px_rgba(15,23,42,0.16)] bg-white/88"
            : "shadow-sm"
        }`}
      >
        <Link
          href="/"
          className="shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] rounded-full px-1"
          aria-label="Vance Estates Home"
        >
          <VanceLogo className="h-9 w-auto" />
        </Link>

        {/* Center pill links */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => {
            const active = isNavActive(link.href);
            return (
              <Link
                key={link.label}
                href={link.href}
                className={`relative px-3.5 py-2 rounded-full text-[13px] font-medium transition-colors ${
                  active
                    ? "text-[#0284C7]"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="vance-pill-nav"
                    transition={MODERN_SPRING}
                    className="absolute inset-0 rounded-full bg-[#0EA5E9]/10"
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right controls */}
        <div className="hidden md:flex items-center gap-2.5">
          <div
            className="flex items-center bg-[#F1F5F9] border border-slate-200/80 rounded-full p-0.5"
            role="group"
            aria-label="Display Currency"
          >
            {CURRENCIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCurrency(c)}
                className={`relative px-2.5 py-1 text-[11px] font-semibold rounded-full cursor-pointer ${
                  currency === c
                    ? "bg-[#0F172A] text-white"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                <span className="relative z-10">{c}</span>
              </button>
            ))}
          </div>

          <Link
            href="/saved"
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#F1F5F9] border border-slate-200/80 text-[#0F172A] hover:border-[#0284C7] hover:text-[#0284C7] transition-colors"
            aria-label={`Saved shortlist (${savedSlugs.length})`}
          >
            <Heart
              className={`w-4 h-4 ${
                savedSlugs.length > 0 ? "fill-[#0284C7] text-[#0284C7]" : ""
              }`}
            />
            {savedSlugs.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#0284C7] text-white text-[10px] font-bold flex items-center justify-center">
                {savedSlugs.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => openConsultation({ inquiryType: "Acquisition Advisory" })}
            className="px-4.5 py-2 rounded-full bg-[#0284C7] text-white text-[13px] font-semibold hover:bg-[#0EA5E9] transition-colors cursor-pointer shadow-sm"
          >
            Private Inquiry
          </button>
        </div>

        {/* Mobile controls */}
        <div className="flex lg:hidden items-center gap-2">
          <Link
            href="/saved"
            className="relative inline-flex md:hidden items-center justify-center w-9 h-9 rounded-full bg-[#F1F5F9] border border-slate-200 text-[#0F172A]"
            aria-label={`Saved shortlist (${savedSlugs.length})`}
          >
            <Heart
              className={`w-4 h-4 ${
                savedSlugs.length > 0 ? "fill-[#0284C7] text-[#0284C7]" : ""
              }`}
            />
            {savedSlugs.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] rounded-full bg-[#0284C7] text-white text-[9px] font-bold flex items-center justify-center">
                {savedSlugs.length}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpenPath(mobileOpen ? null : pathname)}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#F1F5F9] border border-slate-200 text-[#0F172A] hover:border-[#0284C7] transition-colors cursor-pointer"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Card */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-menu"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={MODERN_SPRING}
            className="lg:hidden mt-2.5 p-5 rounded-3xl bg-white/95 backdrop-blur-xl border border-slate-200 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.2)]"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`px-4 py-2.5 rounded-2xl text-sm font-medium transition-colors ${
                    isNavActive(link.href)
                      ? "bg-[#0EA5E9]/10 text-[#0284C7]"
                      : "text-[#0F172A] hover:bg-[#F1F5F9]"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/saved"
                className="px-4 py-2.5 rounded-2xl text-sm font-medium text-[#0F172A] hover:bg-[#F1F5F9]"
              >
                Shortlist ({savedSlugs.length})
              </Link>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
              <div className="flex items-center bg-[#F1F5F9] rounded-full p-0.5 border border-slate-200">
                {CURRENCIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCurrency(c)}
                    className={`px-3 py-1.5 text-[11px] font-semibold rounded-full cursor-pointer ${
                      currency === c
                        ? "bg-[#0F172A] text-white"
                        : "text-[#475569]"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileOpenPath(null);
                  openConsultation({ inquiryType: "Private Viewing" });
                }}
                className="px-4 py-2 rounded-full bg-[#0284C7] text-white text-xs font-semibold cursor-pointer"
              >
                Private Inquiry
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
