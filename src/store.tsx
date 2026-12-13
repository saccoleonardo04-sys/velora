import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  AppState,
  Budget,
  DEFAULT_SETTINGS,
  Goal,
  NotificationItem,
  PaymentMethod,
  Settings,
  Transaction,
  TxnType,
  emptyState,
  withDemo,
} from "./model";
import { money as formatMoney } from "./lib/format";

const STORAGE_KEY = "velora.state.v1";

function hydrate(raw: string | null): AppState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || parsed.version !== 1) return null;
    const settings = { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) };
    return {
      version: 1,
      onboarded: Boolean(parsed.onboarded),
      demoData: Boolean(parsed.demoData),
      settings,
      categories: parsed.categories?.length ? parsed.categories : emptyState().categories,
      transactions: parsed.transactions ?? [],
      budgets: parsed.budgets ?? [],
      goals: parsed.goals ?? [],
      notifications: parsed.notifications ?? [],
    };
  } catch {
    return null;
  }
}

type ToastKind = "success" | "error" | "info";
export type Toast = { id: number; message: string; kind: ToastKind };

export type NewTransaction = {
  merchant: string;
  amount: number;
  type: TxnType;
  categoryId: string;
  date: string;
  method: PaymentMethod;
  notes: string;
};

type Store = {
  state: AppState;
  fmt: (value: number, options?: { sign?: boolean; compact?: boolean; decimals?: number }) => string;
  addTransaction: (input: NewTransaction) => void;
  updateTransaction: (id: string, input: NewTransaction) => void;
  deleteTransaction: (id: string) => void;
  addCategory: (name: string, kind: TxnType) => void;
  saveBudget: (input: { id?: string; categoryId: string; limit: number; period: "monthly" | "weekly" }) => void;
  deleteBudget: (id: string) => void;
  addGoal: (input: Omit<Goal, "id" | "demo" | "saved"> & { saved?: number }) => void;
  contributeToGoal: (id: string, amount: number) => void;
  updateGoal: (id: string, patch: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  setSettings: (patch: Partial<Settings>) => void;
  finishOnboarding: (options: { useDemo: boolean; name: string; currency: Settings["currency"]; locale: Settings["locale"] }) => void;
  loadDemo: () => void;
  clearDemo: () => void;
  resetAll: () => void;
  markAllRead: () => void;
  markRead: (id: string) => void;
  notify: (title: string, body: string, kind?: NotificationItem["kind"]) => void;
  exportData: () => void;
  importData: (raw: string) => boolean;
  toasts: Toast[];
  toast: (message: string, kind?: ToastKind) => void;
};

const StoreContext = createContext<Store | null>(null);

const uid = () => Math.random().toString(36).slice(2, 10);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => hydrate(localStorage.getItem(STORAGE_KEY)) ?? emptyState());
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  // Persist every change locally. No network, no account, no third party.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage may be full or blocked: the app keeps working in memory.
    }
  }, [state]);

  // Theme: explicit choice or the operating system preference.
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const theme = state.settings.theme === "system" ? (media.matches ? "dark" : "light") : state.settings.theme;
      document.documentElement.dataset.theme = theme;
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", theme === "dark" ? "#0C0E11" : "#F4F3F0");
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [state.settings.theme]);

  useEffect(() => {
    document.documentElement.lang = state.settings.locale;
  }, [state.settings.locale]);

  const toast = useCallback((message: string, kind: ToastKind = "success") => {
    const id = ++toastId.current;
    setToasts((current) => [...current, { id, message, kind }]);
    window.setTimeout(() => setToasts((current) => current.filter((t) => t.id !== id)), 3200);
  }, []);

  const update = useCallback((fn: (draft: AppState) => AppState) => setState((current) => fn(current)), []);

  const notify = useCallback(
    (title: string, body: string, kind: NotificationItem["kind"] = "insight") =>
      update((draft) => ({
        ...draft,
        notifications: [
          { id: uid(), kind, title, body, createdAt: new Date().toISOString(), read: false },
          ...draft.notifications,
        ].slice(0, 40),
      })),
    [update],
  );

  const value = useMemo<Store>(() => {
    const fmt: Store["fmt"] = (amount, options) =>
      formatMoney(amount, state.settings.currency, state.settings.locale, {
        compact: state.settings.compactNumbers,
        ...options,
      });

    return {
      state,
      fmt,
      toasts,
      toast,
      notify,
      addTransaction: (input) =>
        update((draft) => ({
          ...draft,
          transactions: [{ ...input, id: uid(), demo: false }, ...draft.transactions].sort((a, b) =>
            a.date < b.date ? 1 : a.date > b.date ? -1 : 0,
          ),
        })),
      updateTransaction: (id, input) =>
        update((draft) => ({
          ...draft,
          transactions: draft.transactions
            .map((t) => (t.id === id ? { ...t, ...input, demo: false } : t))
            .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)),
        })),
      deleteTransaction: (id) =>
        update((draft) => ({ ...draft, transactions: draft.transactions.filter((t) => t.id !== id) })),
      addCategory: (name, kind) =>
        update((draft) => ({
          ...draft,
          categories: [
            ...draft.categories,
            {
              id: uid(),
              name,
              kind,
              color: kind === "income" ? "#1F8A5B" : "#8E8AA8",
              icon: kind === "income" ? "arrow-down" : "bag",
            },
          ],
        })),
      saveBudget: (input) =>
        update((draft) => {
          const budget: Budget = {
            id: input.id ?? uid(),
            categoryId: input.categoryId,
            limit: input.limit,
            period: input.period,
            demo: false,
          };
          const exists = draft.budgets.some((b) => b.id === budget.id);
          return {
            ...draft,
            budgets: exists ? draft.budgets.map((b) => (b.id === budget.id ? budget : b)) : [...draft.budgets, budget],
          };
        }),
      deleteBudget: (id) =>
        update((draft) => ({ ...draft, budgets: draft.budgets.filter((b) => b.id !== id) })),
      addGoal: (input) =>
        update((draft) => ({
          ...draft,
          goals: [
            ...draft.goals,
            { ...input, id: uid(), demo: false, saved: input.saved ?? 0 } as Goal,
          ],
        })),
      contributeToGoal: (id, amount) =>
        update((draft) => ({
          ...draft,
          goals: draft.goals.map((g) =>
            g.id === id ? { ...g, saved: Math.min(Math.max(g.saved + amount, 0), g.target), demo: false } : g,
          ),
        })),
      updateGoal: (id, patch) =>
        update((draft) => ({
          ...draft,
          goals: draft.goals.map((g) => (g.id === id ? { ...g, ...patch, demo: false } : g)),
        })),
      deleteGoal: (id) => update((draft) => ({ ...draft, goals: draft.goals.filter((g) => g.id !== id) })),
      setSettings: (patch) =>
        update((draft) => ({ ...draft, settings: { ...draft.settings, ...patch } })),
      finishOnboarding: ({ useDemo, name, currency, locale }) =>
        update((draft) => {
          const next: AppState = {
            ...draft,
            onboarded: true,
            settings: { ...draft.settings, name: name || draft.settings.name, currency, locale },
          };
          return useDemo ? withDemo(next) : next;
        }),
      loadDemo: () => update((draft) => withDemo(draft)),
      clearDemo: () =>
        update((draft) => ({
          ...draft,
          demoData: false,
          transactions: draft.transactions.filter((t) => !t.demo),
          budgets: draft.budgets.filter((b) => !b.demo),
          goals: draft.goals.filter((g) => !g.demo),
          notifications: draft.notifications.filter((n) => n.kind !== "insight" && n.kind !== "budget" && n.kind !== "goal"),
        })),
      resetAll: () => setState(emptyState(state.settings)),
      markAllRead: () =>
        update((draft) => ({
          ...draft,
          notifications: draft.notifications.map((n) => ({ ...n, read: true })),
        })),
      markRead: (id) =>
        update((draft) => ({
          ...draft,
          notifications: draft.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),
      exportData: () => {
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `velora-export-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
      },
      importData: (raw) => {
        const parsed = hydrate(raw);
        if (!parsed) return false;
        setState(parsed);
        return true;
      },
    };
  }, [state, toasts, toast, notify, update]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useVelora(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error("StoreProvider mancante");
  return store;
}

/** All transactions, demo included, newest first. */
export function useTransactions(): Transaction[] {
  return useVelora().state.transactions;
}
