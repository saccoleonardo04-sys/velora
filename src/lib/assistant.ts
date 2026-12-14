/** VELORA assistant — local, deterministic reasoning over the user's own data.
 *  No network call, no model, no invented numbers: every figure comes from a
 *  selector in model.ts. When data is missing, the assistant says so. */

import {
  AppState,
  budgetStatuses,
  categoryBreakdown,
  changeRatio,
  goalStatuses,
  inMonth,
  lastMonths,
  linearForecast,
  monthStart,
  monthlySeries,
  savingsRate,
  totalsOf,
  topMerchants,
  transactionsInCurrency,
} from "../model";
import { iso } from "../model";
import { money } from "./format";

export type Fact = { label: string; value: string; tone?: "positive" | "negative" | "neutral" };
export type Answer = {
  title: string;
  body: string;
  facts: Fact[];
  footnote?: string;
  followUps: string[];
  dataAvailable: boolean;
};

const has = (state: AppState) => state.transactions.length > 0;
const monthKey = () => iso(monthStart()).slice(0, 7);
const previousMonthKey = () => iso(monthStart(-1)).slice(0, 7);

function fmt(state: AppState, value: number, options: { compact?: boolean; sign?: boolean } = {}) {
  return money(value, state.settings.currency, options);
}

function pct(value: number) {
  return `${value > 0 ? "+" : ""}${Math.round(value * 100)}%`;
}

export function suggestionList(state: AppState): string[] {
  if (!has(state)) {
    return ["Come funziona l'assistente?", "Cosa posso fare senza dati?", "Come importo le mie spese?"];
  }
  const suggestions = [
    "Quanto ho speso questo mese?",
    "Quanto ho risparmiato?",
    "Dove spendo di più?",
    "Come vanno i budget?",
    "Come vanno gli obiettivi?",
    "Quanto spenderò il mese prossimo?",
  ];
  return suggestions;
}

function noData(state: AppState): Answer {
  return {
    title: "Non ho ancora dati da leggere",
    body:
      "L'assistente usa solo le transazioni che sono dentro VELORA. Non inventa cifre e non si collega a nessuna banca. Aggiungi una spesa o un'entrata, oppure carica i dati demo dalla dashboard, e poi torna qui.",
    facts: [],
    followUps: ["Come aggiungo una transazione?", "Come carico i dati demo?"],
    dataAvailable: false,
  };
}

export function answerQuestion(question: string, state: AppState): Answer {
  const q = question.toLowerCase().trim();
  if (!q) {
    return {
      title: "Scrivi una domanda",
      body: "Puoi chiedere, per esempio: quanto ho speso questo mese, dove spendo di più, come vanno i budget.",
      facts: [],
      followUps: suggestionList(state),
      dataAvailable: has(state),
    };
  }

  if (!has(state)) {
    if (q.includes("demo") || q.includes("esempio")) {
      return {
        title: "I dati demo sono chiaramente separati",
        body:
          "I dati demo servono solo a mostrare l'app. Ogni transazione demo ha il campo demo: true ed è segnata con il badge Demo nella lista. Puoi cancellarli tutti dalla dashboard o da Impostazioni, senza toccare i tuoi dati.",
        facts: [],
        followUps: ["Come aggiungo una transazione?"],
        dataAvailable: false,
      };
    }
    if (q.includes("import") || q.includes("csv")) {
      return {
        title: "Importazione file",
        body:
          "L'importazione da file CSV non è inclusa in questa versione. Le transazioni si inseriscono a mano, oppure con i dati demo. Il tracciato resta semplice (data, importo, categoria, nota), quindi un export futuro potrà riusare il formato.",
        facts: [],
        followUps: ["Come aggiungo una transazione?"],
        dataAvailable: false,
      };
    }
    return noData(state);
  }

  // Answers stay in the main currency: no exchange rate is invented mixed in.
  const scoped = transactionsInCurrency(
    state.transactions,
    state.wallets,
    state.settings.currency,
    state.settings.currency,
  );

  const thisMonth = monthKey();
  const prevMonth = previousMonthKey();
  const currentTx = inMonth(scoped, thisMonth);
  const previousTx = inMonth(scoped, prevMonth);
  const current = totalsOf(currentTx);
  const previous = totalsOf(previousTx);

  // Spending this month
  if (q.includes("spes") || q.includes("spend") || q.includes("uscit")) {
    const change = changeRatio(current.expenses, previous.expenses);
    return {
      title: `Spese di ${monthLabelOf(thisMonth, state)}`,
      body:
        previous.count === 0
          ? "Nel mese scorso non ci sono transazioni, quindi non posso fare un confronto."
          : change === null
            ? "Non posso calcolare la variazione: mancano dati del mese scorso."
            : `Rispetto al mese scorso le spese sono ${change >= 0 ? "salite" : "scese"} del ${Math.abs(Math.round(change * 100))}%.`,
      facts: [
        { label: "Spese del mese", value: fmt(state, current.expenses) },
        { label: "Entrate del mese", value: fmt(state, current.income) },
        { label: "Movimenti", value: String(current.count) },
        {
          label: "Variazione sul mese scorso",
          value: change === null ? "n.d." : pct(change),
          tone: change === null ? "neutral" : change > 0 ? "negative" : "positive",
        },
      ],
      followUps: ["Dove spendo di più?", "Come vanno i budget?"],
      dataAvailable: true,
    };
  }

  // Savings
  if (q.includes("risparm") || q.includes("savings") || q.includes("avanz")) {
    const rate = savingsRate(currentTx);
    const avgRate =
      lastMonths(3)
        .map((key) => savingsRate(inMonth(scoped, key)))
        .filter((r) => Number.isFinite(r))[0] ?? rate;
    return {
      title: "Quanto stai risparmiando",
      body:
        current.income === 0
          ? "Questo mese non ci sono entrate registrate, quindi non posso calcolare un tasso di risparmio."
          : `Questo mese trattieni ${Math.round(rate * 100)}% delle entrate. Il tasso usa solo le transazioni presenti in VELORA.`,
      facts: [
        { label: "Entrate", value: fmt(state, current.income) },
        { label: "Spese", value: fmt(state, current.expenses) },
        {
          label: "Differenza",
          value: fmt(state, current.net, { sign: true }),
          tone: current.net >= 0 ? "positive" : "negative",
        },
        { label: "Tasso di risparmio", value: `${Math.round(rate * 100)}%` },
      ],
      footnote: `Ultimo valore calcolato su un mese con dati: ${Math.round(avgRate * 100)}%.`,
      followUps: ["Dove spendo di più?", "Quanto spenderò il mese prossimo?"],
      dataAvailable: true,
    };
  }

  // Budgets
  if (q.includes("budget") || q.includes("limite")) {
    const statuses = budgetStatuses(state.budgets, scoped, state.categories);
    if (statuses.length === 0) {
      return {
        title: "Nessun budget impostato",
        body: "Non ci sono budget attivi, quindi non c'è niente da controllare. Puoi crearne uno nella pagina Budget.",
        facts: [],
        followUps: ["Come creo un budget?"],
        dataAvailable: true,
      };
    }
    const over = statuses.filter((s) => s.state === "over");
    const close = statuses.filter((s) => s.state === "close");
    return {
      title: "Stato dei budget",
      body:
        over.length > 0
          ? `${over.length} budget su ${statuses.length} è sopra il limite. Le categorie coinvolte sono ${over.map((s) => s.category.name).join(", ")}.`
          : close.length > 0
            ? `Nessun budget è oltre il limite. ${close.length} è vicino alla soglia dell'80%: ${close.map((s) => s.category.name).join(", ")}.`
            : `Tutti i ${statuses.length} budget sono sotto controllo.`,
      facts: statuses.map((s) => ({
        label: `${s.category.name} (${Math.round(s.ratio * 100)}%)`,
        value: `${fmt(state, s.spent)} / ${fmt(state, s.limit)}`,
        tone: s.state === "over" ? "negative" : s.state === "close" ? "neutral" : "positive",
      })),
      followUps: ["Dove spendo di più?", "Quanto ho speso questo mese?"],
      dataAvailable: true,
    };
  }

  // Goals
  if (q.includes("obiettiv") || q.includes("goal") || q.includes("risparmio programm")) {
    const goals = goalStatuses(state.goals);
    if (goals.length === 0) {
      return {
        title: "Nessun obiettivo attivo",
        body: "Non ci sono obiettivi salvati. Puoi crearne uno nella pagina Obiettivi e l'assistente userà quei numeri.",
        facts: [],
        followUps: ["Come creo un obiettivo?"],
        dataAvailable: true,
      };
    }
    return {
      title: "Stato degli obiettivi",
      body: `${goals.filter((g) => g.onTrack).length} obiettivi su ${goals.length} sono in linea con il ritmo di risparmio che hai impostato. Il calcolo usa la data obiettivo e il contributo mensile, non stime esterne.`,
      facts: goals.map((g) => ({
        label: g.goal.name,
        value: `${Math.round(g.ratio * 100)}% · ${fmt(state, g.remaining)} mancanti`,
        tone: g.onTrack ? "positive" : "neutral",
      })),
      followUps: ["Quanto risparmio ogni mese?", "Dove spendo di più?"],
      dataAvailable: true,
    };
  }

  // Forecast
  if (q.includes("prevision") || q.includes("forecast") || q.includes("prossim")) {
    const series = monthlySeries(scoped, 6);
    const base = series.filter((p) => p.expenses > 0).map((p) => p.expenses);
    const forecast = linearForecast(base);
    return {
      title: "Previsione delle spese",
      body:
        forecast === null
          ? "Servono almeno due mesi con spese registrate per calcolare una previsione."
          : "La previsione è una retta calcolata sulle spese degli ultimi mesi con dati. Non tiene conto di eventi futuri, quindi va letta come indicazione, non come certezza.",
      facts:
        forecast === null
          ? [{ label: "Mesi con dati", value: String(base.length) }]
          : [{ label: "Spese previste nel mese", value: fmt(state, forecast) }],
      footnote: "Metodo: regressione lineare semplice sui mesi disponibili.",
      followUps: ["Quanto ho speso questo mese?", "Come vanno i budget?"],
      dataAvailable: true,
    };
  }

  // Top categories
  if (
    q.includes("dove") ||
    q.includes("categor") ||
    q.includes("categor") ||
    q.includes("di piu") ||
    q.includes("più") ||
    q.includes("spendo")
  ) {
    const breakdown = categoryBreakdown(currentTx, state.categories);
    if (breakdown.length === 0) {
      return {
        title: "Nessuna spesa questo mese",
        body: "Non ci sono spese registrate nel mese corrente. Il mese scorso posso guardarlo, se vuoi.",
        facts: [],
        followUps: ["Quanto ho speso il mese scorso?", "Come vanno i budget?"],
        dataAvailable: true,
      };
    }
    const [first, second] = breakdown;
    return {
      title: `Dove vanno le tue spese — ${monthLabelOf(thisMonth, state)}`,
      body: `${first.category.name} è la categoria più pesante: ${fmt(state, first.amount)}, il ${Math.round(first.share * 100)}% delle spese del mese.${second ? ` Segue ${second.category.name} con ${fmt(state, second.amount)}.` : ""}`,
      facts: breakdown.slice(0, 5).map((slice) => ({
        label: `${slice.category.name} · ${Math.round(slice.share * 100)}%`,
        value: fmt(state, slice.amount),
      })),
      followUps: ["Come vanno i budget?", "Quanto spenderò il mese prossimo?"],
      dataAvailable: true,
    };
  }

  // Merchants
  if (q.includes("negozi") || q.includes("merchant") || q.includes("esercent")) {
    const merchants = topMerchants(currentTx, 5);
    return {
      title: "Esercenti più frequenti questo mese",
      body: merchants.length
        ? "Questi importi sommano tutte le transazioni del mese per lo stesso esercente."
        : "Non ci sono spese in questo mese.",
      facts: merchants.map((m) => ({ label: `${m.merchant} · ${m.count} movimenti`, value: fmt(state, m.amount) })),
      followUps: ["Dove spendo di più?"],
      dataAvailable: true,
    };
  }

  if (q.includes("saldo") || q.includes("balance") || q.includes("patrimon")) {
    const all = totalsOf(scoped);
    return {
      title: "Saldo ricavato dalle transazioni",
      body: "VELORA non è collegata a conti bancari: il saldo è la somma di tutte le transazioni salvate in questo browser.",
      facts: [
        { label: "Entrate totali", value: fmt(state, all.income) },
        { label: "Spese totali", value: fmt(state, all.expenses) },
        { label: "Differenza", value: fmt(state, all.net, { sign: true }), tone: all.net >= 0 ? "positive" : "negative" },
      ],
      followUps: ["Quanto ho speso questo mese?"],
      dataAvailable: true,
    };
  }

  // Fallback — declare the limit instead of inventing an answer.
  return {
    title: "Non ho una risposta per questa domanda",
    body:
      "Posso leggere spese, entrate, risparmio, budget, obiettivi, categorie, esercenti e previsioni, usando solo i dati salvati qui. Per tutto il resto non invento numeri.",
    facts: [],
    followUps: suggestionList(state),
    dataAvailable: true,
  };
}

function monthLabelOf(key: string, state: AppState): string {
  const d = new Date(key + "-01T00:00:00");
  return new Intl.DateTimeFormat(state.settings.locale === "it" ? "it-IT" : "en-US", {
    month: "long",
    year: "numeric",
  }).format(d);
}
