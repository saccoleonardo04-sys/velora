/** Data for the printable report. Pure functions: no DOM, no network. */

import type { Category, Transaction, Wallet } from "../model";
import { walletCurrencyOf } from "../model";
import { currencyInfo, type Currency, type Locale } from "./format";

export type ReportRow = {
  id: string;
  date: string;
  merchant: string;
  category: Category;
  type: "income" | "expense";
  amount: number;
  currency: Currency;
};

export type ReportMonth = { key: string; label: string; rows: ReportRow[] };

export type ReportCategoryTotal = { category: Category; amount: number; count: number };

export type ReportCurrencyBlock = {
  currency: Currency;
  income: number;
  expenses: number;
  net: number;
  endBalance: number;
  expenseCategories: ReportCategoryTotal[];
  incomeCategories: ReportCategoryTotal[];
  months: ReportMonth[];
};

export type ReportData = {
  from: string;
  to: string;
  created: string;
  wallets: Wallet[];
  currencies: ReportCurrencyBlock[];
  count: number;
};

/** 1.234,56 EUR — always with the code, never converted. */
export function reportMoney(value: number, currency: Currency): string {
  const info = currencyInfo(currency);
  const text = new Intl.NumberFormat(info.locale, {
    minimumFractionDigits: info.decimals,
    maximumFractionDigits: info.decimals,
    useGrouping: true,
  }).format(Math.abs(value));
  return `${value < 0 ? "−" : ""}${text} ${currency}`;
}

/** 12 nov — the year lives in the month heading. */
export function reportDay(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "it" ? "it-IT" : "en-US", { day: "2-digit", month: "short" }).format(
    new Date(iso + "T00:00:00"),
  );
}

export function reportLongDate(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "it" ? "it-IT" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(iso + "T00:00:00"));
}

export function reportMonthLabel(key: string, locale: Locale): string {
  const text = new Intl.DateTimeFormat(locale === "it" ? "it-IT" : "en-US", { month: "long", year: "numeric" }).format(
    new Date(key + "-01T00:00:00"),
  );
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const fallbackCategory = (id: string, type: "income" | "expense"): Category => ({
  id,
  name: id,
  kind: type,
  color: "#8E8AA8",
  emoji: "🏷️",
});

export function buildReport({
  transactions,
  wallets,
  allWallets,
  categories,
  from,
  to,
  locale,
  created,
  main,
}: {
  transactions: Transaction[];
  /** The wallets chosen by the user. */
  wallets: Wallet[];
  /** Every wallet: a movement with no wallet belongs to the first one of all. */
  allWallets: Wallet[];
  categories: Category[];
  from: string;
  to: string;
  locale: Locale;
  created: Date;
  main: Currency;
}): ReportData {
  const byId = new Map(categories.map((category) => [category.id, category]));
  const walletIds = new Set(wallets.map((wallet) => wallet.id));
  // Same rule as walletOf: an unknown or missing wallet belongs to the first wallet of the app.
  const ownerOf = (transaction: Transaction): string | undefined => {
    const id = transaction.walletId ?? allWallets[0]?.id;
    return allWallets.some((wallet) => wallet.id === id) ? id : allWallets[0]?.id;
  };

  const inWallets = transactions.filter((transaction) => walletIds.has(ownerOf(transaction) ?? ""));
  const rows: ReportRow[] = inWallets
    .filter((transaction) => transaction.date >= from && transaction.date <= to)
    .sort((a, b) => (a.date === b.date ? a.id.localeCompare(b.id) : a.date.localeCompare(b.date)))
    .map((transaction) => ({
      id: transaction.id,
      date: transaction.date,
      merchant: transaction.merchant || "Senza descrizione",
      category: byId.get(transaction.categoryId) ?? fallbackCategory(transaction.categoryId, transaction.type),
      type: transaction.type,
      amount: transaction.amount,
      currency: walletCurrencyOf(allWallets.find((wallet) => wallet.id === ownerOf(transaction)), main),
    }));

  // One block per currency: totals are never mixed.
  const currencies: Currency[] = [];
  for (const wallet of wallets) {
    const currency = walletCurrencyOf(wallet, main);
    if (!currencies.includes(currency)) currencies.push(currency);
  }

  const blocks: ReportCurrencyBlock[] = currencies.map((currency) => {
    const own = rows.filter((row) => row.currency === currency);
    const income = own.filter((row) => row.type === "income").reduce((sum, row) => sum + row.amount, 0);
    const expenses = own.filter((row) => row.type === "expense").reduce((sum, row) => sum + row.amount, 0);

    const walletsOfCurrency = wallets.filter((wallet) => walletCurrencyOf(wallet, main) === currency);
    const endBalance = walletsOfCurrency.reduce((sum, wallet) => {
      const movements = transactions.filter((transaction) => ownerOf(transaction) === wallet.id && transaction.date <= to);
      const net = movements.reduce((acc, transaction) => acc + (transaction.type === "income" ? transaction.amount : -transaction.amount), 0);
      return sum + wallet.opening + net;
    }, 0);

    const totals = (type: "income" | "expense"): ReportCategoryTotal[] => {
      const map = new Map<string, ReportCategoryTotal>();
      for (const row of own) {
        if (row.type !== type) continue;
        const entry = map.get(row.category.id) ?? { category: row.category, amount: 0, count: 0 };
        entry.amount += row.amount;
        entry.count += 1;
        map.set(row.category.id, entry);
      }
      return [...map.values()].sort((a, b) => b.amount - a.amount);
    };

    const months: ReportMonth[] = [];
    for (const row of own) {
      const key = row.date.slice(0, 7);
      let month = months.find((item) => item.key === key);
      if (!month) {
        month = { key, label: reportMonthLabel(key, locale), rows: [] };
        months.push(month);
      }
      month.rows.push(row);
    }

    return {
      currency,
      income,
      expenses,
      net: income - expenses,
      endBalance,
      expenseCategories: totals("expense"),
      incomeCategories: totals("income"),
      months,
    };
  });

  return {
    from,
    to,
    created: created.toISOString(),
    wallets,
    currencies: blocks,
    count: rows.length,
  };
}
