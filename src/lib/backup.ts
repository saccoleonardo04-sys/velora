/** Backup file: everything the user owns, minus the local access password.
 *  One JSON file, readable by hand, safe to copy to another phone. */

import {
  DEFAULT_SETTINGS,
  emptyState,
  migrateCategories,
  migrateTransactions,
  migrateWallets,
  type AppState,
  type Budget,
  type Category,
  type Goal,
  type Settings,
  type Transaction,
  type Wallet,
} from "../model";
import { iso } from "../model";

export const BACKUP_APP = "velora";
export const BACKUP_VERSION = 1;

export type BackupPayload = {
  app: typeof BACKUP_APP;
  kind: "backup";
  version: number;
  exportedAt: string;
  settings: Settings;
  categories: Category[];
  wallets: Wallet[];
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  demoData: boolean;
};

export type BackupCounts = {
  transactions: number;
  wallets: number;
  budgets: number;
  goals: number;
  categories: number;
};

export type ParseResult =
  | { ok: true; payload: BackupPayload }
  | { ok: false; message: string };

/** velora-backup-2026-12-14.json */
export const backupFileName = (date = new Date()) => `velora-backup-${iso(date)}.json`;

export function buildBackup(state: AppState): BackupPayload {
  return {
    app: BACKUP_APP,
    kind: "backup",
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    // The profile travels, the password does not: the access stays on the device.
    settings: { ...state.settings },
    categories: state.categories,
    wallets: state.wallets,
    transactions: state.transactions,
    budgets: state.budgets,
    goals: state.goals,
    demoData: state.demoData,
  };
}

export const backupCounts = (source: {
  transactions: unknown[];
  wallets: unknown[];
  budgets: unknown[];
  goals: unknown[];
  categories: unknown[];
}): BackupCounts => ({
  transactions: source.transactions.length,
  wallets: source.wallets.length,
  budgets: source.budgets.length,
  goals: source.goals.length,
  categories: source.categories.length,
});

const isObject = (value: unknown): value is Record<string, unknown> =>
  Boolean(value && typeof value === "object" && !Array.isArray(value));

const isMovement = (value: unknown): value is Transaction => {
  if (!isObject(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.date) &&
    typeof value.merchant === "string" &&
    typeof value.amount === "number" &&
    Number.isFinite(value.amount) &&
    (value.type === "expense" || value.type === "income")
  );
};

/** Read the file and say, in plain Italian, what is wrong with it. */
export function parseBackup(raw: string): ParseResult {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { ok: false, message: "Il file non si legge: non è un file di testo JSON. Non ho cambiato niente." };
  }

  if (!isObject(data)) {
    return { ok: false, message: "Il file non contiene un backup. Non ho cambiato niente." };
  }
  if (data.app !== BACKUP_APP) {
    return { ok: false, message: "Questo file non viene da VELORA. Non ho cambiato niente." };
  }
  if (Number(data.version) !== BACKUP_VERSION) {
    return { ok: false, message: "Il backup ha un formato che questa versione di VELORA non conosce. Non ho cambiato niente." };
  }

  const arrays = ["transactions", "categories", "wallets", "budgets", "goals"] as const;
  for (const key of arrays) {
    if (!Array.isArray(data[key])) {
      return { ok: false, message: "Il backup è incompleto: manca una parte dei dati. Non ho cambiato niente." };
    }
  }

  const transactions = data.transactions as unknown[];
  const broken = transactions.find((item) => !isMovement(item));
  if (broken !== undefined) {
    return { ok: false, message: "Il backup è rovinato: un movimento non ha data, importo o tipo. Non ho cambiato niente." };
  }

  const settings = { ...DEFAULT_SETTINGS, ...(isObject(data.settings) ? data.settings : {}) };

  return {
    ok: true,
    payload: {
      app: BACKUP_APP,
      kind: "backup",
      version: BACKUP_VERSION,
      exportedAt: typeof data.exportedAt === "string" ? data.exportedAt : new Date().toISOString(),
      settings,
      categories: data.categories as Category[],
      wallets: data.wallets as Wallet[],
      transactions: transactions as Transaction[],
      budgets: data.budgets as Budget[],
      goals: data.goals as Goal[],
      demoData: Boolean(data.demoData),
    },
  };
}

/** The imported file replaces the data. The local access stays as it is. */
export function applyBackup(current: AppState, payload: BackupPayload): AppState {
  const settings = { ...DEFAULT_SETTINGS, ...payload.settings };
  const wallets = migrateWallets(payload.wallets, settings.currency);
  return {
    version: 1,
    onboarded: true,
    account: current.account,
    demoData: payload.demoData,
    settings,
    categories: migrateCategories(payload.categories),
    transactions: migrateTransactions(payload.transactions).sort((a, b) =>
      a.date < b.date ? 1 : a.date > b.date ? -1 : 0,
    ),
    budgets: payload.budgets,
    goals: payload.goals,
    notifications: current.notifications,
    wallets: wallets.length ? wallets : emptyState(settings).wallets,
  };
}
