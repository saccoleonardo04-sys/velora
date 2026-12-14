import React, { useMemo, useState } from "react";
import { Badge, Button, Card, CardHead, EmptyState, PageHead, Segmented } from "../components/ui";
import { Icon } from "../components/icons";
import { CategoryTile } from "../components/category";
import { AreaChart, BarChart, Donut } from "../components/charts";
import { useRouter } from "../router";
import { useVelora } from "../store";
import {
  categoryBreakdown,
  inMonth,
  inRange,
  iso,
  lastMonths,
  linearForecast,
  monthStart,
  monthlySeries,
  savingsRate,
  totalsOf,
  topMerchants,
  transactionsInCurrency,
  weeklySpend,
} from "../model";
import { monthLabel, shortDate } from "../lib/format";

type Range = "month" | "quarter" | "year";

export default function Analytics() {
  const { state, fmt } = useVelora();
  const { navigate } = useRouter();
  const [range, setRange] = useState<Range>("quarter");
  const { categories, settings } = state;
  // One currency per chart: the main one. Nothing is converted.
  const transactions = useMemo(
    () => transactionsInCurrency(state.transactions, state.wallets, settings.currency, settings.currency),
    [state.transactions, state.wallets, settings.currency],
  );

  const from = useMemo(() => {
    if (range === "month") return iso(monthStart());
    if (range === "quarter") return iso(monthStart(-2));
    return `${new Date().getFullYear()}-01-01`;
  }, [range]);

  const scoped = useMemo(() => inRange(transactions, from, iso(new Date())), [transactions, from]);
  const totals = totalsOf(scoped);
  const breakdown = useMemo(() => categoryBreakdown(scoped, categories), [scoped, categories]);
  const series = useMemo(() => monthlySeries(transactions, range === "year" ? 12 : 6), [transactions, range]);
  const weeks = useMemo(() => weeklySpend(transactions), [transactions]);
  const merchants = useMemo(() => topMerchants(scoped, 5), [scoped]);
  const forecast = useMemo(
    () => linearForecast(series.filter((point) => point.expenses > 0).map((point) => point.expenses)),
    [series],
  );

  const previousFrom = range === "month" ? iso(monthStart(-1)) : range === "quarter" ? iso(monthStart(-5)) : `${new Date().getFullYear() - 1}-01-01`;
  const previousTo = range === "month" ? iso(new Date(monthStart().getFullYear(), monthStart().getMonth(), 0)) : range === "quarter" ? iso(monthStart(-3)) : `${new Date().getFullYear() - 1}-12-31`;
  const previousScoped = inRange(transactions, previousFrom, previousTo);
  const previousTotals = totalsOf(previousScoped);
  const expenseChange =
    previousTotals.expenses > 0 ? (totals.expenses - previousTotals.expenses) / previousTotals.expenses : null;
  const rate = savingsRate(scoped);
  const sliceColors = breakdown.slice(0, 6).map((slice) => slice.category.color);

  const hasData = scoped.length > 0;

  return (
    <div className="page">
      <PageHead
        title="Dove va il denaro"
        sub={`Solo movimenti in ${settings.currency}`}
        actions={
          <Segmented
            label="Periodo di analisi"
            value={range}
            onChange={setRange}
            options={[
              { value: "month", label: "Mese" },
              { value: "quarter", label: "3 mesi" },
              { value: "year", label: "Anno" },
            ]}
          />
        }
      />

      {!hasData ? (
        <Card>
          <EmptyState
            icon="pie"
            title="Non ci sono spese nel periodo"
            text="Le analisi si costruiscono sui movimenti. Aggiungi transazioni o cambia periodo per vedere i grafici."
            action={
              <div className="row" style={{ justifyContent: "center" }}>
                <Button variant="primary" size="sm" onClick={() => navigate("/transactions")}>
                  Vai alle transazioni
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setRange("year")}>
                  Allarga all'anno
                </Button>
              </div>
            }
          />
        </Card>
      ) : (
        <>
          <div className="grid grid-4">
            <Card className="card-tight">
              <span className="metric-label">Spese</span>
              <span className="metric-value num">{fmt(totals.expenses)}</span>
              {expenseChange !== null ? (
                <span className="tiny" style={{ color: expenseChange > 0 ? "var(--negative)" : "var(--positive)" }}>
                  {expenseChange > 0 ? "▲" : "▼"} {Math.abs(Math.round(expenseChange * 100))}% sul periodo precedente
                </span>
              ) : (
                <span className="tiny">Nessun periodo precedente da confrontare</span>
              )}
            </Card>
            <Card className="card-tight">
              <span className="metric-label">Entrate</span>
              <span className="metric-value num" style={{ color: "var(--positive)" }}>
                {fmt(totals.income)}
              </span>
              <span className="tiny">{totals.count} movimenti nel periodo</span>
            </Card>
            <Card className="card-tight">
              <span className="metric-label">Differenza</span>
              <span className="metric-value num">{fmt(totals.net, { sign: true })}</span>
              <span className="tiny">Tasso di risparmio {totals.income > 0 ? `${Math.round(rate * 100)}%` : "—"}</span>
            </Card>
            <Card className="card-tight">
              <span className="metric-label">Spesa media al giorno</span>
              <span className="metric-value num">
                {fmt(totals.expenses / Math.max(1, new Set(scoped.map((t) => t.date)).size))}
              </span>
              <span className="tiny">Calcolata sui giorni con movimenti</span>
            </Card>
          </div>

          <Card>
            <CardHead
              title="Andamento delle spese"
              sub="Entrate come seconda linea, spese come area"
              action={
                forecast !== null ? (
                  <Badge tone="blue">Previsione mese: {fmt(forecast)}</Badge>
                ) : (
                  <Badge>Previsione non disponibile</Badge>
                )
              }
            />
            <AreaChart
              ariaLabel="Spese"
              secondaryLabel="Entrate"
              points={series.map((point) => ({ label: monthLabel(point.key, settings.locale, true), value: point.expenses }))}
              secondary={series.map((point) => ({ label: point.key, value: point.income }))}
              format={(value) => fmt(value)}
              height={210}
            />
            <p className="tiny">
              La previsione è una retta calcolata sui mesi con dati. Non conosce eventi futuri, quindi va letta come tendenza.
            </p>
          </Card>

          <div className="grid grid-2">
            <Card>
              <CardHead title={range === "month" ? "Spese per settimana" : "Spese per mese"} sub="Seleziona una colonna per leggere il valore" />
              {range === "month" ? (
                <BarChart
                  ariaLabel="Spese settimanali"
                  data={weeks}
                  format={(value) => fmt(value)}
                  height={160}
                />
              ) : (
                <BarChart
                  ariaLabel="Spese mensili"
                  data={series.map((point) => ({ label: monthLabel(point.key, settings.locale, true), value: point.expenses }))}
                  format={(value) => fmt(value)}
                  height={160}
                />
              )}
              <div className="legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: "var(--ink)" }} /> Mese corrente
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: "var(--surface-3)" }} /> Altri periodi
                </span>
              </div>
            </Card>

            <Card>
              <CardHead title="Ripartizione per categoria" sub={`${breakdown.length} categorie con movimenti`} />
              <div className="row wrap" style={{ gap: 20, alignItems: "center" }}>
                <Donut
                  ariaLabel="Ripartizione delle spese per categoria"
                  slices={breakdown.map((slice) => ({ label: slice.category.name, value: slice.amount, color: slice.category.color }))}
                  center={fmt(totals.expenses, { compact: true })}
                  centerLabel="Spese"
                />
                <div className="stack-sm" style={{ flex: 1, minWidth: 180 }}>
                  {breakdown.slice(0, 5).map((slice, index) => (
                    <div key={slice.category.id} className="row-between">
                      <span className="row" style={{ gap: 8 }}>
                        <span className="legend-swatch" style={{ background: sliceColors[index] }} />
                        <span className="small" style={{ color: "var(--ink)" }}>
                          {slice.category.name}
                        </span>
                      </span>
                      <span className="small num">
                        {Math.round(slice.share * 100)}% · {fmt(slice.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>

          <div className="grid grid-2">
            <Card>
              <CardHead title="Categorie in dettaglio" sub="Ordinate per importo" action={<span className="tiny">Movimenti</span>} />
              <div className="list" style={{ margin: "0 -8px" }}>
                {breakdown.map((slice) => (
                  <button
                    key={slice.category.id}
                    type="button"
                    className="list-row"
                    onClick={() => navigate(`/transactions?category=${slice.category.id}`)}
                  >
                    <CategoryTile category={slice.category} size={34} />
                    <span>
                      <span className="row-title">{slice.category.name}</span>
                      <span className="row-meta" style={{ display: "block" }}>
                        {Math.round(slice.share * 100)}% delle spese · {slice.count} movimenti
                      </span>
                    </span>
                    <span className="amount num">{fmt(slice.amount)}</span>
                  </button>
                ))}
              </div>
            </Card>

            <div className="stack">
              <Card>
                <CardHead title="Esercenti principali" sub="Somma degli importi nel periodo" />
                <div className="stack-sm">
                  {merchants.map((merchant) => (
                    <div key={merchant.merchant} className="row-between">
                      <span className="small" style={{ color: "var(--ink)" }}>
                        {merchant.merchant}
                      </span>
                      <span className="small num">
                        {fmt(merchant.amount)} · {merchant.count}×
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card>
                <CardHead title="Cosa leggere in questi numeri" sub="Osservazioni calcolate, non consigli finanziari" />
                <div className="stack-sm">
                  {breakdown[0] ? (
                    <Insight
                      icon="pie"
                      text={`${breakdown[0].category.name} pesa il ${Math.round(breakdown[0].share * 100)}% delle spese del periodo.`}
                    />
                  ) : null}
                  {expenseChange !== null ? (
                    <Insight
                      icon="trend"
                      text={`Le spese sono ${expenseChange > 0 ? "aumentate" : "diminuite"} del ${Math.abs(Math.round(expenseChange * 100))}% rispetto al periodo precedente.`}
                    />
                  ) : (
                    <Insight icon="info" text="Non c'è un periodo precedente con dati, quindi il confronto non è possibile." />
                  )}
                  {totals.income > 0 ? (
                    <Insight icon="wallet" text={`Hai trattenuto il ${Math.round(rate * 100)}% delle entrate del periodo.`} />
                  ) : null}
                  {scoped[0] ? (
                    <Insight icon="clock" text={`Ultimo movimento: ${shortDate(scoped[0].date, settings.locale)}.`} />
                  ) : null}
                </div>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Insight({ icon, text }: { icon: "pie" | "trend" | "info" | "wallet" | "clock"; text: string }) {
  return (
    <div className="row" style={{ alignItems: "flex-start", gap: 10 }}>
      <span style={{ color: "var(--ink-3)", marginTop: 2 }}>
        <Icon name={icon} size={15} />
      </span>
      <span className="small" style={{ color: "var(--ink-2)" }}>
        {text}
      </span>
    </div>
  );
}
