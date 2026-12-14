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
  Wallet,
  WalletKind,
  emptyState,
  migrateCategories,
  migrateTransactions,
  migrateWallets,
  walletOf,
  withDemo,
} from "./model";
import { money as formatMoney, type Currency } from "./lib/format";
import { buildAccount, isAccount, normalizeEmail, verifyPassword, type Account } from "./lib/access";
import {
  applyBackup,
  backupCounts,
  backupFileName,
  buildBackup,
  type BackupCounts,
  type BackupPayload,
} from "./lib/backup";

const STORAGE_KEY = "velora.state.v1";

function hydrate(raw: string | null): AppState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || parsed.version !== 1) return null;
    const settings = { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) };
    const wallets = migrateWallets(parsed.wallets, settings.currency);
    return {
      version: 1,
      onboarded: Boolean(parsed.onboarded),
      account: isAccount(parsed.account) ? parsed.account : undefined,
      demoData: Boolean(parsed.demoData),
      settings,
      categories: migrateCategories(parsed.categories),
      transactions: migrateTransactions(parsed.transactions ?? []),
      budgets: parsed.budgets ?? [],
      goals: parsed.goals ?? [],
      notifications: parsed.notifications ?? [],
      wallets: wallets.length ? wallets : emptyState(settings).wallets,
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
  walletId: string;
  date: string;
  method: PaymentMethod;
  notes: string;
};

type Store = {
  state: AppState;
  /** True for the current open session: every reload asks for the password again. */
  unlocked: boolean;
  createAccount: (input: { email: string; password: string }) => Promise<boolean>;
  signIn: (email: string, password: string) => Promise<boolean>;
  signOut: () => void;
  fmt: (
    value: number,
    options?: { sign?: boolean; compact?: boolean; decimals?: number; currency?: Currency },
  ) => string;
  /** Currency of a movement or a wallet: amounts are never converted. */
  currencyOf: (transaction: Pick<Transaction, "walletId"> | undefined) => Currency;
  addTransaction: (input: NewTransaction) => void;
  updateTransaction: (id: string, input: NewTransaction) => void;
  deleteTransaction: (id: string) => void;
  addCategory: (name: string, kind: TxnType, emoji?: string) => string;
  setCategoryEmoji: (id: string, emoji: string) => void;
  deleteCategory: (id: string) => boolean;
  saveBudget: (input: { id?: string; categoryId: string; limit: number; period: "monthly" | "weekly" }) => void;
  deleteBudget: (id: string) => void;
  addWallet: (input: { name: string; kind: WalletKind; opening: number; currency: Currency }) => void;
  updateWallet: (id: string, patch: Partial<Pick<Wallet, "name" | "kind" | "opening" | "currency">>) => void;
  deleteWallet: (id: string) => boolean;
  addGoal: (input: Omit<Goal, "id" | "demo" | "saved"> & { saved?: number }) => void;
  contributeToGoal: (id: string, amount: number) => void;
  updateGoal: (id: string, patch: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  setSettings: (patch: Partial<Settings>) => void;
  loadDemo: () => void;
  clearDemo: () => void;
  resetAll: () => void;
  markAllRead: () => void;
  markRead: (id: string) => void;
  notify: (title: string, body: string, kind?: NotificationItem["kind"]) => void;
  exportBackup: () => { name: string; counts: BackupCounts };
  importBackup: (payload: BackupPayload) => void;
  toasts: Toast[];
  toast: (message: string, kind?: ToastKind) => void;
};

const StoreContext = createContext<Store | null>(null);

const uid = () => Math.random().toString(36).slice(2, 10);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => hydrate(localStorage.getItem(STORAGE_KEY)) ?? emptyState());
  const [unlocked, setUnlocked] = useState(false);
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
    const fmt: Store["fmt"] = (amount, options = {}) => {
      const { currency = state.settings.currency, ...rest } = options;
      return formatMoney(amount, currency, { compact: state.settings.compactNumbers, ...rest });
    };

    const currencyOf: Store["currencyOf"] = (transaction) => {
      const wallet = transaction ? walletOf(transaction as Transaction, state.wallets) : undefined;
      return wallet?.currency ?? state.settings.currency;
    };

    return {
      state,
      unlocked,
      createAccount: async ({ email, password }) => {
        const account: Account = await buildAccount(email, password);
        update((draft) => ({
          ...draft,
          onboarded: true,
          account,
          settings: { ...draft.settings, email: draft.settings.email || account.email },
        }));
        setUnlocked(true);
        return true;
      },
      signIn: async (email, password) => {
        const account = state.account;
        if (!account) return false;
        if (normalizeEmail(email) !== account.email) return false;
        const ok = await verifyPassword(password, account);
        if (ok) setUnlocked(true);
        return ok;
      },
      signOut: () => setUnlocked(false),
      fmt,
      currencyOf,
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
      addCategory: (name, kind, emoji) => {
        const id = uid();
        update((draft) => ({
          ...draft,
          categories: [
            ...draft.categories,
            {
              id,
              name: name.trim(),
              kind,
              color: kind === "income" ? "#1F8A5B" : "#8E8AA8",
              emoji: emoji || "🏷️",
              custom: true,
            },
          ],
        }));
        return id;
      },
      setCategoryEmoji: (id, emoji) =>
        update((draft) => ({
          ...draft,
          categories: draft.categories.map((category) =>
            category.id === id ? { ...category, emoji: emoji || category.emoji } : category,
          ),
        })),
      deleteCategory: (id) => {
        const category = state.categories.find((item) => item.id === id);
        if (!category?.custom) return false;
        const usedByMovement = state.transactions.some((transaction) => transaction.categoryId === id);
        const usedByBudget = state.budgets.some((budget) => budget.categoryId === id);
        if (usedByMovement || usedByBudget) return false;
        update((draft) => ({ ...draft, categories: draft.categories.filter((item) => item.id !== id) }));
        return true;
      },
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
      addWallet: (input) =>
        update((draft) => ({
          ...draft,
          wallets: [
            ...draft.wallets,
            {
              id: uid(),
              name: input.name.trim() || "Portafoglio",
              kind: input.kind,
              currency: input.currency,
              opening: input.opening,
              color: ["#6C4BE6", "#C58A5B", "#4A9E8C", "#7A8C99"][draft.wallets.length % 4],
              demo: false,
            },
          ],
        })),
      updateWallet: (id, patch) =>
        update((draft) => ({
          ...draft,
          wallets: draft.wallets.map((wallet) =>
            wallet.id === id ? { ...wallet, ...patch, name: (patch.name ?? wallet.name).trim() || wallet.name } : wallet,
          ),
        })),
      deleteWallet: (id) => {
        if (state.wallets.length <= 1) return false;
        const used = state.transactions.some((transaction) => walletOf(transaction, state.wallets)?.id === id);
        if (used) return false;
        update((draft) => ({ ...draft, wallets: draft.wallets.filter((wallet) => wallet.id !== id) }));
        return true;
      },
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
      loadDemo: () => update((draft) => withDemo(draft)),
      clearDemo: () =>
        update((draft) => ({
          ...draft,
          demoData: false,
          transactions: draft.transactions.filter((t) => !t.demo),
          budgets: draft.budgets.filter((b) => !b.demo),
          goals: draft.goals.filter((g) => !g.demo),
          wallets: draft.wallets.filter((w) => !w.demo),
          notifications: draft.notifications.filter((n) => n.kind !== "insight" && n.kind !== "budget" && n.kind !== "goal"),
        })),
      // Clearing the data keeps the local access: the user is not shut out by a reset.
      resetAll: () =>
        setState({
          ...emptyState(state.settings),
          onboarded: Boolean(state.account),
          account: state.account,
        }),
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
      exportBackup: () => {
        const payload = buildBackup(state);
        const name = backupFileName();
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = name;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 4000);
        return { name, counts: backupCounts(payload) };
      },
      importBackup: (payload) => setState((current) => applyBackup(current, payload)),
    };
  }, [state, unlocked, toasts, toast, notify, update]);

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
