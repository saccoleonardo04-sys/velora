import React, { useEffect, useMemo, useState } from "react";
import { Button, Dialog, Field, Segmented } from "../components/ui";
import { Icon } from "../components/icons";
import { useVelora, type NewTransaction } from "../store";
import { fallbackCategoryId, today, type Transaction, type TxnType } from "../model";
import { CategoryPicker, NewCategoryDialog } from "../components/category";
import { currencyLabel, parseAmount } from "../lib/format";

const METHODS: { value: NewTransaction["method"]; label: string }[] = [
  { value: "card", label: "Carta" },
  { value: "cash", label: "Contanti" },
  { value: "transfer", label: "Bonifico" },
  { value: "direct debit", label: "Addebito diretto" },
];

const EMPTY: NewTransaction = {
  merchant: "",
  amount: 0,
  type: "expense",
  categoryId: "groceries",
  walletId: "",
  date: today(),
  method: "card",
  notes: "",
};

export default function TransactionForm({
  open,
  onClose,
  editing,
  defaultType = "expense",
}: {
  open: boolean;
  onClose: () => void;
  editing?: Transaction | null;
  defaultType?: TxnType;
}) {
  const { state, addTransaction, updateTransaction, toast } = useVelora();
  const [merchant, setMerchant] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<TxnType>(defaultType);
  const [categoryId, setCategoryId] = useState("groceries");
  const [walletId, setWalletId] = useState("");
  const [date, setDate] = useState(today());
  const [method, setMethod] = useState<NewTransaction["method"]>("card");
  const [notes, setNotes] = useState("");
  const [touched, setTouched] = useState(false);
  const [newCategoryOpen, setNewCategoryOpen] = useState(false);

  /** The category used most for this side of the ledger, so one tap is enough. */
  const mostUsed = (kind: TxnType) => {
    const counts = new Map<string, number>();
    for (const transaction of state.transactions) {
      if (transaction.type !== kind) continue;
      counts.set(transaction.categoryId, (counts.get(transaction.categoryId) ?? 0) + 1);
    }
    const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]);
    const known = ranked.find(([id]) => state.categories.some((category) => category.id === id));
    return known?.[0] ?? fallbackCategoryId(kind);
  };

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setMerchant(editing.merchant);
      setAmount(String(editing.amount).replace(".", ","));
      setType(editing.type);
      setCategoryId(editing.categoryId);
      setWalletId(editing.walletId ?? state.wallets[0]?.id ?? "");
      setDate(editing.date);
      setMethod(editing.method);
      setNotes(editing.notes);
    } else {
      setMerchant(EMPTY.merchant);
      setAmount("");
      setType(defaultType);
      setMethod("card");
      setNotes("");
      setDate(today());
      setCategoryId(mostUsed(defaultType));
      // Start from the wallet of the last movement, then the first wallet.
      const recent = state.transactions[0]?.walletId;
      setWalletId(recent ?? state.wallets[0]?.id ?? "");
    }
    setTouched(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing?.id, defaultType]);

  const categories = useMemo(() => state.categories.filter((c) => c.kind === type), [state.categories, type]);
  const parsedAmount = parseAmount(amount, state.settings.locale);
  // The amount belongs to the wallet: its currency, its format. No conversion.
  const wallet = state.wallets.find((item) => item.id === walletId) ?? state.wallets[0];
  const currency = wallet?.currency ?? state.settings.currency;

  const errors = {
    merchant: merchant.trim().length < 2 ? "Scrivi il nome dell'esercente o la descrizione." : "",
    amount: parsedAmount === null || parsedAmount <= 0 ? "Inserisci un importo maggiore di zero." : "",
    date: !/^\d{4}-\d{2}-\d{2}$/.test(date) ? "Scegli una data valida." : "",
  };
  const hasErrors = Boolean(errors.merchant || errors.amount || errors.date);

  const submit = () => {
    setTouched(true);
    if (hasErrors || parsedAmount === null) return;
    const payload: NewTransaction = {
      merchant: merchant.trim(),
      amount: parsedAmount,
      type,
      categoryId,
      walletId,
      date,
      method,
      notes: notes.trim(),
    };
    if (editing) {
      updateTransaction(editing.id, payload);
      toast("Transazione aggiornata");
    } else {
      addTransaction(payload);
      toast("Transazione salvata");
    }
    onClose();
  };

  return (
    <>
    <Dialog
      open={open}
      onClose={onClose}
      title={editing ? "Modifica transazione" : "Nuova transazione"}
      description={editing ? "Le modifiche restano solo su questo dispositivo." : "Inserimento manuale. Nessun collegamento bancario."}
      footer={
        <>
          <Button variant="quiet" onClick={onClose}>
            Annulla
          </Button>
          <Button variant="primary" onClick={submit}>
            {editing ? "Salva modifiche" : "Salva transazione"}
          </Button>
        </>
      }
    >
      <div className="stack">
        <Segmented
          label="Tipo di transazione"
          value={type}
          onChange={(next) => {
            setType(next);
            setCategoryId(mostUsed(next));
          }}
          options={[
            { value: "expense", label: "Spesa" },
            { value: "income", label: "Entrata" },
          ]}
        />

        <Field label="Esercente o descrizione" htmlFor="tx-merchant" error={touched ? errors.merchant : ""}>
          <input
            id="tx-merchant"
            className="input"
            value={merchant}
            onChange={(event) => setMerchant(event.target.value)}
            placeholder={type === "expense" ? "Esselunga" : "Stipendio"}
            aria-invalid={touched && Boolean(errors.merchant)}
            autoComplete="off"
          />
        </Field>

        <div className="grid grid-2">
          <Field
            label={`Importo (${currency})`}
            htmlFor="tx-amount"
            error={touched ? errors.amount : ""}
            hint={state.settings.locale === "it" ? `In ${currencyLabel(currency)}. Puoi usare la virgola: 12,90` : `In ${currencyLabel(currency)}. Use a dot: 12.90`}
          >
            <input
              id="tx-amount"
              className="input"
              inputMode="decimal"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="0,00"
              aria-invalid={touched && Boolean(errors.amount)}
            />
          </Field>
          <Field label="Data" htmlFor="tx-date" error={touched ? errors.date : ""}>
            <input
              id="tx-date"
              type="date"
              className="input"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              aria-invalid={touched && Boolean(errors.date)}
            />
          </Field>
        </div>

        <div className="field">
          <span className="label">Categoria</span>
          <CategoryPicker
            categories={categories}
            value={categoryId}
            onChange={setCategoryId}
            onNew={() => setNewCategoryOpen(true)}
          />
        </div>

        <div className="grid grid-2">
          <Field label="Portafoglio" htmlFor="tx-wallet">
            <select id="tx-wallet" className="select" value={walletId} onChange={(event) => setWalletId(event.target.value)}>
              {state.wallets.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} · {item.currency}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Metodo di pagamento" htmlFor="tx-method">
            <select id="tx-method" className="select" value={method} onChange={(event) => setMethod(event.target.value as NewTransaction["method"])}>
              {METHODS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </Field>
        </div>

        {currency !== state.settings.currency ? (
          <div className="row" style={{ gap: 8, padding: "10px 12px", background: "var(--lavender-soft)", borderRadius: "var(--r-sm)" }}>
            <Icon name="info" size={15} />
            <span className="small">
              Importo in {currencyLabel(currency)}. Il totale generale resta in {state.settings.currency}: nessun cambio.
            </span>
          </div>
        ) : null}

        <Field label="Nota" htmlFor="tx-notes" hint="Facoltativa. Serve a te quando rileggi la transazione.">
          <textarea
            id="tx-notes"
            className="textarea"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Spesa settimanale, incluso detersivo…"
          />
        </Field>

        {touched && hasErrors ? (
          <div className="card card-tight" style={{ borderColor: "var(--negative)", flexDirection: "row", gap: 10, alignItems: "center" }}>
            <Icon name="alert" size={16} />
            <span className="small">Controlla i campi segnati e riprova.</span>
          </div>
        ) : null}
      </div>
    </Dialog>
      <NewCategoryDialog
        open={newCategoryOpen}
        onClose={() => setNewCategoryOpen(false)}
        kind={type}
        onCreated={(id) => setCategoryId(id)}
      />
    </>
  );
}
