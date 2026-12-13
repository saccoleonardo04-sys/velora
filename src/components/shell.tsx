import React, { useEffect, useMemo, useRef, useState } from "react";
import { Icon, VeloraIcon } from "./icons";
import { Badge, Button, Dialog, IconButton } from "./ui";
import { Link, useRouter } from "../router";
import { useVelora } from "../store";
import { monthLabel } from "../lib/format";

type NavItem = { to: string; label: string; short: string; icon: "home" | "list" | "pie" | "wallet" | "target" | "sparkles" };

const PRIMARY: NavItem[] = [
  { to: "/", label: "Panoramica", short: "Home", icon: "home" },
  { to: "/transactions", label: "Transazioni", short: "Movimenti", icon: "list" },
  { to: "/analytics", label: "Analisi", short: "Analisi", icon: "pie" },
  { to: "/budgets", label: "Budget", short: "Budget", icon: "wallet" },
  { to: "/goals", label: "Obiettivi", short: "Obiettivi", icon: "target" },
  { to: "/assistant", label: "Assistente", short: "Assist.", icon: "sparkles" },
];

const isActive = (path: string, to: string) => (to === "/" ? path === "/" : path.startsWith(to));

export function Sidebar() {
  const { path } = useRouter();
  const { state } = useVelora();
  const unread = state.notifications.filter((n) => !n.read).length;

  return (
    <aside className="sidebar" aria-label="Navigazione principale">
      <Link to="/" className="brand" aria-label="VELORA, panoramica">
        <VeloraIcon size={42} />
        <div>
          <div className="brand-name">Velora</div>
          <div className="brand-tag">Your clarity.</div>
        </div>
      </Link>

      <nav className="nav">
        {PRIMARY.slice(0, 4).map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="nav-item"
            aria-current={isActive(path, item.to) ? "page" : undefined}
          >
            <Icon name={item.icon} className="nav-icon" />
            {item.label}
          </Link>
        ))}
        <span className="nav-sep" aria-hidden="true" />
        {PRIMARY.slice(4).map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="nav-item"
            aria-current={isActive(path, item.to) ? "page" : undefined}
          >
            <Icon name={item.icon} className="nav-icon" />
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="sidebar-foot">
        <div className="storage-note" title="Nessun conto, nessun server, nessun tracciamento.">
          <Icon name="lock" size={13} />
          <span>Dati solo su questo browser</span>
        </div>
        <Link
          to="/notifications"
          className="nav-item"
          aria-current={isActive(path, "/notifications") ? "page" : undefined}
        >
          <Icon name="bell" className="nav-icon" />
          Notifiche
          {unread > 0 ? <span className="nav-badge">{unread}</span> : null}
        </Link>
        <Link to="/settings" className="nav-item" aria-current={isActive(path, "/settings") ? "page" : undefined}>
          <Icon name="settings" className="nav-icon" />
          Impostazioni
        </Link>
      </div>
    </aside>
  );
}

export function TopBar({ onNewTransaction }: { onNewTransaction: () => void }) {
  const { state } = useVelora();
  const { navigate } = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const unread = state.notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const isSearch = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      if (isSearch) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header className="topbar">
        <Link to="/" className="mobile-only row" style={{ gap: 8 }} aria-label="VELORA home">
          <VeloraIcon size={30} />
          <span style={{ fontSize: 14, fontWeight: 650, letterSpacing: "0.22em" }}>VELORA</span>
        </Link>

        <button type="button" className="btn btn-ghost desktop-only" style={{ flex: 1, justifyContent: "flex-start", maxWidth: 380 }} onClick={() => setSearchOpen(true)}>
          <Icon name="search" size={16} />
          <span style={{ color: "var(--ink-3)" }}>Cerca ovunque</span>
          <span className="mono" style={{ marginLeft: "auto", color: "var(--ink-4)", fontSize: 11 }}>⌘K</span>
        </button>

        <div className="row" style={{ marginLeft: "auto", gap: 8 }}>
          <IconButton label="Cerca" className="mobile-only" bare onClick={() => setSearchOpen(true)}>
            <Icon name="search" size={19} />
          </IconButton>
          <IconButton label="Nuova transazione" className="mobile-only" bare onClick={onNewTransaction}>
            <Icon name="plus" size={20} />
          </IconButton>
          <Button
            variant="primary"
            size="sm"
            className="desktop-only"
            icon={<Icon name="plus" size={16} />}
            onClick={onNewTransaction}
          >
            Nuova transazione
          </Button>
          <IconButton label={`Notifiche${unread ? `, ${unread} non lette` : ""}`} bare onClick={() => navigate("/notifications")}>
            <span style={{ position: "relative", display: "flex" }}>
              <Icon name="bell" size={19} />
              {unread > 0 ? (
                <span
                  style={{
                    position: "absolute",
                    top: -2,
                    right: -3,
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: "var(--blue)",
                  }}
                />
              ) : null}
            </span>
          </IconButton>
          <Link to="/settings" aria-label="Profilo e impostazioni" className="avatar round" style={{ width: 34, height: 34, fontSize: 12 }}>
            {state.settings.name
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2)
              .toUpperCase() || "V"}
          </Link>
        </div>
      </header>
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

export function BottomNav() {
  const { path } = useRouter();
  const items = PRIMARY.filter((item) => ["/", "/transactions", "/analytics", "/budgets", "/assistant"].includes(item.to));
  return (
    <nav className="bottom-nav" aria-label="Navigazione principale">
      {items.map((item) => (
        <Link key={item.to} to={item.to} className="bottom-item" aria-current={isActive(path, item.to) ? "page" : undefined}>
          <Icon name={item.icon} size={21} className="nav-icon" />
          {item.short}
        </Link>
      ))}
    </nav>
  );
}

/* ---------------------------- global search ---------------------------- */

type SearchResult = { id: string; title: string; meta: string; to: string; kind: string };

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, fmt } = useVelora();
  const { navigate } = useRouter();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const catName = (id: string) => state.categories.find((c) => c.id === id)?.name ?? "Categoria";
    const out: SearchResult[] = [];
    for (const t of state.transactions) {
      const haystack = `${t.merchant} ${t.notes} ${catName(t.categoryId)} ${t.date}`.toLowerCase();
      if (haystack.includes(q)) {
        out.push({
          id: t.id,
          title: t.merchant,
          meta: `${catName(t.categoryId)} · ${t.date} · ${fmt(t.amount)}`,
          to: `/transactions/${t.id}`,
          kind: t.type === "income" ? "Entrata" : "Spesa",
        });
      }
      if (out.length >= 24) break;
    }
    for (const c of state.categories) {
      if (c.name.toLowerCase().includes(q)) {
        out.push({ id: `cat-${c.id}`, title: c.name, meta: "Categoria", to: `/transactions?category=${c.id}`, kind: "Categoria" });
      }
    }
    for (const g of state.goals) {
      if (g.name.toLowerCase().includes(q)) {
        out.push({ id: g.id, title: g.name, meta: `Obiettivo · ${fmt(g.saved)} di ${fmt(g.target)}`, to: "/goals", kind: "Obiettivo" });
      }
    }
    for (const b of state.budgets) {
      const name = catName(b.categoryId);
      if (name.toLowerCase().includes(q)) {
        out.push({ id: b.id, title: `Budget ${name}`, meta: `${fmt(b.limit)} al mese`, to: "/budgets", kind: "Budget" });
      }
    }
    return out;
  }, [query, state, fmt]);

  useEffect(() => {
    setIndex(0);
  }, [query]);

  const go = (result: SearchResult) => {
    navigate(result.to);
    onClose();
    setQuery("");
  };

  return (
    <Dialog open={open} onClose={onClose} title="Cerca in VELORA" description="Transazioni, categorie, budget e obiettivi." wide>
      <div className="field">
        <label className="sr-only" htmlFor="global-search">
          Cerca
        </label>
        <div style={{ position: "relative" }}>
          <Icon name="search" size={17} className="nav-icon" />
          <input
            id="global-search"
            ref={inputRef}
            className="input"
            style={{ paddingLeft: 38 }}
            placeholder="Es. Esselunga, viaggio, abbonamenti…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setIndex((i) => Math.min(i + 1, results.length - 1));
              }
              if (event.key === "ArrowUp") {
                event.preventDefault();
                setIndex((i) => Math.max(i - 1, 0));
              }
              if (event.key === "Enter" && results[index]) go(results[index]);
            }}
            autoComplete="off"
          />
          <span style={{ position: "absolute", left: 12, top: 12, display: "none" }}>
            <Icon name="search" />
          </span>
        </div>
      </div>

      {query.trim() === "" ? (
        <p className="small">Scrivi almeno una lettera. La ricerca guarda solo i dati salvati in questo browser.</p>
      ) : results.length === 0 ? (
        <p className="small">Nessun risultato per “{query}”.</p>
      ) : (
        <div className="list" role="listbox" aria-label="Risultati">
          {results.map((result, i) => (
            <button
              key={result.id}
              type="button"
              role="option"
              aria-selected={i === index}
              className="list-row"
              style={i === index ? { background: "var(--surface-2)" } : undefined}
              onMouseEnter={() => setIndex(i)}
              onClick={() => go(result)}
            >
              <span className="avatar">
                <Icon name={result.kind === "Obiettivo" ? "target" : result.kind === "Budget" ? "wallet" : result.kind === "Categoria" ? "grid" : "list"} size={16} />
              </span>
              <span>
                <span className="row-title">{result.title}</span>
                <span className="row-meta" style={{ display: "block" }}>
                  {result.meta}
                </span>
              </span>
              <Badge>{result.kind}</Badge>
            </button>
          ))}
        </div>
      )}
    </Dialog>
  );
}

/* ---------------------------- notification center ---------------------------- */

export function NotificationsPage() {
  const { state, markAllRead, markRead, setSettings } = useVelora();
  const unread = state.notifications.filter((n) => !n.read).length;

  return (
    <div className="page">
      <header className="page-head">
        <div className="page-title">
          <span className="eyebrow">Centro notifiche</span>
          <h1 className="h1">Notifiche</h1>
          <p className="body">Avvisi generati dai tuoi dati: budget, obiettivi e variazioni.</p>
        </div>
        <div className="row">
          <Button variant="ghost" size="sm" onClick={markAllRead} disabled={unread === 0}>
            Segna tutte come lette
          </Button>
        </div>
      </header>

      <div className="grid grid-3">
        <section className="card" style={{ gridColumn: "span 2" }}>
          <div className="card-head">
            <div>
              <div className="card-title">Recenti</div>
              <div className="card-sub">{unread} non lette</div>
            </div>
          </div>
          {state.notifications.length === 0 ? (
            <p className="small">Nessuna notifica. Creeremo un avviso quando un budget supera l'80% o un obiettivo raggiunge una tappa.</p>
          ) : (
            <div className="list">
              {state.notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  className="list-row"
                  style={{ gridTemplateColumns: "38px 1fr auto" }}
                  onClick={() => markRead(n.id)}
                >
                  <span className="avatar">
                    <Icon name={n.kind === "budget" ? "wallet" : n.kind === "goal" ? "target" : n.kind === "system" ? "info" : "sparkles"} size={16} />
                  </span>
                  <span>
                    <span className="row-title">{n.title}</span>
                    <span className="row-meta" style={{ display: "block", whiteSpace: "normal" }}>
                      {n.body}
                    </span>
                  </span>
                  <span className="row" style={{ gap: 8 }}>
                    <span className="tiny">{new Date(n.createdAt).toLocaleDateString(state.settings.locale === "it" ? "it-IT" : "en-US", { day: "numeric", month: "short" })}</span>
                    {!n.read ? <span className="dot" style={{ color: "var(--blue)" }} /> : null}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <div className="card-title">Preferenze</div>
              <div className="card-sub">Scegli cosa vuoi vedere</div>
            </div>
          </div>
          <div className="stack-sm">
            {[
              { key: "notifyBudget" as const, label: "Avvisi budget" },
              { key: "notifyGoals" as const, label: "Traguardi obiettivi" },
              { key: "notifyDigest" as const, label: "Riepilogo settimanale" },
            ].map((item) => (
              <label key={item.key} className="switch-row" style={{ cursor: "pointer" }}>
                <span className="h4">{item.label}</span>
                <span
                  className="toggle"
                  role="switch"
                  aria-checked={state.settings[item.key]}
                  aria-label={item.label}
                  tabIndex={0}
                  onClick={() => setSettings({ [item.key]: !state.settings[item.key] })}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSettings({ [item.key]: !state.settings[item.key] });
                    }
                  }}
                />
              </label>
            ))}
          </div>
          <p className="tiny">
            Gli avvisi restano nel browser. VELORA non invia email, push o messaggi a servizi esterni.
          </p>
        </section>
      </div>
    </div>
  );
}

export function monthCaption(key: string, locale: "it" | "en") {
  return monthLabel(key, locale);
}
