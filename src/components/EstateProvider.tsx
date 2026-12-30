"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Currency, InquiryType, OfficeCity } from "@/types/estate";

interface ConsultationContextTarget {
  propertySlug?: string;
  propertyTitle?: string;
  inquiryType?: InquiryType;
  preferredOffice?: OfficeCity;
}

interface EstateContextValue {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  savedSlugs: string[];
  toggleSaved: (slug: string) => Promise<void>;
  isSaved: (slug: string) => boolean;
  compareSlugs: string[];
  toggleCompare: (slug: string) => void;
  isCompared: (slug: string) => boolean;
  clearCompare: () => void;
  reconcileValidSlugs: (validSlugs: string[]) => void;
  compareNotice: string | null;
  compareModalOpen: boolean;
  setCompareModalOpen: (open: boolean) => void;
  consultationOpen: boolean;
  consultationTarget: ConsultationContextTarget | null;
  openConsultation: (target?: ConsultationContextTarget) => void;
  closeConsultation: () => void;
}

const EstateContext = createContext<EstateContextValue | null>(null);

const CURRENCY_KEY = "vance_currency_v1";
const SAVED_KEY = "vance_saved_v1";
const COMPARE_KEY = "vance_compare_v1";

function persistList(key: string, values: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(values));
  } catch {
    // Ignore storage access errors
  }
}

export function EstateProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>("USD");
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [compareNotice, setCompareNotice] = useState<string | null>(null);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [consultationOpen, setConsultationOpen] = useState(false);
  const [consultationTarget, setConsultationTarget] =
    useState<ConsultationContextTarget | null>(null);

  const savedSlugsRef = useRef<string[]>([]);
  const userMutatedSavedRef = useRef(false);
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    savedSlugsRef.current = savedSlugs;
  }, [savedSlugs]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const storedCurrency = localStorage.getItem(CURRENCY_KEY) as Currency | null;
        if (storedCurrency === "USD" || storedCurrency === "GBP" || storedCurrency === "EUR") {
          setCurrencyState(storedCurrency);
        }

        const localSaved = localStorage.getItem(SAVED_KEY);
        if (localSaved) {
          const parsed = JSON.parse(localSaved);
          if (Array.isArray(parsed)) {
            const normalized = parsed.map(String);
            savedSlugsRef.current = normalized;
            setSavedSlugs(normalized);
          }
        }

        const localCompare = localStorage.getItem(COMPARE_KEY);
        if (localCompare) {
          const parsed = JSON.parse(localCompare);
          if (Array.isArray(parsed)) setCompareSlugs(parsed.slice(0, 3).map(String));
        }

        fetch("/api/saved")
          .then((res) => (res.ok ? res.json() : null))
          .then((data: { slugs?: string[] } | null) => {
            if (!active || !data?.slugs || userMutatedSavedRef.current) return;
            // Server shortlist is authoritative when reachable so cross-device removals stick.
            savedSlugsRef.current = data.slugs;
            setSavedSlugs(data.slugs);
            persistList(SAVED_KEY, data.slugs);
          })
          .catch(() => {
            // Keep localStorage fallback when offline
          });
      } catch {
        // Ignore storage access errors
      }
    });
    return () => {
      active = false;
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const setCurrency = useCallback((next: Currency) => {
    setCurrencyState(next);
    try {
      localStorage.setItem(CURRENCY_KEY, next);
    } catch {
      // Ignore
    }
  }, []);

  const toggleSaved = useCallback(async (slug: string) => {
    userMutatedSavedRef.current = true;
    const prev = savedSlugsRef.current;
    const currentlySaved = prev.includes(slug);
    const optimistic = currentlySaved
      ? prev.filter((s) => s !== slug)
      : [...prev, slug];

    savedSlugsRef.current = optimistic;
    setSavedSlugs(optimistic);
    persistList(SAVED_KEY, optimistic);

    try {
      const res = currentlySaved
        ? await fetch(`/api/saved?slug=${encodeURIComponent(slug)}`, {
            method: "DELETE",
          })
        : await fetch("/api/saved", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ slug }),
          });

      if (res.ok) {
        const data = (await res.json()) as { slugs?: string[] };
        if (Array.isArray(data.slugs)) {
          savedSlugsRef.current = data.slugs;
          setSavedSlugs(data.slugs);
          persistList(SAVED_KEY, data.slugs);
        }
      }
    } catch {
      // Keep optimistic local shortlist if offline
    }
  }, []);

  const isSaved = useCallback(
    (slug: string) => savedSlugs.includes(slug),
    [savedSlugs]
  );

  const toggleCompare = useCallback((slug: string) => {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) {
        const next = prev.filter((s) => s !== slug);
        persistList(COMPARE_KEY, next);
        return next;
      }
      if (prev.length >= 3) {
        setCompareNotice("Maximum of 3 residences can be compared side-by-side.");
        if (noticeTimerRef.current !== null) {
          window.clearTimeout(noticeTimerRef.current);
        }
        noticeTimerRef.current = window.setTimeout(() => {
          setCompareNotice(null);
          noticeTimerRef.current = null;
        }, 2800);
        return prev;
      }
      const next = [...prev, slug];
      persistList(COMPARE_KEY, next);
      return next;
    });
  }, []);

  const isCompared = useCallback(
    (slug: string) => compareSlugs.includes(slug),
    [compareSlugs]
  );

  const clearCompare = useCallback(() => {
    setCompareSlugs([]);
    setCompareModalOpen(false);
    try {
      localStorage.removeItem(COMPARE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const reconcileValidSlugs = useCallback((validSlugs: string[]) => {
    const validSet = new Set(validSlugs);
    setCompareSlugs((prev) => {
      const filtered = prev.filter((s) => validSet.has(s));
      if (filtered.length !== prev.length) persistList(COMPARE_KEY, filtered);
      return filtered.length === prev.length ? prev : filtered;
    });
    setSavedSlugs((prev) => {
      const filtered = prev.filter((s) => validSet.has(s));
      if (filtered.length !== prev.length) {
        savedSlugsRef.current = filtered;
        persistList(SAVED_KEY, filtered);
      }
      return filtered.length === prev.length ? prev : filtered;
    });
  }, []);

  const openConsultation = useCallback((target?: ConsultationContextTarget) => {
    setConsultationTarget(target ?? null);
    setConsultationOpen(true);
  }, []);

  const closeConsultation = useCallback(() => {
    setConsultationOpen(false);
  }, []);

  const value = useMemo<EstateContextValue>(
    () => ({
      currency,
      setCurrency,
      savedSlugs,
      toggleSaved,
      isSaved,
      compareSlugs,
      toggleCompare,
      isCompared,
      clearCompare,
      reconcileValidSlugs,
      compareNotice,
      compareModalOpen,
      setCompareModalOpen,
      consultationOpen,
      consultationTarget,
      openConsultation,
      closeConsultation,
    }),
    [
      currency,
      setCurrency,
      savedSlugs,
      toggleSaved,
      isSaved,
      compareSlugs,
      toggleCompare,
      isCompared,
      clearCompare,
      reconcileValidSlugs,
      compareNotice,
      compareModalOpen,
      consultationOpen,
      consultationTarget,
      openConsultation,
      closeConsultation,
    ]
  );

  return (
    <EstateContext.Provider value={value}>{children}</EstateContext.Provider>
  );
}

export function useEstate() {
  const ctx = useContext(EstateContext);
  if (!ctx) {
    throw new Error("useEstate must be used inside EstateProvider");
  }
  return ctx;
}
