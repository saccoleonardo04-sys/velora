import React, { useMemo, useState } from "react";
import { Badge, Bar, Button, Card, CardHead, EmptyState, PageHead, Segmented } from "../components/ui";
import { Icon } from "../components/icons";
import { CategoryEmoji, CategoryTile } from "../components/category";
import { AreaChart, DayChart } from "../components/charts";
import { Link, useRouter } from "../router";
import { useVelora } from "../store";
import {
  budgetStatuses,
  categoryBreakdown,
  changeRatio,
  currencyTotals,
  dailySeries,
  goalStatuses,
  inMonth,
  iso,
  monthStart,
  monthlySeries,
  savingsRate,
  totalsOf,
  transactionCurrency,
  transactionsInCurrency,
  walletBalance,
} from "../model";
import { monthLabel, shortDate } from "../lib/format";
import { useAnimatedNumber } from "../lib/useAnimatedNumber";

export default function Dashboard({ onNewTransaction }: { onNewTransaction: () => void }) {
  const { state, fmt, clearDemo, loadDemo } = useVelora();
  const { navigate } = useRouter();
  const { transactions, categories, settings } = state;
  const main = settings.currency;
  // Every figure on this page is in the main currency: no invented exchange rates.
  const mainTransactions = useMemo(
    () => transactionsInCurrency(transactions, state.wallets, main, main),
    [transactions, state.wallets, main],
  );

  const thisKey = iso(monthStart()).slice(0, 7);
  const prevKey = iso(monthStart(-1)).slice(0, 7);
  const current = useMemo(() => totalsOf(inMonth(mainTransactions, thisKey)), [mainTransactions, thisKey]);
  const previous = useMemo(() => totalsOf(inMonth(mainTransactions, prevKey)), [mainTransactions, prevKey]);

  const series = useMemo(() => monthlySeries(mainTransactions, 6), [mainTransactions]);
  const [dayRange, setDayRange] = useState<"7" | "30" | "90">("30");
  const dayPoints = useMemo(() => dailySeries(mainTransactions, Number(dayRange)), [mainTransactions, dayRange]);
  const budgets = useMemo(
    () => budgetStatuses(state.budgets, mainTransactions, categories),
    [state.budgets, mainTransactions, categories],
  );
  const goals = useMemo(() => goalStatuses(state.goals), [state.goals]);
  const recent = transactions.slice(0, 6);
  const expenseChange = changeRatio(current.expenses, previous.expenses);
  const rate = savingsRate(inMonth(mainTransactions, thisKey));
  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? "Categoria";
  const categoryOf = (id: string) => categories.find((c) => c.id === id);
  const hasData = transactions.length > 0;
  const mainCategories = useMemo(
    () => categoryBreakdown(inMonth(mainTransactions, thisKey), categories).slice(0, 3),
    [mainTransactions, categories, thisKey],
  );
  const maxSpent = mainCategories[0]?.amount ?? 0;
  const walletRows = state.wallets
    .filter((wallet) => (wallet.currency ?? main) === main)
    .map((wallet) => ({
      wallet,
      balance: walletBalance(wallet, transactions, state.wallets),
    }));
  const walletsTotal = walletRows.reduce((sum, row) => sum + row.balance, 0);
  // Numbers slide to their new value instead of jumping.
  const shownTotal = useAnimatedNumber(walletsTotal);
  const shownIncome = useAnimatedNumber(current.income);
  const shownExpenses = useAnimatedNumber(current.expenses);
  const otherGroups = currencyTotals(state.wallets, transactions, main).filter((group) => group.currency !== main);

  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Buongiorno";
    if (hour < 18) return "Buon pomeriggio";
    return "Buonasera";
  })();

  return (
    <div className="page">
      <PageHead
        eyebrow={monthLabel(thisKey, settings.locale)}
        title={`${greeting}${settings.name ? `, ${settings.name.split(" ")[0]}` : ""}`}
      />

      {state.demoData ? (
        <div className="card card-tight demo-banner" style={{ borderColor: "var(--lavender)" }}>
          <Badge tone="lav" dot>
            Dati demo
          </Badge>
          <span className="small">Dati di esempio, non soldi veri.</span>
          <Button variant="quiet" size="sm" onClick={clearDemo}>
            Cancella
          </Button>
        </div>
      ) : null}

      <div className="grid grid-split">
        <section className="hero-card">
          <div className="row-between" style={{ alignItems: "flex-start" }}>
            <div>
              <span className="eyebrow">Saldo totale · {main}</span>
              <div className="balance-value num" style={{ marginTop: 8 }}>
                {fmt(shownTotal, { currency: main })}
              </div>
            </div>
            <div className="row" style={{ gap: 6 }}>
              {current.net >= 0 ? <Badge tone="positive" dot>Mese positivo</Badge> : <Badge tone="negative" dot>Mese negativo</Badge>}
            </div>
          </div>

          {walletRows.length > 1 ? (
            <div className="wallet-strip">
              {walletRows.map(({ wallet, balance }) => (
                <Link key={wallet.id} to="/wallets" className="wallet-chip">
                  <span className="wallet-dot" style={{ background: wallet.color }} />
                  <span className="wallet-chip-name">{wallet.name}</span>
                  <span className="wallet-chip-amount num">{fmt(balance, { currency: wallet.currency })}</span>
                </Link>
              ))}
            </div>
          ) : null}

          {otherGroups.length > 0 ? (
            <div className="currency-groups">
              {otherGroups.map((group) => (
                <div className="currency-row" key={group.currency}>
                  <span className="currency-badge">{group.currency}</span>
                  <span className="currency-names">{group.wallets.map((wallet) => wallet.name).join(", ")}</span>
                  <span className="num currency-amount">{fmt(group.total, { currency: group.currency })}</span>
                </div>
              ))}
              <span className="tiny">Fuori dal totale: valute diverse, nessun cambio.</span>
            </div>
          ) : null}

          <div className="grid grid-3 hero-metrics" style={{ marginTop: 26, gap: 18 }}>
            <div className="metric">
              <span className="metric-label">Entrate del mese</span>
              <span className="metric-value num" style={{ color: "var(--positive)" }}>
                {fmt(shownIncome)}
              </span>
            </div>
            <div className="metric">
              <span className="metric-label">Spese del mese</span>
              <span className="metric-value num">{fmt(shownExpenses)}</span>
              {expenseChange !== null ? (
                <span className="tiny" style={{ color: expenseChange > 0 ? "var(--negative)" : "var(--positive)" }}>
                  {expenseChange > 0 ? "▲" : "▼"} {Math.abs(Math.round(expenseChange * 100))}% sul mese scorso
                </span>
              ) : (
                <span className="tiny">Nessun confronto disponibile</span>
              )}
            </div>
            <div className="metric">
              <span className="metric-label">Tasso di risparmio</span>
              <span className="metric-value num">{current.income > 0 ? `${Math.round(rate * 100)}%` : "—"}</span>
              <span className="tiny hero-note">Differenza tra entrate e spese del mese</span>
            </div>
          </div>

          <div style={{ marginTop: 26, paddingTop: 20, borderTop: "1px solid var(--line)" }}>
            <div className="row-between">
              <span className="eyebrow">Ultimi 6 mesi</span>
              <Link to="/analytics" className="btn btn-quiet btn-sm">
                Analisi <Icon name="chevron-right" size={14} />
              </Link>
            </div>
            <AreaChart
              ariaLabel="Spese mensili"
              points={series.map((point) => ({ label: monthLabel(point.key, settings.locale, true), value: point.expenses }))}
              format={(value) => fmt(value)}
              height={150}
            />
          </div>
        </section>

        <div className="stack">
          <Card>
            <CardHead
              title="Obiettivi"
              sub={goals.length ? `${goals.filter((g) => g.onTrack).length} in linea` : "Nessun obiettivo"}
              action={
                <Link to="/goals" className="btn btn-quiet btn-sm" aria-label="Tutti gli obiettivi">
                  <Icon name="chevron-right" size={15} />
                </Link>
              }
            />
            {goals.length === 0 ? (
              <p className="small">Crea un obiettivo per dare una direzione al risparmio.</p>
            ) : (
              <div className="stack-sm">
                {goals.slice(0, 2).map((status) => (
                  <div key={status.goal.id} className="stack-sm" style={{ gap: 4 }}>
                    <div className="row-between">
                      <span className="small" style={{ color: "var(--ink)" }}>
                        {status.goal.name}
                      </span>
                      <span className="tiny num">{Math.round(status.ratio * 100)}%</span>
                    </div>
                    <Bar ratio={status.ratio} tone="lav" label={`Avanzamento ${status.goal.name}`} />
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <CardHead title="Spese principali" sub={monthLabel(thisKey, settings.locale)} />
            {mainCategories.length === 0 ? (
              <p className="small">Nessuna spesa questo mese.</p>
            ) : (
              <div className="stack-sm" style={{ gap: 12 }}>
                {mainCategories.map((item) => (
                  <div key={item.category.id} className="stack-sm" style={{ gap: 6 }}>
                    <div className="row-between">
                      <span className="row" style={{ gap: 8 }}>
                        <CategoryEmoji category={item.category} size={15} />
                        <span style={{ fontSize: 13, fontWeight: 600 }}>{item.category.name}</span>
                      </span>
                      <span className="tiny num">{fmt(item.amount)}</span>
                    </div>
                    <Bar ratio={maxSpent > 0 ? item.amount / maxSpent : 0} tone="lav" label={item.category.name} />
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      <Card className="day-card">
        <CardHead
          title="Entrate e uscite"
          sub="Tocca o trascina su un giorno"
          action={
            <Segmented
              label="Giorni mostrati"
              value={dayRange}
              onChange={setDayRange}
              options={[
                { value: "7", label: "7 giorni" },
                { value: "30", label: "30 giorni" },
                { value: "90", label: "90 giorni" },
              ]}
            />
          }
        />
        <DayChart days={dayPoints} format={(value) => fmt(value)} locale={settings.locale} />
      </Card>

      <div className="grid grid-2">
        <Card>
          <CardHead
            title="Attività recente"
            sub={hasData ? "Ultimi movimenti salvati" : "Ancora nessun movimento"}
            action={
              <Link to="/transactions" className="btn btn-quiet btn-sm">
                Vedi tutte
              </Link>
            }
          />
          {hasData ? (
            <div className="list" style={{ margin: "0 -8px" }}>
              {recent.map((transaction) => (
                <button
                  key={transaction.id}
                  type="button"
                  className="list-row"
                  onClick={() => navigate(`/transactions/${transaction.id}`)}
                >
                  <CategoryTile category={categoryOf(transaction.categoryId)} />
                  <span style={{ minWidth: 0 }}>
                    <span className="row-title">
                      <span className="truncate">{transaction.merchant}</span>
                      {transaction.demo ? <Badge tone="lav">Demo</Badge> : null}
                    </span>
                    <span className="row-meta" style={{ display: "block" }}>
                      {categoryName(transaction.categoryId)} · {shortDate(transaction.date, settings.locale)}
                    </span>
                  </span>
                  <span className={`amount num ${transaction.type === "income" ? "income" : "expense"}`}>
                    {transaction.type === "income" ? "+" : "−"}
                    {fmt(transaction.amount, { currency: transactionCurrency(transaction, state.wallets, main) })}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <EmptyState
              icon="list"
              title="Nessuna transazione"
              text="VELORA non inventa movimenti. Aggiungi la prima spesa, oppure carica i dati demo per esplorare l'app."
              action={
                <div className="row" style={{ justifyContent: "center" }}>
                  <Button variant="primary" size="sm" onClick={onNewTransaction} icon={<Icon name="plus" size={15} />}>
                    Aggiungi transazione
                  </Button>
                  <Button variant="ghost" size="sm" onClick={loadDemo}>
                    Carica dati demo
                  </Button>
                </div>
              }
            />
          )}
        </Card>

        <Card>
          <CardHead
            title="Budget"
            sub={budgets.length ? "Mese corrente" : "Nessun budget attivo"}
            action={
              <Link to="/budgets" className="btn btn-quiet btn-sm">
                Gestisci
              </Link>
            }
          />
          {budgets.length === 0 ? (
            <EmptyState
              icon="wallet"
              title="Nessun budget"
              text="Un budget per categoria mostra subito dove il mese sta andando fuori strada."
              action={
                <Button variant="ghost" size="sm" onClick={() => navigate("/budgets")}>
                  Crea il primo budget
                </Button>
              }
            />
          ) : (
            <div className="stack-sm">
              {budgets.slice(0, 4).map((status) => (
                <div key={status.budget.id} className="stack-sm" style={{ gap: 6 }}>
                  <div className="row-between">
                    <span className="row" style={{ gap: 8 }}>
                      <CategoryEmoji category={status.category} size={15} />
                      <span style={{ fontSize: 13, fontWeight: 550 }}>{status.category.name}</span>
                      {status.state === "over" ? <Badge tone="negative">Sopra</Badge> : status.state === "close" ? <Badge tone="warning">Vicino</Badge> : null}
                    </span>
                    <span className="tiny num">
                      {fmt(status.spent)} / {fmt(status.limit)}
                    </span>
                  </div>
                  <Bar
                    ratio={status.ratio}
                    tone={status.state === "over" ? "negative" : status.state === "close" ? "warning" : "lav"}
                    label={`Budget ${status.category.name}`}
                  />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
