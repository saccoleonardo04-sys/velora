import React, { useEffect, useMemo, useState } from "react";
import { Button, Dialog, Field, Segmented } from "../components/ui";
import { Icon } from "../components/icons";
import { useVelora, type NewTransaction } from "../store";
import { today, type Transaction, type TxnType } from "../model";
import { parseAmount } from "../lib/format";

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
  const [date, setDate] = useState(today());
  const [method, setMethod] = useState<NewTransaction["method"]>("card");
  const [notes, setNotes] = useState("");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setMerchant(editing.merchant);
      setAmount(String(editing.amount).replace(".", ","));
      setType(editing.type);
      setCategoryId(editing.categoryId);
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
      const first = state.categories.find((c) => c.kind === defaultType);
      setCategoryId(first?.id ?? "groceries");
    }
    setTouched(false);
  }, [open, editing, defaultType, state.categories]);

  const categories = useMemo(() => state.categories.filter((c) => c.kind === type), [state.categories, type]);
  const parsedAmount = parseAmount(amount, state.settings.locale);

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
            const first = state.categories.find((c) => c.kind === next);
            if (first) setCategoryId(first.id);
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
            label="Importo"
            htmlFor="tx-amount"
            error={touched ? errors.amount : ""}
            hint={state.settings.locale === "it" ? "Puoi usare la virgola: 12,90" : "Use a dot: 12.90"}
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

        <div className="grid grid-2">
          <Field label="Categoria" htmlFor="tx-category">
            <select id="tx-category" className="select" value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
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
  );
}
