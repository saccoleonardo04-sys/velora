import React, { useEffect, useMemo, useState } from "react";
import { Badge, Button, Card, EmptyState, PageHead, Segmented } from "../components/ui";
import { Icon } from "../components/icons";
import { CategoryTile } from "../components/category";
import { useRouter } from "../router";
import { useVelora } from "../store";
import { Transaction, iso, monthStart, totalsOf, walletOf } from "../model";
import { shortDate, type Currency } from "../lib/format";

type Range = "month" | "quarter" | "year" | "all";
type Sort = "date" | "amount-desc" | "amount-asc";
const PAGE_SIZE = 12;

export default function Transactions({ onNewTransaction }: { onNewTransaction: () => void }) {
  const { state, fmt, currencyOf } = useVelora();
  const { navigate } = useRouter();
  const { transactions, categories, settings } = state;

  const [query, setQuery] = useState("");
  const [type, setType] = useState<"all" | "expense" | "income">("all");
  const [category, setCategory] = useState<string>("all");
  const [wallet, setWallet] = useState<string>("all");
  const [range, setRange] = useState<Range>("quarter");
  const [sort, setSort] = useState<Sort>("date");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get("category");
    if (fromQuery) setCategory(fromQuery);
  }, []);

  useEffect(() => {
    setPage(1);
  }, [query, type, category, wallet, range, sort]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let from = "0000-00-00";
    if (range === "month") from = iso(monthStart());
    if (range === "quarter") from = iso(monthStart(-2));
    if (range === "year") from = `${new Date().getFullYear()}-01-01`;

    const list = transactions.filter((transaction) => {
      if (transaction.date < from) return false;
      if (type !== "all" && transaction.type !== type) return false;
      if (category !== "all" && transaction.categoryId !== category) return false;
      if (wallet !== "all" && (walletOf(transaction, state.wallets)?.id ?? "") !== wallet) return false;
      if (!q) return true;
      const cat = categories.find((c) => c.id === transaction.categoryId)?.name ?? "";
      return `${transaction.merchant} ${transaction.notes} ${cat} ${transaction.method}`.toLowerCase().includes(q);
    });

    const sorted = [...list];
    if (sort === "date") sorted.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    if (sort === "amount-desc") sorted.sort((a, b) => b.amount - a.amount);
    if (sort === "amount-asc") sorted.sort((a, b) => a.amount - b.amount);
    return sorted;
  }, [transactions, categories, state.wallets, query, type, category, wallet, range, sort]);

  const perCurrency = useMemo(() => {
    const map = new Map<Currency, Transaction[]>();
    for (const transaction of filtered) {
      const currency = currencyOf(transaction);
      const list = map.get(currency) ?? [];
      list.push(transaction);
      map.set(currency, list);
    }
    return [...map.entries()].map(([currency, list]) => ({ currency, totals: totalsOf(list) }));
  }, [filtered, currencyOf]);
  const mainTotals = perCurrency.find((group) => group.currency === settings.currency)?.totals ?? null;
  const otherTotals = perCurrency.filter((group) => group.currency !== settings.currency);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const categoryOf = (id: string) => categories.find((c) => c.id === id);
  const hasAny = transactions.length > 0;

  return (
    <div className="page">
      <PageHead
        title="Movimenti"
        actions={
          <Button variant="ghost" size="sm" className="desktop-only" icon={<Icon name="plus" size={15} />} onClick={onNewTransaction}>
            Nuova spesa
          </Button>
        }
      />

      <Card className="card-tight">
        <div className="row wrap" style={{ gap: 10 }}>
          <div style={{ position: "relative", flex: "1 1 240px" }}>
            <span style={{ position: "absolute", left: 12, top: 12, color: "var(--ink-3)" }}>
              <Icon name="search" size={16} />
            </span>
            <label className="sr-only" htmlFor="tx-search">
              Cerca transazioni
            </label>
            <input
              id="tx-search"
              className="input"
              style={{ paddingLeft: 36 }}
              placeholder="Cerca esercente, nota, categoria…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <Segmented
            label="Tipo"
            value={type}
            onChange={setType}
            options={[
              { value: "all", label: "Tutte" },
              { value: "expense", label: "Spese" },
              { value: "income", label: "Entrate" },
            ]}
          />
          <label className="sr-only" htmlFor="tx-cat">
            Categoria
          </label>
          <select id="tx-cat" className="select" style={{ flex: "1 1 40%", minWidth: 140 }} value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="all">Categorie</option>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.emoji} {item.name}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="tx-wallet-filter">
            Portafoglio
          </label>
          <select
            id="tx-wallet-filter"
            className="select"
            style={{ flex: "1 1 40%", minWidth: 140 }}
            value={wallet}
            onChange={(event) => setWallet(event.target.value)}
          >
            <option value="all">Portafogli</option>
            {state.wallets.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} · {item.currency}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="tx-range">
            Periodo
          </label>
          <select id="tx-range" className="select" style={{ flex: "1 1 40%", minWidth: 140 }} value={range} onChange={(event) => setRange(event.target.value as Range)}>
            <option value="month">Questo mese</option>
            <option value="quarter">Ultimi 3 mesi</option>
            <option value="year">Quest'anno</option>
            <option value="all">Tutto</option>
          </select>
          <label className="sr-only" htmlFor="tx-sort">
            Ordina
          </label>
          <select id="tx-sort" className="select" style={{ flex: "1 1 40%", minWidth: 140 }} value={sort} onChange={(event) => setSort(event.target.value as Sort)}>
            <option value="date">Data, più recenti</option>
            <option value="amount-desc">Importo, dal più alto</option>
            <option value="amount-asc">Importo, dal più basso</option>
          </select>
        </div>

        <div className="row-between" style={{ borderTop: "1px solid var(--line)", paddingTop: 12 }}>
          <span className="small">
            {filtered.length} transazioni
            {mainTotals ? ` · spese ${fmt(mainTotals.expenses, { currency: settings.currency })} · entrate ${fmt(mainTotals.income, { currency: settings.currency })}` : ""}
            {otherTotals.length > 0
              ? ` · fuori dal totale: ${otherTotals.map((group) => group.currency).join(", ")}`
              : ""}
          </span>
          {(query || type !== "all" || category !== "all" || wallet !== "all" || range !== "quarter") && (
            <Button
              variant="quiet"
              size="sm"
              onClick={() => {
                setQuery("");
                setType("all");
                setCategory("all");
                setWallet("all");
                setRange("quarter");
              }}
            >
              Azzera filtri
            </Button>
          )}
        </div>
      </Card>

      <Card className="card-flush">
        {!hasAny ? (
          <EmptyState
            icon="list"
            title="La tua lista è vuota"
            text="Ogni movimento che aggiungi compare qui. Non colleghiamo conti bancari: l'inserimento è manuale e resta sul dispositivo."
            action={
              <Button variant="primary" size="sm" onClick={onNewTransaction} icon={<Icon name="plus" size={15} />}>
                Aggiungi la prima transazione
              </Button>
            }
          />
        ) : visible.length === 0 ? (
          <EmptyState
            icon="search"
            title="Nessun risultato"
            text="Nessuna transazione corrisponde ai filtri scelti. Prova un altro periodo o azzera i filtri."
            action={
              <Button variant="ghost" size="sm" onClick={() => { setQuery(""); setType("all"); setCategory("all"); setRange("all"); }}>
                Mostra tutto
              </Button>
            }
          />
        ) : (
          <div style={{ padding: "var(--s2)" }}>
            {visible.map((transaction) => (
              <Row key={transaction.id} transaction={transaction} onOpen={() => navigate(`/transactions/${transaction.id}`)} />
            ))}
          </div>
        )}

        {filtered.length > PAGE_SIZE ? (
          <div className="row-between" style={{ padding: "var(--s3) var(--s4)", borderTop: "1px solid var(--line)" }}>
            <span className="tiny">
              Pagina {page} di {pages}
            </span>
            <div className="row">
              <Button variant="ghost" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
                Precedente
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page === pages}>
                Successiva
              </Button>
            </div>
          </div>
        ) : null}
      </Card>

      {hasAny ? (
        <p className="tiny">
          Il grassetto indica il valore; il segno meno è una spesa, il segno più un'entrata. Le transazioni con badge Demo si cancellano da
          Impostazioni → Dati.
        </p>
      ) : null}
    </div>
  );

  function Row({ transaction, onOpen }: { transaction: Transaction; onOpen: () => void }) {
    const cat = categoryOf(transaction.categoryId);
    return (
      <button type="button" className="list-row" onClick={onOpen}>
        <CategoryTile category={cat} />
        <span style={{ minWidth: 0 }}>
          <span className="row-title">
            <span className="truncate">{transaction.merchant}</span>
            {transaction.demo ? <Badge tone="lav">Demo</Badge> : null}
          </span>
          <span className="row-meta" style={{ display: "block" }}>
            {cat?.name ?? "Categoria"} · {walletOf(transaction, state.wallets)?.name ?? "—"} ·{" "}
            {shortDate(transaction.date, settings.locale)}
          </span>
        </span>
        <span className={`amount num ${transaction.type === "income" ? "income" : "expense"}`}>
          {transaction.type === "income" ? "+" : "−"}
          {fmt(transaction.amount, { currency: currencyOf(transaction) })}
        </span>
      </button>
    );
  }
}
