import React, { useMemo } from "react";
import { Badge, Bar, Button, Card, CardHead, EmptyState, PageHead } from "../components/ui";
import { Icon, CategoryIcon } from "../components/icons";
import { AreaChart } from "../components/charts";
import { Link, useRouter } from "../router";
import { useVelora } from "../store";
import {
  budgetStatuses,
  categoryBreakdown,
  changeRatio,
  goalStatuses,
  inMonth,
  iso,
  monthStart,
  monthlySeries,
  savingsRate,
  totalsOf,
} from "../model";
import { monthLabel, shortDate } from "../lib/format";

export default function Dashboard({ onNewTransaction }: { onNewTransaction: () => void }) {
  const { state, fmt, clearDemo, loadDemo } = useVelora();
  const { navigate } = useRouter();
  const { transactions, categories, settings } = state;

  const thisKey = iso(monthStart()).slice(0, 7);
  const prevKey = iso(monthStart(-1)).slice(0, 7);
  const current = useMemo(() => totalsOf(inMonth(transactions, thisKey)), [transactions, thisKey]);
  const previous = useMemo(() => totalsOf(inMonth(transactions, prevKey)), [transactions, prevKey]);
  const all = useMemo(() => totalsOf(transactions), [transactions]);
  const series = useMemo(() => monthlySeries(transactions, 6), [transactions]);
  const budgets = useMemo(() => budgetStatuses(state.budgets, transactions, categories), [state.budgets, transactions, categories]);
  const goals = useMemo(() => goalStatuses(state.goals), [state.goals]);
  const recent = transactions.slice(0, 6);
  const expenseChange = changeRatio(current.expenses, previous.expenses);
  const rate = savingsRate(inMonth(transactions, thisKey));
  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? "Categoria";
  const categoryOf = (id: string) => categories.find((c) => c.id === id);
  const hasData = transactions.length > 0;
  const topCategory = categoryBreakdown(inMonth(transactions, thisKey), categories)[0];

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
        sub="Una vista chiara di dove sei, senza rumore."
        actions={
          <>
            <Button variant="ghost" size="sm" icon={<Icon name="list" size={15} />} onClick={() => navigate("/transactions")}>
              Movimenti
            </Button>
            <Button variant="primary" size="sm" icon={<Icon name="plus" size={15} />} onClick={onNewTransaction}>
              Aggiungi
            </Button>
          </>
        }
      />

      {state.demoData ? (
        <div className="card card-tight demo-banner" style={{ borderColor: "var(--lavender)" }}>
          <Badge tone="lav" dot>
            Dati demo
          </Badge>
          <span className="small">
            Questi numeri sono di esempio, non sono soldi veri. Le tue transazioni, se ne aggiungi, restano separate.
          </span>
          <Button variant="quiet" size="sm" onClick={clearDemo}>
            Cancella i dati demo
          </Button>
        </div>
      ) : null}

      <div className="grid grid-split">
        <section className="hero-card">
          <div className="row-between" style={{ alignItems: "flex-start" }}>
            <div>
              <span className="eyebrow">Saldo dalle transazioni</span>
              <div className="balance-value num" style={{ marginTop: 8 }}>
                {fmt(all.net)}
              </div>
              <div className="small" style={{ marginTop: 6 }}>
                Somma di {all.count} movimenti salvati su questo dispositivo
              </div>
            </div>
            <div className="row" style={{ gap: 6 }}>
              {current.net >= 0 ? <Badge tone="positive" dot>Mese positivo</Badge> : <Badge tone="negative" dot>Mese negativo</Badge>}
            </div>
          </div>

          <div className="grid grid-3" style={{ marginTop: 26, gap: 18 }}>
            <div className="metric">
              <span className="metric-label">Entrate del mese</span>
              <span className="metric-value num" style={{ color: "var(--positive)" }}>
                {fmt(current.income)}
              </span>
            </div>
            <div className="metric">
              <span className="metric-label">Spese del mese</span>
              <span className="metric-value num">{fmt(current.expenses)}</span>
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
              <span className="tiny">Differenza tra entrate e spese del mese</span>
            </div>
          </div>

          <div style={{ marginTop: 26, paddingTop: 20, borderTop: "1px solid var(--line)" }}>
            <div className="row-between">
              <span className="eyebrow">Andamento degli ultimi 6 mesi</span>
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
            <CardHead title="Questo mese in breve" sub={monthLabel(thisKey, settings.locale)} />
            <div className="stack-sm">
              <div className="row-between">
                <span className="small">Entrate</span>
                <span className="num amount income">{fmt(current.income)}</span>
              </div>
              <div className="row-between">
                <span className="small">Spese</span>
                <span className="num amount">{fmt(current.expenses)}</span>
              </div>
              <hr className="divider" />
              <div className="row-between">
                <span className="h4">Risparmiato</span>
                <span className="num h4" style={{ color: current.net >= 0 ? "var(--positive)" : "var(--negative)" }}>
                  {fmt(current.net, { sign: true })}
                </span>
              </div>
              {topCategory ? (
                <div
                  className="row"
                  style={{ gap: 10, marginTop: 6, padding: "10px 12px", background: "var(--surface-2)", borderRadius: "var(--r-md)" }}
                >
                  <span className="avatar" style={{ width: 30, height: 30, background: `${topCategory.category.color}22`, color: topCategory.category.color }}>
                    <CategoryIcon name={topCategory.category.icon} size={15} />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div className="row-meta">Categoria più alta</div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>
                      {topCategory.category.name} · {fmt(topCategory.amount)}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </Card>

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
        </div>
      </div>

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
                  <span
                    className="avatar"
                    style={{
                      background: `${categoryOf(transaction.categoryId)?.color ?? "#8E8AA8"}20`,
                      color: categoryOf(transaction.categoryId)?.color ?? "var(--ink-2)",
                    }}
                  >
                    <CategoryIcon name={categoryOf(transaction.categoryId)?.icon ?? "bag"} size={16} />
                  </span>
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
                    {fmt(transaction.amount)}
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
                      <span className="dot" style={{ color: status.category.color }} />
                      <span style={{ fontSize: 13, fontWeight: 550 }}>{status.category.name}</span>
                      {status.state === "over" ? <Badge tone="negative">Sopra</Badge> : status.state === "close" ? <Badge tone="warning">Vicino</Badge> : null}
                    </span>
                    <span className="tiny num">
                      {fmt(status.spent)} / {fmt(status.limit)}
                    </span>
                  </div>
                  <Bar
                    ratio={status.ratio}
                    tone={status.state === "over" ? "negative" : status.state === "close" ? "warning" : "positive"}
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
