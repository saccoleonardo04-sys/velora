import React, { useState } from "react";
import { Badge, Button, Card, CardHead, Dialog, Field, PageHead, Segmented, Toggle } from "../components/ui";
import { Icon } from "../components/icons";
import { CategoryTile, EditCategoryEmojiDialog, NewCategoryDialog } from "../components/category";
import { BackupCard } from "../components/backup";
import { Link } from "../router";
import { useVelora } from "../store";
import { CURRENCIES, currencyLabel, type Currency, type Locale } from "../lib/format";
import type { Category, TxnType } from "../model";

export default function Settings() {
  const { state, setSettings, clearDemo, loadDemo, resetAll, deleteCategory, toast, signOut } = useVelora();
  const { settings } = state;
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmOut, setConfirmOut] = useState(false);
  const initials =
    settings.name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "V";
  const [newCategory, setNewCategory] = useState<TxnType | null>(null);
  const [emojiFor, setEmojiFor] = useState<Category | null>(null);

  const demoCount = state.transactions.filter((t) => t.demo).length;
  const isUsed = (id: string) =>
    state.transactions.some((transaction) => transaction.categoryId === id) ||
    state.budgets.some((budget) => budget.categoryId === id);

  return (
    <div className="page">
      <PageHead
        title="Profilo e preferenze"
        sub="Ogni scelta resta in questo browser. Nessun account."
      />

      <Card>
        <CardHead title="Categorie" sub="Tocca un'emoji per cambiarla" />
        <div className="row wrap" style={{ gap: 8 }}>
          <Button variant="ghost" size="sm" icon={<Icon name="plus" size={15} />} onClick={() => setNewCategory("expense")}>
            Categoria di spesa
          </Button>
          <Button variant="ghost" size="sm" icon={<Icon name="plus" size={15} />} onClick={() => setNewCategory("income")}>
            Categoria di entrata
          </Button>
        </div>

        {(["expense", "income"] as TxnType[]).map((kind) => (
          <div key={kind} className="stack-sm" style={{ gap: 6 }}>
            <span className="eyebrow">{kind === "expense" ? "Spese" : "Entrate"}</span>
            <div className="list">
              {state.categories
                .filter((category) => category.kind === kind)
                .map((category) => {
                  const used = isUsed(category.id);
                  return (
                    <div key={category.id} className="list-row" style={{ gridTemplateColumns: "38px minmax(0,1fr) auto" }}>
                      <button
                        type="button"
                        className="cat-emoji-btn"
                        aria-label={`Cambia emoji di ${category.name}`}
                        onClick={() => setEmojiFor(category)}
                      >
                        <CategoryTile category={category} />
                      </button>
                      <span>
                        <span className="row-title">{category.name}</span>
                        <span className="row-meta" style={{ display: "block" }}>
                          {category.custom ? (used ? "Tua · in uso" : "Tua · mai usata") : "Pronta"}
                        </span>
                      </span>
                      {category.custom ? (
                        <button
                          type="button"
                          className="icon-btn bare"
                          aria-label={`Elimina ${category.name}`}
                          disabled={used}
                          onClick={() => {
                            const ok = deleteCategory(category.id);
                            toast(ok ? "Categoria eliminata" : "Categoria in uso: non si può eliminare", ok ? "success" : "error");
                          }}
                        >
                          <Icon name="trash" size={16} />
                        </button>
                      ) : (
                        <span className="tiny">Cambia</span>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        ))}
      </Card>

      <Card>
        <CardHead title="Report PDF" sub="Un riepilogo da stampare o salvare" />
        <p className="small">
          Scegli periodo e portafogli. Il report è in formato A4, con i totali per categoria e i movimenti mese per mese.
        </p>
        <Link to="/report" className="btn btn-ghost btn-sm">
          <Icon name="download" size={15} /> Apri il report
        </Link>
      </Card>

      <div className="grid grid-2">
        <Card>
          <CardHead title="Profilo" sub="Nome, foto e accesso" />
          <div className="row" style={{ gap: 14 }}>
            <span className="avatar round avatar-link" style={{ width: 54, height: 54, fontSize: 16 }}>
              {settings.avatar ? (
                <img src={settings.avatar} alt="" width={54} height={54} />
              ) : (
                initials
              )}
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="h4" style={{ fontSize: 17 }}>{settings.name || "Senza nome"}</div>
              <div className="small truncate">{settings.email || "Nessuna email"}</div>
            </div>
            <Link to="/profile" className="btn btn-ghost btn-sm">
              Apri
            </Link>
          </div>
          <div className="row" style={{ gap: 8 }}>
            <Badge tone="positive" dot>
              Dati sul telefono
            </Badge>
            <Badge>Nessun tracciamento</Badge>
          </div>
        </Card>

        <Card>
          <CardHead title="Aspetto" sub="Tema chiaro, scuro o come il sistema" />
          <Segmented
            label="Tema"
            value={settings.theme}
            onChange={(value) => setSettings({ theme: value })}
            options={[
              { value: "light", label: "Chiaro" },
              { value: "dark", label: "Scuro" },
              { value: "system", label: "Sistema" },
            ]}
          />
          <Toggle
            label="Numeri compatti"
            description="Mostra 1,2K invece di 1.200 nelle carte."
            checked={settings.compactNumbers}
            onChange={(next) => setSettings({ compactNumbers: next })}
          />
          <div className="grid grid-2">
            <Field
              label="Valuta principale"
              htmlFor="settings-currency"
              hint={`Totale, budget e analisi usano ${settings.currency}. Gli altri portafogli restano nella loro valuta.`}
            >
              <select
                id="settings-currency"
                className="select"
                value={settings.currency}
                onChange={(event) => setSettings({ currency: event.target.value as Currency })}
              >
                {CURRENCIES.map((item) => (
                  <option key={item.code} value={item.code}>
                    {currencyLabel(item.code)} — {item.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Formato numeri e date" htmlFor="settings-locale">
              <select
                id="settings-locale"
                className="select"
                value={settings.locale}
                onChange={(event) => setSettings({ locale: event.target.value as Locale })}
              >
                <option value="it">Italiano</option>
                <option value="en">English</option>
              </select>
            </Field>
          </div>
          <p className="tiny">Cambiare valuta principale non converte nulla: i portafogli tengono la loro valuta e il totale mostra solo quelli in {settings.currency}.</p>

          <Field label="Inizio settimana" htmlFor="settings-week">
            <select
              id="settings-week"
              className="select"
              value={settings.startOfWeek}
              onChange={(event) => setSettings({ startOfWeek: event.target.value as "mon" | "sun" })}
            >
              <option value="mon">Lunedì</option>
              <option value="sun">Domenica</option>
            </select>
          </Field>
        </Card>

        <Card>
          <CardHead title="Notifiche" sub="Avvisi locali sui tuoi dati" />
          <Toggle
            label="Avvisi budget"
            description="Quando una categoria supera l'80% o il limite."
            checked={settings.notifyBudget}
            onChange={(next) => setSettings({ notifyBudget: next })}
          />
          <Toggle
            label="Traguardi obiettivi"
            description="Quando un obiettivo tocca una tappa."
            checked={settings.notifyGoals}
            onChange={(next) => setSettings({ notifyGoals: next })}
          />
          <Toggle
            label="Riepilogo settimanale"
            description="Un promemoria con i numeri della settimana."
            checked={settings.notifyDigest}
            onChange={(next) => setSettings({ notifyDigest: next })}
          />
          <p className="tiny">
            VELORA non invia email o notifiche push. Gli avvisi compaiono nel centro notifiche dentro l'app.
          </p>
        </Card>

        <Card>
          <CardHead title="Sicurezza e privacy" sub="Cosa possiamo garantire, senza promesse false" />
          <div className="stack-sm">
            <div className="row" style={{ alignItems: "flex-start", gap: 10 }}>
              <Icon name="lock" size={16} />
              <span className="small">
                I dati sono nel <code>localStorage</code> del browser. Chi usa questo dispositivo e questo profilo può leggerli.
              </span>
            </div>
            <div className="row" style={{ alignItems: "flex-start", gap: 10 }}>
              <Icon name="shield" size={16} />
              <span className="small">
                Non c'è cifratura aggiuntiva, non c'è login, non c'è sincronizzazione. Non diciamo il contrario.
              </span>
            </div>
            <div className="row" style={{ alignItems: "flex-start", gap: 10 }}>
              <Icon name="info" size={16} />
              <span className="small">
                Per proteggere i dati usa il blocco schermo del dispositivo e cancella la cronologia se usi un computer condiviso.
              </span>
            </div>
          </div>
          <div className="row-between" style={{ padding: "12px 0", borderTop: "1px solid var(--line)" }}>
            <div>
              <div className="h4">Accesso</div>
              <div className="small">{state.account?.email ?? "Nessun accesso"} · password salvata qui</div>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setConfirmOut(true)}>
              Esci
            </Button>
          </div>
        </Card>

        <Card>
          <CardHead title="Dati" sub={`${state.transactions.length} transazioni · ${state.budgets.length} budget · ${state.goals.length} obiettivi`} />
          <div className="switch-row">
            <div>
              <div className="h4">Dati demo</div>
              <div className="small">
                {demoCount > 0 ? `${demoCount} transazioni di esempio attive, segnate con il badge Demo.` : "Nessun dato demo attivo."}
              </div>
            </div>
            {demoCount > 0 ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  clearDemo();
                  toast("Dati demo eliminati");
                }}
              >
                Elimina
              </Button>
            ) : (
              <Button variant="ghost" size="sm" onClick={() => { loadDemo(); toast("Dati demo caricati"); }}>
                Carica
              </Button>
            )}
          </div>
          <div className="switch-row">
            <div>
              <div className="h4">Cancella tutto</div>
              <div className="small">Rimuove transazioni, budget, obiettivi e preferenze da questo browser.</div>
            </div>
            <Button variant="danger" size="sm" onClick={() => setConfirmReset(true)}>
              Cancella
            </Button>
          </div>
        </Card>

        <BackupCard />

        <Card>
          <CardHead title="VELORA è gratuita" sub="Nessun piano, nessun limite" />
          <div className="stack-sm">
            {[
              "Nessun abbonamento, nessun livello premium, nessun paywall.",
              "Nessuna carta di credito richiesta.",
              "Nessuna API a pagamento: l'assistente usa calcoli locali.",
              "Nessun servizio esterno obbligatorio per usare l'app.",
              "Esportazione e cancellazione dei dati sempre disponibili.",
            ].map((line) => (
              <div key={line} className="row" style={{ alignItems: "flex-start", gap: 8 }}>
                <Icon name="check" size={15} />
                <span className="small">{line}</span>
              </div>
            ))}
          </div>
          <p className="tiny">
            Versione 1.0.0 · Stack: React, TypeScript, Vite. Nessuna dipendenza a pagamento. Dati in locale.
          </p>
        </Card>
      </div>

      <div className="legal-links settings-links">
        <Link to="/privacy">Privacy</Link>
        <Link to="/termini">Termini</Link>
        <Link to="/contatti">Contatti</Link>
        <a href={`mailto:veloraitalia@proton.me?subject=${encodeURIComponent("Velora")}`}>veloraitalia@proton.me</a>
      </div>

      <Dialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Cancellare tutti i dati?"
        description="Transazioni, budget, obiettivi e preferenze spariscono da questo browser. L'operazione non si può annullare."
        footer={
          <>
            <Button variant="quiet" onClick={() => setConfirmReset(false)}>
              Annulla
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                resetAll();
                setConfirmReset(false);
                toast("Dati cancellati");
              }}
            >
              Cancella tutto
            </Button>
          </>
        }
      />

      <Dialog
        open={confirmOut}
        onClose={() => setConfirmOut(false)}
        title="Uscire dall'accesso?"
        description="I dati restano su questo telefono. Per rientrare serve la password."
        footer={
          <>
            <Button variant="quiet" onClick={() => setConfirmOut(false)}>
              Annulla
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setConfirmOut(false);
                signOut();
              }}
            >
              Esci
            </Button>
          </>
        }
      >
        <p className="small">
          Movimenti, portafogli e profilo non vengono cancellati. La password non si può recuperare: senza quella non si rientra.
        </p>
      </Dialog>

      <NewCategoryDialog
        open={newCategory !== null}
        onClose={() => setNewCategory(null)}
        kind={newCategory ?? "expense"}
      />

      <EditCategoryEmojiDialog
        category={emojiFor ?? undefined}
        open={emojiFor !== null}
        onClose={() => setEmojiFor(null)}
      />
    </div>
  );
}
