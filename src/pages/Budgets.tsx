import React, { useMemo, useState } from "react";
import { Badge, Bar, Button, Card, CardHead, Dialog, EmptyState, Field, PageHead } from "../components/ui";
import { Icon } from "../components/icons";
import { CategoryTile } from "../components/category";
import { NewCategoryDialog } from "../components/category";
import { useVelora } from "../store";
import { budgetStatuses, transactionsInCurrency } from "../model";
import { parseAmount } from "../lib/format";

export default function Budgets() {
  const { state, fmt, saveBudget, deleteBudget, toast } = useVelora();
  const main = state.settings.currency;
  // Budgets and their limits are in the main currency: other currencies stay apart.
  const mainTransactions = useMemo(
    () => transactionsInCurrency(state.transactions, state.wallets, main, main),
    [state.transactions, state.wallets, main],
  );
  const statuses = useMemo(
    () => budgetStatuses(state.budgets, mainTransactions, state.categories).sort((a, b) => b.ratio - a.ratio),
    [state.budgets, mainTransactions, state.categories],
  );

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState("");
  const [limit, setLimit] = useState("");
  const [period, setPeriod] = useState<"monthly" | "weekly">("monthly");
  const [error, setError] = useState("");
  const [newCategoryOpen, setNewCategoryOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const expenseCategories = state.categories.filter((c) => c.kind === "expense");
  const openEditor = (id?: string) => {
    if (id) {
      const budget = state.budgets.find((b) => b.id === id);
      if (budget) {
        setEditingId(id);
        setCategoryId(budget.categoryId);
        setLimit(String(budget.limit).replace(".", ","));
        setPeriod(budget.period);
      }
    } else {
      const free = expenseCategories.find((c) => !state.budgets.some((b) => b.categoryId === c.id));
      setEditingId(null);
      setCategoryId(free?.id ?? expenseCategories[0]?.id ?? "");
      setLimit("");
      setPeriod("monthly");
    }
    setError("");
    setEditorOpen(true);
  };

  const submit = () => {
    const value = parseAmount(limit, state.settings.locale);
    if (!categoryId) return setError("Scegli una categoria.");
    if (value === null || value <= 0) return setError("Inserisci un limite maggiore di zero.");
    saveBudget({ id: editingId ?? undefined, categoryId, limit: value, period });
    toast(editingId ? "Budget aggiornato" : "Budget creato");
    setEditorOpen(false);
  };

  const over = statuses.filter((s) => s.state === "over");
  const close = statuses.filter((s) => s.state === "close");
  const totalLimit = statuses.reduce((sum, s) => sum + s.limit, 0);
  const totalSpent = statuses.reduce((sum, s) => sum + s.spent, 0);

  return (
    <div className="page">
      <PageHead
        title="Budget"
        actions={
          <Button variant="primary" size="sm" icon={<Icon name="plus" size={15} />} onClick={() => openEditor()}>
            Nuovo budget
          </Button>
        }
      />

      {statuses.length > 0 ? (
        <>
        <p className="tiny">Limiti e spese in valuta principale ({main}). I portafogli in altre valute non entrano in questi numeri.</p>
        <div className="grid grid-3">
          <Card className="card-tight">
            <span className="metric-label">Limite totale</span>
            <span className="metric-value num">{fmt(totalLimit)}</span>
            <span className="tiny">{statuses.length} categorie controllate</span>
          </Card>
          <Card className="card-tight">
            <span className="metric-label">Speso finora</span>
            <span className="metric-value num">{fmt(totalSpent)}</span>
            <span className="tiny">{totalLimit > 0 ? `${Math.round((totalSpent / totalLimit) * 100)}% del limite` : "—"}</span>
          </Card>
          <Card className="card-tight">
            <span className="metric-label">Situazione</span>
            <span className="metric-value" style={{ fontSize: 20 }}>
              {over.length > 0 ? `${over.length} sopra il limite` : close.length > 0 ? `${close.length} vicini` : "Tutto in ordine"}
            </span>
            <span className="tiny">
              {over.length > 0
                ? over.map((s) => s.category.name).join(", ")
                : close.length > 0
                  ? "Sopra l'80% del limite"
                  : "Nessun avviso attivo"}
            </span>
          </Card>
        </div>
        </>
      ) : null}

      {statuses.length === 0 ? (
        <Card>
          <EmptyState
            icon="wallet"
            title="Nessun budget attivo"
            text="Scegli una categoria e un limite mensile. VELORA calcolerà quanto hai speso e quanto resta, senza stime."
            action={
              <Button variant="primary" size="sm" onClick={() => openEditor()} icon={<Icon name="plus" size={15} />}>
                Crea il primo budget
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-2">
          {statuses.map((status) => {
            const remaining = status.limit - status.spent;
            return (
              <Card key={status.budget.id}>
                <div className="row-between" style={{ alignItems: "flex-start" }}>
                  <div className="row" style={{ gap: 12 }}>
                    <CategoryTile category={status.category} />
                    <div>
                      <div className="h4">{status.category.name}</div>
                      <div className="tiny">{status.budget.period === "monthly" ? "Budget mensile" : "Budget settimanale"}</div>
                    </div>
                  </div>
                  {status.state === "over" ? (
                    <Badge tone="negative" dot>
                      Sopra il limite
                    </Badge>
                  ) : status.state === "close" ? (
                    <Badge tone="warning" dot>
                      Vicino al limite
                    </Badge>
                  ) : (
                    <Badge tone="positive" dot>
                      In linea
                    </Badge>
                  )}
                </div>

                <Bar
                  ratio={status.ratio}
                  tone={status.state === "over" ? "negative" : status.state === "close" ? "warning" : "lav"}
                  label={`Budget ${status.category.name}`}
                />

                <div className="row-between">
                  <span className="small num">
                    {fmt(status.spent)} di {fmt(status.limit)}
                  </span>
                  <span className="small" style={{ color: remaining >= 0 ? "var(--ink-2)" : "var(--negative)" }}>
                    {remaining >= 0 ? `Restano ${fmt(remaining)}` : `Superato di ${fmt(Math.abs(remaining))}`}
                  </span>
                </div>

                {status.state === "over" ? (
                  <div className="row" style={{ gap: 8, padding: "10px 12px", background: "var(--negative-soft)", borderRadius: "var(--r-sm)" }}>
                    <Icon name="alert" size={15} />
                    <span className="small" style={{ color: "var(--negative)" }}>
                      Hai superato il limite di questa categoria. Controlla i movimenti del mese.
                    </span>
                  </div>
                ) : null}

                <div className="row" style={{ gap: 6 }}>
                  <Button variant="ghost" size="sm" icon={<Icon name="edit" size={14} />} onClick={() => openEditor(status.budget.id)}>
                    Modifica
                  </Button>
                  <Button variant="quiet" size="sm" onClick={() => setDeleteTarget(status.budget.id)}>
                    Elimina
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editingId ? "Modifica budget" : "Nuovo budget"}
        description="Il limite si applica alle spese della categoria nel periodo scelto."
        footer={
          <>
            <Button variant="quiet" onClick={() => setEditorOpen(false)}>
              Annulla
            </Button>
            <Button variant="primary" onClick={submit}>
              {editingId ? "Salva" : "Crea budget"}
            </Button>
          </>
        }
      >
        <div className="stack">
          <Field label="Categoria" htmlFor="budget-category">
            <select id="budget-category" className="select" value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
              {expenseCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.emoji} {category.name}
                  {state.budgets.some((b) => b.categoryId === category.id && b.id !== editingId) ? " (già usata)" : ""}
                </option>
              ))}
            </select>
          </Field>
          <div className="grid grid-2">
            <Field label="Limite" htmlFor="budget-limit" error={error} hint="Solo questo periodo.">
              <input
                id="budget-limit"
                className="input"
                inputMode="decimal"
                value={limit}
                onChange={(event) => setLimit(event.target.value)}
                placeholder="480"
                aria-invalid={Boolean(error)}
              />
            </Field>
            <Field label="Periodo" htmlFor="budget-period">
              <select id="budget-period" className="select" value={period} onChange={(event) => setPeriod(event.target.value as "monthly" | "weekly")}>
                <option value="monthly">Mensile</option>
                <option value="weekly">Settimanale</option>
              </select>
            </Field>
          </div>
          <div className="field">
            <span className="label">Categoria mancante?</span>
            <Button variant="ghost" icon={<Icon name="plus" size={15} />} onClick={() => setNewCategoryOpen(true)}>
              Crea una categoria
            </Button>
          </div>
        </div>
      </Dialog>

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Eliminare il budget?"
        description="Le transazioni restano. Il budget smette solo di essere controllato."
        footer={
          <>
            <Button variant="quiet" onClick={() => setDeleteTarget(null)}>
              Annulla
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (deleteTarget) deleteBudget(deleteTarget);
                setDeleteTarget(null);
                toast("Budget eliminato");
              }}
            >
              Elimina
            </Button>
          </>
        }
      />

      <NewCategoryDialog open={newCategoryOpen} onClose={() => setNewCategoryOpen(false)} kind="expense" />
    </div>
  );
}
