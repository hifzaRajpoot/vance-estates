import { Currency } from "@/types/estate";

/**
 * Indicative FX rates relative to USD (update via live FX feed in production).
 */
export const EXCHANGE_RATES: Record<Currency, number> = {
  USD: 1,
  GBP: 0.79,
  EUR: 0.92,
};

export const CURRENCY_META: Record<
  Currency,
  { symbol: string; label: string; locale: string }
> = {
  USD: { symbol: "$", label: "USD", locale: "en-US" },
  GBP: { symbol: "£", label: "GBP", locale: "en-GB" },
  EUR: { symbol: "€", label: "EUR", locale: "de-DE" },
};

export function convertFromUsd(amountUsd: number, currency: Currency): number {
  return Math.round(amountUsd * EXCHANGE_RATES[currency]);
}

export function formatCurrencyAmount(amount: number, currency: Currency): string {
  return new Intl.NumberFormat(CURRENCY_META[currency].locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPrice(
  amountUsd: number,
  currency: Currency,
  options?: { compact?: boolean; priceOnRequest?: boolean }
): string {
  if (options?.priceOnRequest) {
    return "Price Upon Request";
  }

  const converted = convertFromUsd(amountUsd, currency);
  const meta = CURRENCY_META[currency];

  if (options?.compact) {
    if (converted >= 1_000_000) {
      const m = converted / 1_000_000;
      return `${meta.symbol}${m % 1 === 0 ? m.toFixed(0) : m.toFixed(1)}M`;
    }
    if (converted >= 1_000) {
      return `${meta.symbol}${Math.round(converted / 1_000)}K`;
    }
  }

  return formatCurrencyAmount(converted, currency);
}

export function formatArea(interiorSqft: number, currency: Currency): string {
  const locale = CURRENCY_META[currency].locale;
  if (currency === "EUR") {
    const sqm = Math.round(interiorSqft * 0.092903);
    return `${sqm.toLocaleString(locale)} m²`;
  }
  return `${interiorSqft.toLocaleString(locale)} sq ft`;
}

export function formatShortVolume(amountUsd: number, currency: Currency): string {
  const converted = convertFromUsd(amountUsd, currency);
  const meta = CURRENCY_META[currency];
  if (converted >= 1_000_000_000) {
    return `${meta.symbol}${(converted / 1_000_000_000).toFixed(1)}B`;
  }
  return `${meta.symbol}${Math.round(converted / 1_000_000)}M`;
}
