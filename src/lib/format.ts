/** Formatting helpers — currency, dates, percentages, numbers. */

export type Locale = "it" | "en";

export type Currency = "EUR" | "USD" | "GBP" | "CHF" | "JPY" | "CAD" | "AUD" | "BRL" | "MXN" | "INR";

export type CurrencyInfo = {
  code: Currency;
  symbol: string;
  name: string;
  /** Where the currency is written this way. 1.234,56 EUR / $1,234.56. */
  locale: string;
  display: "symbol" | "narrowSymbol" | "code";
  decimals: 0 | 2;
};

/** Short list, symbol and code. EUR first: it is the default. */
export const CURRENCIES: CurrencyInfo[] = [
  { code: "EUR", symbol: "€", name: "Euro", locale: "it-IT", display: "code", decimals: 2 },
  { code: "USD", symbol: "$", name: "Dollaro statunitense", locale: "en-US", display: "symbol", decimals: 2 },
  { code: "GBP", symbol: "£", name: "Sterlina", locale: "en-GB", display: "narrowSymbol", decimals: 2 },
  { code: "CHF", symbol: "Fr", name: "Franco svizzero", locale: "de-CH", display: "code", decimals: 2 },
  { code: "JPY", symbol: "¥", name: "Yen giapponese", locale: "ja-JP", display: "narrowSymbol", decimals: 0 },
  { code: "CAD", symbol: "CA$", name: "Dollaro canadese", locale: "en-CA", display: "code", decimals: 2 },
  { code: "AUD", symbol: "A$", name: "Dollaro australiano", locale: "en-AU", display: "code", decimals: 2 },
  { code: "BRL", symbol: "R$", name: "Real brasiliano", locale: "pt-BR", display: "symbol", decimals: 2 },
  { code: "MXN", symbol: "MX$", name: "Peso messicano", locale: "es-MX", display: "code", decimals: 2 },
  { code: "INR", symbol: "₹", name: "Rupia indiana", locale: "en-IN", display: "symbol", decimals: 2 },
];

export const CURRENCY_CODES: Currency[] = CURRENCIES.map((item) => item.code);

export const currencyInfo = (code: Currency): CurrencyInfo => CURRENCIES.find((item) => item.code === code) ?? CURRENCIES[0];

/** "€ EUR" — the symbol and the code, for lists. */
export const currencyLabel = (code: Currency): string => {
  const info = currencyInfo(code);
  return info.symbol === info.code ? info.code : `${info.symbol} ${info.code}`;
};

export const localeTag = (locale: Locale) => (locale === "it" ? "it-IT" : "en-US");

export function money(
  value: number,
  currency: Currency,
  options: { sign?: boolean; compact?: boolean; decimals?: number } = {},
): string {
  const info = currencyInfo(currency);
  const { sign = false, compact = false, decimals } = options;
  // Show cents only when the amount has them: 12,50 € but 1.312 €.
  const hasCents =
    decimals === undefined && !compact && info.decimals === 2 && Math.round(Math.abs(value) * 100) % 100 !== 0;
  const digits = decimals ?? (compact ? 1 : info.decimals);
  // Compact numbers (1,2K) stay in Italian: no lakh or man units from other locales.
  const fmt = new Intl.NumberFormat(compact ? "it-IT" : info.locale, {
    style: "currency",
    currency: info.code,
    currencyDisplay: compact ? "code" : info.display,
    notation: compact ? "compact" : "standard",
    useGrouping: true,
    minimumFractionDigits: hasCents ? 2 : digits,
    maximumFractionDigits: hasCents ? 2 : digits,
  });
  const text = fmt.format(Math.abs(value));
  if (!sign) return (value < 0 ? "−" : "") + text;
  return (value < 0 ? "−" : "+") + text;
}

export function signed(value: number, currency: Currency, compact = false): string {
  return (value >= 0 ? "+" : "−") + money(Math.abs(value), currency, { compact });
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

/** "dom 14 dic" — short weekday, day, short month. */
export function dayLabel(iso: string, locale: Locale): string {
  const d = new Date(iso + "T00:00:00");
  return new Intl.DateTimeFormat(localeTag(locale), { weekday: "short", day: "numeric", month: "short" }).format(d);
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
