/** Formatting helpers — currency, dates, percentages, numbers. */

export type Locale = "it" | "en";
export type Currency = "EUR" | "USD" | "GBP";

export const localeTag = (locale: Locale) => (locale === "it" ? "it-IT" : "en-US");

export function money(
  value: number,
  currency: Currency,
  locale: Locale,
  options: { sign?: boolean; compact?: boolean; decimals?: number } = {},
): string {
  const { sign = false, compact = false, decimals } = options;
  const fmt = new Intl.NumberFormat(localeTag(locale), {
    style: "currency",
    currency,
    notation: compact ? "compact" : "standard",
    minimumFractionDigits: decimals ?? 0,
    maximumFractionDigits: decimals ?? (compact ? 1 : 0),
  });
  const text = fmt.format(Math.abs(value));
  if (!sign) return (value < 0 ? "−" : "") + text;
  return (value < 0 ? "−" : "+") + text;
}

export function signed(value: number, currency: Currency, locale: Locale, compact = false): string {
  return (value >= 0 ? "+" : "−") + money(Math.abs(value), currency, locale, { compact });
}

export function percent(value: number, locale: Locale, decimals = 0): string {
  return new Intl.NumberFormat(localeTag(locale), {
    style: "percent",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function parseAmount(raw: string, locale: Locale): number | null {
  const cleaned = raw.replace(/[^\d.,-]/g, "").trim();
  if (!cleaned) return null;
  const decimalSep = locale === "it" ? "," : ".";
  let normalised = cleaned;
  if (decimalSep === ",") normalised = cleaned.replace(/\./g, "").replace(",", ".");
  else normalised = cleaned.replace(/,/g, "");
  const value = Number(normalised);
  if (!Number.isFinite(value)) return null;
  return Math.round(Math.abs(value) * 100) / 100;
}

export function shortDate(iso: string, locale: Locale): string {
  const d = new Date(iso + "T00:00:00");
  return new Intl.DateTimeFormat(localeTag(locale), { day: "numeric", month: "short" }).format(d);
}

export function longDate(iso: string, locale: Locale): string {
  const d = new Date(iso + "T00:00:00");
  return new Intl.DateTimeFormat(localeTag(locale), {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

export function monthLabel(monthKey: string, locale: Locale, short = false): string {
  const d = new Date(monthKey + "-01T00:00:00");
  return new Intl.DateTimeFormat(localeTag(locale), {
    month: short ? "short" : "long",
    year: "numeric",
  }).format(d);
}

export function initials(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "•";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}
