import React, { useMemo, useState } from "react";
import { Button, Card, Dialog, Field, PageHead } from "../components/ui";
import { Icon } from "../components/icons";
import { useVelora } from "../store";
import {
  WALLET_KINDS,
  currencyTotals,
  transactionsOfWallet,
  walletBalance,
  walletKindOf,
  type Wallet,
  type WalletKind,
} from "../model";
import { CURRENCIES, currencyLabel, parseAmount, type Currency } from "../lib/format";

export default function Wallets() {
  const { state, fmt, addWallet, updateWallet, deleteWallet, toast } = useVelora();
  const { wallets, transactions, settings } = state;
  const main = settings.currency;

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [kind, setKind] = useState<WalletKind>("checking");
  const [currency, setCurrency] = useState<Currency>(main);
  const [opening, setOpening] = useState("");
  const [error, setError] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [pendingCurrency, setPendingCurrency] = useState<Currency | null>(null);

  const rows = useMemo(
    () =>
      wallets.map((wallet) => ({
        wallet,
        balance: walletBalance(wallet, transactions, wallets),
        count: transactionsOfWallet(transactions, wallets, wallet.id).length,
      })),
    [wallets, transactions],
  );

  const groups = useMemo(() => currencyTotals(wallets, transactions, main), [wallets, transactions, main]);
  const mainGroup = groups.find((group) => group.currency === main);
  const otherGroups = groups.filter((group) => group.currency !== main);
  const editingWallet = editingId ? wallets.find((wallet) => wallet.id === editingId) : undefined;
  const editingCount = editingWallet ? transactionsOfWallet(transactions, wallets, editingWallet.id).length : 0;

  const openEditor = (wallet?: Wallet) => {
    if (wallet) {
      setEditingId(wallet.id);
      setName(wallet.name);
      setKind(wallet.kind);
      setCurrency(wallet.currency ?? main);
      setOpening(wallet.opening ? String(wallet.opening).replace(".", ",") : "");
    } else {
      setEditingId(null);
      setName("");
      setKind("checking");
      setCurrency(main);
      setOpening("");
    }
    setError("");
    setEditorOpen(true);
  };

  const save = (nextCurrency: Currency) => {
    const value = opening.trim() ? parseAmount(opening, settings.locale) : 0;
    if (value === null) return;
    if (editingId) {
      updateWallet(editingId, { name, kind, currency: nextCurrency, opening: value });
      toast("Portafoglio aggiornato");
    } else {
      addWallet({ name, kind, currency: nextCurrency, opening: value });
      toast("Portafoglio creato");
    }
    setPendingCurrency(null);
    setEditorOpen(false);
  };

  const submit = () => {
    if (name.trim().length < 2) return setError("Dai un nome al portafoglio.");
    const value = opening.trim() ? parseAmount(opening, settings.locale) : 0;
    if (value === null) return setError("Scrivi un saldo di partenza valido, oppure lascia vuoto.");
    // Money already written in one currency never changes silently.
    if (editingWallet && currency !== editingWallet.currency && editingCount > 0) {
      setPendingCurrency(currency);
      return;
    }
    save(currency);
  };

  const remove = () => {
    if (!deleteId) return;
    const ok = deleteWallet(deleteId);
    setDeleteId(null);
    toast(ok ? "Portafoglio eliminato" : "Muovi prima i movimenti su un altro portafoglio", ok ? "success" : "error");
  };

  return (
    <div className="page">
      <PageHead
        title="Portafogli"
        actions={
          <Button variant="primary" size="sm" icon={<Icon name="plus" size={15} />} onClick={() => openEditor()}>
            Nuovo
          </Button>
        }
      />

      <Card className="card-tight">
        <span className="metric-label">Totale in valuta principale</span>
        <span className="balance-value num" style={{ fontSize: 36 }}>
          {fmt(mainGroup?.total ?? 0, { currency: main })}
        </span>
        <span className="tiny">
          {wallets.length === 1 ? "Un portafoglio" : `${wallets.length} portafogli`} · saldo di partenza più movimenti ·{" "}
          {currencyLabel(main)}
        </span>

        {otherGroups.length > 0 ? (
          <div className="currency-groups">
            {otherGroups.map((group) => (
              <div className="currency-row" key={group.currency}>
                <span className="currency-badge">{group.currency}</span>
                <span className="currency-names">{group.wallets.map((wallet) => wallet.name).join(", ")}</span>
                <span className="num currency-amount">{fmt(group.total, { currency: group.currency })}</span>
              </div>
            ))}
            <span className="tiny">Valute diverse: nessun cambio, ogni totale resta nella sua valuta.</span>
          </div>
        ) : null}
      </Card>

      <div className="grid grid-2">
        {rows.map(({ wallet, balance, count }) => {
          const meta = walletKindOf(wallet.kind);
          return (
            <Card key={wallet.id}>
              <div className="row-between" style={{ alignItems: "flex-start" }}>
                <div className="row" style={{ gap: 12 }}>
                  <span className="avatar" style={{ background: `${wallet.color}1f`, color: wallet.color }}>
                    <Icon name={meta.icon as never} size={18} />
                  </span>
                  <div>
                    <div className="card-title">{wallet.name}</div>
                    <div className="card-sub">
                      {meta.label} · {count === 1 ? "1 movimento" : `${count} movimenti`} · {wallet.currency}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="icon-btn bare"
                  aria-label={`Modifica ${wallet.name}`}
                  onClick={() => openEditor(wallet)}
                >
                  <Icon name="edit" size={16} />
                </button>
              </div>

              <div className="row-between">
                <span className="metric-label">Saldo</span>
                <span className="metric-value num" style={{ fontSize: 24 }}>
                  {fmt(balance, { currency: wallet.currency })}
                </span>
              </div>
            </Card>
          );
        })}
      </div>

      <Dialog
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editingId ? "Modifica portafoglio" : "Nuovo portafoglio"}
        description="Un conto, i contanti, una carta o un salvadanaio. Ognuno ha il suo saldo e la sua valuta."
        footer={
          <>
            {editingId && wallets.length > 1 ? (
              <Button
                variant="danger"
                onClick={() => {
                  setDeleteId(editingId);
                  setEditorOpen(false);
                }}
              >
                Elimina
              </Button>
            ) : null}
            <Button variant="quiet" onClick={() => setEditorOpen(false)}>
              Annulla
            </Button>
            <Button variant="primary" onClick={submit}>
              {editingId ? "Salva" : "Crea"}
            </Button>
          </>
        }
      >
        <div className="stack">
          <Field label="Nome" htmlFor="wallet-name" error={error}>
            <input
              id="wallet-name"
              className="input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Conto in banca, Portafoglio, Vacanze…"
              autoComplete="off"
            />
          </Field>

          <div className="grid grid-2">
            <Field label="Tipo" htmlFor="wallet-kind">
              <select id="wallet-kind" className="select" value={kind} onChange={(event) => setKind(event.target.value as WalletKind)}>
                {WALLET_KINDS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Valuta" htmlFor="wallet-currency">
              <select
                id="wallet-currency"
                className="select"
                value={currency}
                onChange={(event) => setCurrency(event.target.value as Currency)}
              >
                {CURRENCIES.map((item) => (
                  <option key={item.code} value={item.code}>
                    {currencyLabel(item.code)} — {item.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field
            label={`Saldo di partenza${currency !== main ? ` (${currency})` : ""}`}
            htmlFor="wallet-opening"
            hint="Quanti soldi ci sono già, nella valuta del portafoglio. Puoi lasciare vuoto."
          >
            <input
              id="wallet-opening"
              className="input"
              inputMode="decimal"
              value={opening}
              onChange={(event) => setOpening(event.target.value)}
              placeholder="0,00"
            />
          </Field>

          {currency !== main ? (
            <div className="row" style={{ gap: 8, padding: "10px 12px", background: "var(--lavender-soft)", borderRadius: "var(--r-sm)" }}>
              <Icon name="info" size={15} />
              <span className="small">
                Questo portafoglio è in {currencyLabel(currency)}. I suoi importi restano in {currency}: il totale generale mostra solo{" "}
                {main}.
              </span>
            </div>
          ) : null}
        </div>
      </Dialog>

      <Dialog
        open={pendingCurrency !== null}
        onClose={() => setPendingCurrency(null)}
        title="Cambiare la valuta?"
        description="Questo portafoglio ha già dei movimenti."
        footer={
          <>
            <Button variant="quiet" onClick={() => setPendingCurrency(null)}>
              Annulla
            </Button>
            <Button variant="primary" onClick={() => pendingCurrency && save(pendingCurrency)}>
              Cambia valuta
            </Button>
          </>
        }
      >
        <p className="small">
          <strong>{editingWallet?.name}</strong> ha {editingCount === 1 ? "1 movimento" : `${editingCount} movimenti`} in{" "}
          {editingWallet?.currency}. Se passi a {pendingCurrency}, i numeri restano gli stessi e cambia solo la valuta: VELORA non applica
          nessun cambio.
        </p>
        <p className="tiny">Esempio: una spesa di 12,50 diventa 12,50 {pendingCurrency}, non un importo convertito.</p>
      </Dialog>

      <Dialog
        open={deleteId !== null}
        onClose={() => setDeleteId(null)}
        title="Eliminare il portafoglio?"
        description="Puoi eliminarlo solo se non ha movimenti. I movimenti non vengono cancellati."
        footer={
          <>
            <Button variant="quiet" onClick={() => setDeleteId(null)}>
              Annulla
            </Button>
            <Button variant="danger" onClick={remove}>
              Elimina
            </Button>
          </>
        }
      >
        <p className="small">Se il portafoglio ha movimenti, spostali prima su un altro portafoglio.</p>
      </Dialog>
    </div>
  );
}
