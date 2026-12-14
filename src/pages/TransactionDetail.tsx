import React, { useState } from "react";
import { Badge, Button, Card, CardHead, Dialog, EmptyState, PageHead } from "../components/ui";
import { Icon } from "../components/icons";
import { CategoryTile } from "../components/category";
import { Link, useRouter } from "../router";
import { useVelora } from "../store";
import { walletOf } from "../model";
import TransactionForm from "./TransactionForm";
import { longDate, shortDate } from "../lib/format";

export default function TransactionDetail({ id }: { id: string }) {
  const { state, fmt, currencyOf, deleteTransaction, toast } = useVelora();
  const { navigate } = useRouter();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const transaction = state.transactions.find((t) => t.id === id);
  if (!transaction) {
    return (
      <div className="page">
        <Card>
          <EmptyState
            icon="alert"
            title="Transazione non trovata"
            text="Il movimento non esiste più, oppure il collegamento è vecchio. Torna alla lista per continuare."
            action={
              <Button variant="primary" size="sm" onClick={() => navigate("/transactions")}>
                Torna alle transazioni
              </Button>
            }
          />
        </Card>
      </div>
    );
  }

  const category = state.categories.find((c) => c.id === transaction.categoryId);
  const wallet = walletOf(transaction, state.wallets);
  const currency = currencyOf(transaction);
  const siblings = state.transactions.filter((t) => t.merchant === transaction.merchant && t.id !== transaction.id).slice(0, 3);

  return (
    <div className="page">
      <div className="row" style={{ gap: 8 }}>
        <Link to="/transactions" className="btn btn-quiet btn-sm">
          <Icon name="chevron-left" size={15} /> Transazioni
        </Link>
      </div>

      <PageHead
        eyebrow={transaction.type === "income" ? "Entrata" : "Spesa"}
        title={transaction.merchant}
        sub={longDate(transaction.date, state.settings.locale)}
        actions={
          <>
            <Button variant="ghost" size="sm" icon={<Icon name="edit" size={15} />} onClick={() => setEditing(true)}>
              Modifica
            </Button>
            <Button variant="danger" size="sm" icon={<Icon name="trash" size={15} />} onClick={() => setConfirming(true)}>
              Elimina
            </Button>
          </>
        }
      />

      <div className="grid grid-split">
        <Card>
          <div className="row" style={{ gap: 14 }}>
            <CategoryTile category={category} size={52} />
            <div>
              <div className="eyebrow">Importo</div>
              <div
                className="balance-value num"
                style={{ fontSize: 38, color: transaction.type === "income" ? "var(--positive)" : "var(--ink)" }}
              >
                {transaction.type === "income" ? "+" : "−"}
                {fmt(transaction.amount, { currency })}
              </div>
              <span className="tiny">Scritto in {currency}</span>
            </div>
            {transaction.demo ? <Badge tone="lav">Demo</Badge> : null}
          </div>

          <hr className="divider" />

          <div className="stack-sm">
            {[
              { label: "Categoria", value: category?.name ?? "—" },
              { label: "Portafoglio", value: wallet ? `${wallet.name} · ${wallet.currency}` : "—" },
              { label: "Data", value: longDate(transaction.date, state.settings.locale) },
              { label: "Metodo di pagamento", value: transaction.method },
              { label: "Nota", value: transaction.notes || "Nessuna nota" },
              { label: "Origine", value: transaction.demo ? "Dati demo" : "Inserimento manuale" },
            ].map((row) => (
              <div key={row.label} className="row-between" style={{ padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
                <span className="small">{row.label}</span>
                <span style={{ fontSize: 13, fontWeight: 550, textAlign: "right" }}>{row.value}</span>
              </div>
            ))}
          </div>
        </Card>

        <div className="stack">
          <Card>
            <CardHead title="Stesso esercente" sub={siblings.length ? "Ultimi movimenti collegati" : "Nessun altro movimento"} />
            {siblings.length === 0 ? (
              <p className="small">Questa è l'unica transazione registrata per {transaction.merchant}.</p>
            ) : (
              <div className="list" style={{ margin: "0 -8px" }}>
                {siblings.map((sibling) => (
                  <button key={sibling.id} type="button" className="list-row" onClick={() => navigate(`/transactions/${sibling.id}`)}>
                    <span className="avatar">
                      <Icon name="repeat" size={15} />
                    </span>
                    <span>
                      <span className="row-title">{shortDate(sibling.date, state.settings.locale)}</span>
                      <span className="row-meta" style={{ display: "block" }}>
                        {sibling.notes || sibling.method}
                      </span>
                    </span>
                    <span className="amount num">{fmt(sibling.amount, { currency: currencyOf(sibling) })}</span>
                  </button>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <CardHead title="Cosa puoi fare" />
            <p className="small">
              Puoi correggere importo, categoria o nota in qualunque momento. Se elimini la transazione, i totali e i budget si
              aggiornano subito.
            </p>
            <div className="row wrap">
              <Button variant="ghost" size="sm" onClick={() => navigate("/budgets")}>
                Vedi budget
              </Button>
              <Button variant="quiet" size="sm" onClick={() => navigate("/analytics")}>
                Vedi analisi
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <TransactionForm open={editing} onClose={() => setEditing(false)} editing={transaction} />

      <Dialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Eliminare questa transazione?"
        description="L'operazione non si può annullare. I totali e i budget si aggiornano subito."
        footer={
          <>
            <Button variant="quiet" onClick={() => setConfirming(false)}>
              Annulla
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                deleteTransaction(transaction.id);
                setConfirming(false);
                toast("Transazione eliminata");
                navigate("/transactions");
              }}
            >
              Elimina
            </Button>
          </>
        }
      />
    </div>
  );
}
