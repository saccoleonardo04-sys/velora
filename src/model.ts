/** VELORA data model, demo dataset and pure financial selectors.
 *  Same concepts as Cashew's Drift schema: transactions, categories,
 *  category budget limits and objectives, reduced to what the UI needs. */

import type { Currency, Locale } from "./lib/format";

export type TxnType = "expense" | "income";
export type PaymentMethod = "card" | "cash" | "transfer" | "direct debit";

export type Category = {
  id: string;
  name: string;
  kind: TxnType;
  color: string;
  icon: string;
};

export type Transaction = {
  id: string;
  date: string; // YYYY-MM-DD
  merchant: string;
  amount: number; // always positive, `type` gives the direction
  type: TxnType;
  categoryId: string;
  method: PaymentMethod;
  notes: string;
  demo: boolean;
};

export type Budget = {
  id: string;
  categoryId: string;
  limit: number;
  period: "monthly" | "weekly";
  demo: boolean;
};

export type Goal = {
  id: string;
  name: string;
  target: number;
  saved: number;
  targetDate: string;
  monthlyContribution: number;
  demo: boolean;
};

export type NotificationItem = {
  id: string;
  kind: "budget" | "goal" | "insight" | "system";
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
};

export type Settings = {
  name: string;
  email: string;
  currency: Currency;
  locale: Locale;
  theme: "light" | "dark" | "system";
  startOfWeek: "mon" | "sun";
  notifyBudget: boolean;
  notifyGoals: boolean;
  notifyDigest: boolean;
  compactNumbers: boolean;
  dashboardOrder: string[];
};

export type AppState = {
  version: 1;
  onboarded: boolean;
  demoData: boolean;
  settings: Settings;
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  notifications: NotificationItem[];
};

export const CATEGORIES: Category[] = [
  { id: "groceries", name: "Spesa", kind: "expense", color: "#7C9E7E", icon: "basket" },
  { id: "dining", name: "Ristoranti", kind: "expense", color: "#C58A5B", icon: "cup" },
  { id: "transport", name: "Trasporti", kind: "expense", color: "#6C87B5", icon: "car" },
  { id: "home", name: "Casa", kind: "expense", color: "#8E8AA8", icon: "home" },
  { id: "subscriptions", name: "Abbonamenti", kind: "expense", color: "#9B85DD", icon: "repeat" },
  { id: "shopping", name: "Shopping", kind: "expense", color: "#C57C90", icon: "bag" },
  { id: "health", name: "Salute", kind: "expense", color: "#5FA6A0", icon: "heart" },
  { id: "travel", name: "Viaggi", kind: "expense", color: "#D0A34A", icon: "plane" },
  { id: "utilities", name: "Bollette", kind: "expense", color: "#7A8C99", icon: "bolt" },
  { id: "salary", name: "Stipendio", kind: "income", color: "#1F8A5B", icon: "arrow-down" },
  { id: "freelance", name: "Libero professionista", kind: "income", color: "#2E6BFF", icon: "spark" },
  { id: "refunds", name: "Rimborsi", kind: "income", color: "#4A9E8C", icon: "undo" },
];

export const DEFAULT_SETTINGS: Settings = {
  name: "Luca Ferri",
  email: "",
  currency: "EUR",
  locale: "it",
  theme: "system",
  startOfWeek: "mon",
  notifyBudget: true,
  notifyGoals: true,
  notifyDigest: false,
  compactNumbers: false,
  dashboardOrder: ["balance", "activity", "trend", "budgets", "goals"],
};

/* ---------------------------- date helpers ---------------------------- */

export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const today = () => iso(new Date());

export const monthKeyOf = (date: string) => date.slice(0, 7);

export const addMonths = (date: Date, months: number) => {
  const copy = new Date(date.getFullYear(), date.getMonth() + months, 1);
  return copy;
};

export function monthStart(offset = 0): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + offset, 1);
}

export function weekStartOf(date: Date, startOfWeek: "mon" | "sun" = "mon"): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay();
  const shift = startOfWeek === "mon" ? (day + 6) % 7 : day;
  d.setDate(d.getDate() - shift);
  return d;
}

export function daysBetween(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}

/* ---------------------------- demo dataset ---------------------------- */

/** Deterministic PRNG so the demo dataset is identical on every load. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const MERCHANTS: Record<string, string[]> = {
  groceries: ["Esselunga", "Conad City", "Carrefour Market", "Mercato rionale"],
  dining: ["Trattoria da Nino", "Blue Bottle", "Poke House", "Bar Centrale"],
  transport: ["ATM Milano", "Eni Station", "Trenitalia", "Lime"],
  shopping: ["Zara", "Decathlon", "Mondadori", "Apple Store"],
  health: ["Farmacia Centrale", "Studio Dentistico Rossi"],
  travel: ["Booking.com", "Ryanair", "Airbnb"],
  home: ["IKEA", "Ferramenta Bruni"],
  subscriptions: ["Spotify", "iCloud+", "Netflix"],
  utilities: ["Enel Energia", "A2A Acqua", "Fastweb"],
};

export function buildDemoData(): Pick<AppState, "transactions" | "budgets" | "goals" | "notifications"> {
  const random = rng(20261213);
  const transactions: Transaction[] = [];
  let id = 0;
  const push = (t: Omit<Transaction, "id" | "demo">) =>
    transactions.push({ ...t, id: `demo-${id++}`, demo: true });

  const pick = <T>(list: T[]): T => list[Math.floor(random() * list.length)];
  const round = (n: number) => Math.round(n * 100) / 100;

  for (let back = 5; back >= 0; back--) {
    const base = monthStart(-back);
    const year = base.getFullYear();
    const month = base.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const inThisMonth = back === 0;
    const lastDay = inThisMonth ? Math.min(new Date().getDate(), daysInMonth) : daysInMonth;
    const dayOf = (d: number) => iso(new Date(year, month, Math.min(d, lastDay)));

    // Income
    push({
      date: dayOf(27),
      merchant: "Studio Ferri — stipendio",
      amount: 2850,
      type: "income",
      categoryId: "salary",
      method: "transfer",
      notes: "Stipendio mensile",
    });
    if (random() > 0.35) {
      push({
        date: dayOf(12 + Math.floor(random() * 8)),
        merchant: random() > 0.5 ? "Cliente Aurora" : "Progetto Sito Web",
        amount: round(280 + random() * 740),
        type: "income",
        categoryId: "freelance",
        method: "transfer",
        notes: "Consulenza design",
      });
    }

    // Fixed costs
    push({
      date: dayOf(2),
      merchant: "Affitto appartamento",
      amount: 780,
      type: "expense",
      categoryId: "home",
      method: "direct debit",
      notes: "",
    });
    push({
      date: dayOf(6),
      merchant: "Enel Energia",
      amount: round(62 + random() * 38),
      type: "expense",
      categoryId: "utilities",
      method: "direct debit",
      notes: "",
    });
    push({
      date: dayOf(8),
      merchant: "Fastweb",
      amount: 29.9,
      type: "expense",
      categoryId: "utilities",
      method: "direct debit",
      notes: "Fibra casa",
    });
    for (const [merchant, amount] of [
      ["Spotify", 10.99],
      ["iCloud+", 2.99],
      ["Netflix", 13.99],
    ] as [string, number][]) {
      push({
        date: dayOf(14),
        merchant,
        amount,
        type: "expense",
        categoryId: "subscriptions",
        method: "card",
        notes: "Rinnovo automatico",
      });
    }

    // Groceries — weekly rhythm
    for (let w = 0; w < 5; w++) {
      const day = 3 + w * 6 + Math.floor(random() * 4);
      if (day > lastDay) continue;
      push({
        date: dayOf(day),
        merchant: pick(MERCHANTS.groceries),
        amount: round(24 + random() * 66),
        type: "expense",
        categoryId: "groceries",
        method: "card",
        notes: "",
      });
    }

    // Dining
    for (let i = 0; i < 5; i++) {
      const day = 2 + Math.floor(random() * (lastDay - 2));
      push({
        date: dayOf(day),
        merchant: pick(MERCHANTS.dining),
        amount: round(9 + random() * 42),
        type: "expense",
        categoryId: "dining",
        method: random() > 0.8 ? "cash" : "card",
        notes: "",
      });
    }

    // Transport
    for (let i = 0; i < 5; i++) {
      const day = 2 + Math.floor(random() * (lastDay - 2));
      push({
        date: dayOf(day),
        merchant: pick(MERCHANTS.transport),
        amount: round(2.2 + random() * 34),
        type: "expense",
        categoryId: "transport",
        method: "card",
        notes: "",
      });
    }

    // Shopping, health, travel — occasional
    const shoppingCount = random() > 0.25 ? 1 + Math.floor(random() * 2) : 0;
    for (let i = 0; i < shoppingCount; i++) {
      const day = 2 + Math.floor(random() * (lastDay - 2));
      push({
        date: dayOf(day),
        merchant: pick(MERCHANTS.shopping),
        amount: round(39 + random() * 150),
        type: "expense",
        categoryId: "shopping",
        method: "card",
        notes: "",
      });
    }
    if (random() > 0.4) {
      push({
        date: dayOf(5 + Math.floor(random() * 20)),
        merchant: pick(MERCHANTS.health),
        amount: round(18 + random() * 90),
        type: "expense",
        categoryId: "health",
        method: "card",
        notes: "",
      });
    }
    if (back === 3 || back === 1) {
      push({
        date: dayOf(9),
        merchant: pick(MERCHANTS.travel),
        amount: round(180 + random() * 320),
        type: "expense",
        categoryId: "travel",
        method: "card",
        notes: "Weekend fuori città",
      });
    }
  }

  transactions.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  const budgets: Budget[] = [
    { id: "b1", categoryId: "groceries", limit: 480, period: "monthly", demo: true },
    { id: "b2", categoryId: "dining", limit: 220, period: "monthly", demo: true },
    { id: "b3", categoryId: "transport", limit: 160, period: "monthly", demo: true },
    { id: "b4", categoryId: "shopping", limit: 200, period: "monthly", demo: true },
    { id: "b5", categoryId: "subscriptions", limit: 40, period: "monthly", demo: true },
  ];

  const goals: Goal[] = [
    {
      id: "g1",
      name: "Fondo emergenze",
      target: 12000,
      saved: 8400,
      targetDate: iso(new Date(new Date().getFullYear() + 1, 5, 1)),
      monthlyContribution: 300,
      demo: true,
    },
    {
      id: "g2",
      name: "Viaggio in Giappone",
      target: 4200,
      saved: 2650,
      targetDate: iso(new Date(new Date().getFullYear(), new Date().getMonth() + 8, 15)),
      monthlyContribution: 250,
      demo: true,
    },
    {
      id: "g3",
      name: "Nuovo portatile",
      target: 2800,
      saved: 1150,
      targetDate: iso(new Date(new Date().getFullYear(), new Date().getMonth() + 5, 1)),
      monthlyContribution: 150,
      demo: true,
    },
  ];

  const notifications: NotificationItem[] = [
    {
      id: "n1",
      kind: "insight",
      title: "Spese in calo",
      body: "Questo mese hai speso meno rispetto al mese scorso. Il calo arriva soprattutto da Ristoranti.",
      createdAt: new Date(Date.now() - 3 * 3600_000).toISOString(),
      read: false,
    },
    {
      id: "n2",
      kind: "budget",
      title: "Budget Abbonamenti vicino al limite",
      body: "Hai usato gran parte del budget mensile di questa categoria.",
      createdAt: new Date(Date.now() - 26 * 3600_000).toISOString(),
      read: false,
    },
    {
      id: "n3",
      kind: "goal",
      title: "Obiettivo Fondo emergenze al 70%",
      body: "Con il ritmo attuale arrivi al traguardo prima della data prevista.",
      createdAt: new Date(Date.now() - 50 * 3600_000).toISOString(),
      read: true,
    },
  ];

  return { transactions, budgets, goals, notifications };
}

export function emptyState(settings: Settings = DEFAULT_SETTINGS): AppState {
  return {
    version: 1,
    onboarded: false,
    demoData: false,
    settings,
    categories: CATEGORIES,
    transactions: [],
    budgets: [],
    goals: [],
    notifications: [],
  };
}

export function withDemo(state: AppState): AppState {
  const demo = buildDemoData();
  return { ...state, demoData: true, ...demo };
}

/* ---------------------------- selectors ---------------------------- */

export type Totals = { income: number; expenses: number; net: number; count: number };

export function totalsOf(transactions: Transaction[]): Totals {
  let income = 0;
  let expenses = 0;
  for (const t of transactions) {
    if (t.type === "income") income += t.amount;
    else expenses += t.amount;
  }
  return { income, expenses, net: income - expenses, count: transactions.length };
}

export function inMonth(transactions: Transaction[], key: string): Transaction[] {
  return transactions.filter((t) => t.date.startsWith(key));
}

export function inRange(transactions: Transaction[], from: string, to: string): Transaction[] {
  return transactions.filter((t) => t.date >= from && t.date <= to);
}

export function lastMonths(count: number, endOffset = 0): string[] {
  return Array.from({ length: count }, (_, i) => iso(monthStart(-(count - 1 - i) + endOffset)).slice(0, 7));
}

export type MonthPoint = { key: string; income: number; expenses: number; net: number };

export function monthlySeries(transactions: Transaction[], count = 6): MonthPoint[] {
  const keys = lastMonths(count);
  return keys.map((key) => {
    const t = totalsOf(inMonth(transactions, key));
    return { key, income: t.income, expenses: t.expenses, net: t.net };
  });
}

export type CategorySlice = { category: Category; amount: number; share: number; count: number };

export function categoryBreakdown(transactions: Transaction[], categories: Category[], type: TxnType = "expense"): CategorySlice[] {
  const byId = new Map(categories.map((c) => [c.id, c]));
  const sums = new Map<string, { amount: number; count: number }>();
  let total = 0;
  for (const t of transactions) {
    if (t.type !== type) continue;
    const entry = sums.get(t.categoryId) ?? { amount: 0, count: 0 };
    entry.amount += t.amount;
    entry.count += 1;
    sums.set(t.categoryId, entry);
    total += t.amount;
  }
  return [...sums.entries()]
    .map(([id, { amount, count }]) => {
      const category = byId.get(id) ?? { id, name: id, kind: type, color: "#8E8AA8", icon: "bag" };
      return { category, amount, count, share: total > 0 ? amount / total : 0 };
    })
    .sort((a, b) => b.amount - a.amount);
}

export type BudgetStatus = {
  budget: Budget;
  category: Category;
  spent: number;
  limit: number;
  ratio: number;
  remaining: number;
  state: "safe" | "close" | "over";
};

export function budgetStatuses(
  budgets: Budget[],
  transactions: Transaction[],
  categories: Category[],
  reference = new Date(),
): BudgetStatus[] {
  return budgets.map((budget) => {
    const category = categories.find((c) => c.id === budget.categoryId) ?? {
      id: budget.categoryId,
      name: budget.categoryId,
      kind: "expense" as const,
      color: "#8E8AA8",
      icon: "bag",
    };
    let from: string;
    if (budget.period === "weekly") {
      from = iso(weekStartOf(reference));
    } else {
      from = iso(new Date(reference.getFullYear(), reference.getMonth(), 1));
    }
    const to = iso(reference);
    const spent = inRange(transactions, from, to)
      .filter((t) => t.type === "expense" && t.categoryId === budget.categoryId)
      .reduce((sum, t) => sum + t.amount, 0);
    const ratio = budget.limit > 0 ? spent / budget.limit : 0;
    const state: BudgetStatus["state"] = ratio >= 1 ? "over" : ratio >= 0.8 ? "close" : "safe";
    return {
      budget,
      category,
      spent,
      limit: budget.limit,
      ratio,
      remaining: Math.max(budget.limit - spent, 0),
      state,
    };
  });
}

export type GoalStatus = {
  goal: Goal;
  ratio: number;
  remaining: number;
  monthsLeft: number;
  neededPerMonth: number;
  onTrack: boolean;
  etaMonths: number | null;
};

export function goalStatuses(goals: Goal[]): GoalStatus[] {
  const now = new Date();
  return goals.map((goal) => {
    const target = new Date(goal.targetDate + "T00:00:00");
    const monthsLeft = Math.max(
      0,
      (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth()),
    );
    const remaining = Math.max(goal.target - goal.saved, 0);
    const neededPerMonth = monthsLeft > 0 ? remaining / monthsLeft : remaining;
    const etaMonths =
      goal.monthlyContribution > 0 ? Math.ceil(remaining / goal.monthlyContribution) : null;
    return {
      goal,
      ratio: goal.target > 0 ? Math.min(goal.saved / goal.target, 1) : 0,
      remaining,
      monthsLeft,
      neededPerMonth,
      onTrack: neededPerMonth <= goal.monthlyContribution,
      etaMonths,
    };
  });
}

export function savingsRate(transactions: Transaction[]): number {
  const t = totalsOf(transactions);
  return t.income > 0 ? t.net / t.income : 0;
}

/** Straight-line forecast from real monthly history: never extrapolates without data. */
export function linearForecast(points: number[]): number | null {
  if (points.length < 2) return null;
  const n = points.length;
  const meanX = (n - 1) / 2;
  const meanY = points.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  points.forEach((y, x) => {
    num += (x - meanX) * (y - meanY);
    den += (x - meanX) ** 2;
  });
  if (den === 0) return meanY;
  const slope = num / den;
  return Math.max(0, meanY + slope * (n - meanX));
}

export function changeRatio(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return (current - previous) / previous;
}

export function percentChangeLabel(current: number, previous: number): string | null {
  const change = changeRatio(current, previous);
  if (change === null) return null;
  return `${change > 0 ? "+" : "−"}${Math.abs(Math.round(change * 100))}%`;
}

export function weeklySpend(transactions: Transaction[], reference = new Date()): { label: string; value: number }[] {
  const start = weekStartOf(new Date(reference.getFullYear(), reference.getMonth(), 1));
  const buckets: { label: string; value: number }[] = [];
  for (let i = 0; i < 5; i++) {
    const from = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i * 7);
    const to = new Date(from.getFullYear(), from.getMonth(), from.getDate() + 6);
    const value = inRange(transactions, iso(from), iso(to))
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);
    buckets.push({ label: `S${i + 1}`, value });
  }
  return buckets;
}

export function topMerchants(transactions: Transaction[], limit = 5): { merchant: string; amount: number; count: number }[] {
  const sums = new Map<string, { amount: number; count: number }>();
  for (const t of transactions) {
    if (t.type !== "expense") continue;
    const entry = sums.get(t.merchant) ?? { amount: 0, count: 0 };
    entry.amount += t.amount;
    entry.count += 1;
    sums.set(t.merchant, entry);
  }
  return [...sums.entries()]
    .map(([merchant, v]) => ({ merchant, ...v }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, limit);
}
