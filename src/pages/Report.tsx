import React, { useEffect, useMemo, useRef, useState } from "react";
import { Button, Card, CardHead, Field, PageHead } from "../components/ui";
import { Icon } from "../components/icons";
import { ReportPages } from "../components/report";
import { useVelora } from "../store";
import { iso, monthStart } from "../model";
import { buildReport, reportLongDate, type ReportData } from "../lib/report";

/** A4 at 96 dpi: the preview is scaled to the screen, the print keeps the real size. */
const PAGE_PX = 793.7;

export default function Report() {
  const { state } = useVelora();
  const { settings } = state;
  const today = iso(new Date());
  const [from, setFrom] = useState(iso(monthStart()));
  const [to, setTo] = useState(today);
  const [chosen, setChosen] = useState<string[]>(() => state.wallets.map((wallet) => wallet.id));
  const [data, setData] = useState<ReportData | null>(null);
  const [scale, setScale] = useState(1);
  const previewRef = useRef<HTMLDivElement>(null);

  const allWallets = state.wallets.map((wallet) => wallet.id);
  const selectedWallets = state.wallets.filter((wallet) => chosen.includes(wallet.id));
  const invalid = !from || !to || from > to;

  // Same rule as the app: a movement without a wallet belongs to the first one.
  const ownerOf = (transaction: { walletId?: string }) => {
    const id = transaction.walletId ?? state.wallets[0]?.id;
    return state.wallets.some((wallet) => wallet.id === id) ? id : state.wallets[0]?.id;
  };

  const count = useMemo(
    () =>
      state.transactions.filter(
        (transaction) => transaction.date >= from && transaction.date <= to && chosen.includes(ownerOf(transaction) ?? ""),
      ).length,
    [state.transactions, state.wallets, from, to, chosen],
  );

  // Fit the A4 page to the width of the screen.
  useEffect(() => {
    const el = previewRef.current;
    if (!el || !data) return;
    const fit = () => setScale(Math.min(1, el.clientWidth / PAGE_PX));
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [data]);

  const preset = (kind: "month" | "last" | "year" | "all") => {
    if (kind === "month") {
      setFrom(iso(monthStart()));
      setTo(today);
    } else if (kind === "last") {
      const start = monthStart(-1);
      setFrom(iso(start));
      setTo(iso(new Date(start.getFullYear(), start.getMonth() + 1, 0)));
    } else if (kind === "year") {
      setFrom(`${new Date().getFullYear()}-01-01`);
      setTo(today);
    } else {
      const first = state.transactions.reduce<string | null>(
        (min, transaction) => (min === null || transaction.date < min ? transaction.date : min),
        null,
      );
      setFrom(first ?? today);
      setTo(today);
    }
  };

  const generate = () => {
    setData(
      buildReport({
        transactions: state.transactions,
        wallets: selectedWallets,
        allWallets: state.wallets,
        categories: state.categories,
        from,
        to,
        locale: settings.locale,
        created: new Date(),
        main: settings.currency,
      }),
    );
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  return (
    <div className="page report-screen">
      <PageHead title="Report PDF" sub="Un riepilogo da stampare o salvare" />

      {data ? (
        <>
          <div className="report-toolbar">
            <Button variant="primary" icon={<Icon name="download" size={16} />} onClick={() => window.print()}>
              Stampa o salva PDF
            </Button>
            <Button variant="ghost" onClick={() => setData(null)}>
              Modifica
            </Button>
          </div>
          <p className="tiny">
            Nel dialogo di stampa scegli il formato A4 e “Salva come PDF”. {data.count === 1 ? "1 movimento" : `${data.count} movimenti`} dal{" "}
            {reportLongDate(data.from, settings.locale)} al {reportLongDate(data.to, settings.locale)}.
          </p>
          <div className="report-preview" ref={previewRef} style={{ ["--report-scale" as string]: scale }}>
            <ReportPages data={data} locale={settings.locale} />
          </div>
        </>
      ) : (
        <>
          <Card>
            <CardHead title="Periodo" sub="Scegli le date o usa una scorciatoia" />
            <div className="row wrap" style={{ gap: 8 }}>
              <Button size="sm" variant="ghost" onClick={() => preset("month")}>
                Questo mese
              </Button>
              <Button size="sm" variant="ghost" onClick={() => preset("last")}>
                Mese scorso
              </Button>
              <Button size="sm" variant="ghost" onClick={() => preset("year")}>
                Quest'anno
              </Button>
              <Button size="sm" variant="ghost" onClick={() => preset("all")}>
                Tutto
              </Button>
            </div>
            <div className="grid grid-2">
              <Field label="Dal" htmlFor="report-from">
                <input
                  id="report-from"
                  type="date"
                  className="input"
                  value={from}
                  max={to || undefined}
                  onChange={(event) => setFrom(event.target.value)}
                />
              </Field>
              <Field label="Al" htmlFor="report-to">
                <input
                  id="report-to"
                  type="date"
                  className="input"
                  value={to}
                  min={from || undefined}
                  onChange={(event) => setTo(event.target.value)}
                />
              </Field>
            </div>
            {invalid ? <p className="tiny" style={{ color: "var(--negative)" }}>La data di inizio deve venire prima di quella di fine.</p> : null}
          </Card>

          <Card>
            <CardHead title="Portafogli" sub="Tutti sono già scelti" />
            <div className="row wrap" style={{ gap: 8 }}>
              {state.wallets.map((wallet) => {
                const active = chosen.includes(wallet.id);
                return (
                  <button
                    key={wallet.id}
                    type="button"
                    className="chip"
                    aria-pressed={active}
                    onClick={() =>
                      setChosen((current) =>
                        current.includes(wallet.id) ? current.filter((id) => id !== wallet.id) : [...current, wallet.id],
                      )
                    }
                  >
                    <span className="wallet-dot" style={{ background: wallet.color }} />
                    {wallet.name} · {wallet.currency}
                  </button>
                );
              })}
            </div>
            <div className="row" style={{ gap: 8 }}>
              <Button size="sm" variant="quiet" onClick={() => setChosen(allWallets)}>
                Tutti
              </Button>
              <Button size="sm" variant="quiet" onClick={() => setChosen([])}>
                Nessuno
              </Button>
            </div>
            <p className="tiny">
              {selectedWallets.length === 0
                ? "Scegli almeno un portafoglio."
                : count === 1
                  ? "1 movimento nel periodo scelto."
                  : `${count} movimenti nel periodo scelto.`}
            </p>
          </Card>

          <div className="row" style={{ gap: 10 }}>
            <Button variant="primary" disabled={invalid || selectedWallets.length === 0} onClick={generate}>
              Genera report
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
