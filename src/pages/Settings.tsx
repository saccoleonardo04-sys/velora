import React, { useRef, useState } from "react";
import { Badge, Button, Card, CardHead, Dialog, Field, PageHead, Segmented, Toggle } from "../components/ui";
import { Icon } from "../components/icons";
import { useVelora } from "../store";
import type { Currency, Locale } from "../lib/format";

export default function Settings() {
  const { state, setSettings, exportData, importData, clearDemo, loadDemo, resetAll, toast } = useVelora();
  const { settings } = state;
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const demoCount = state.transactions.filter((t) => t.demo).length;

  return (
    <div className="page">
      <PageHead
        eyebrow="Impostazioni"
        title="Profilo e preferenze"
        sub="Ogni scelta è salvata in questo browser. Non esiste un account VELORA da gestire."
      />

      <div className="grid grid-2">
        <Card>
          <CardHead title="Profilo" sub="Solo per i saluti e per i tuoi dati" />
          <div className="row" style={{ gap: 14 }}>
            <span className="avatar round" style={{ width: 54, height: 54, fontSize: 16, background: "var(--lavender-soft)", color: "var(--lavender-ink)" }}>
              {settings.name
                .split(" ")
                .map((word) => word[0])
                .join("")
                .slice(0, 2)
                .toUpperCase() || "V"}
            </span>
            <div style={{ flex: 1 }}>
              <Field label="Nome" htmlFor="settings-name">
                <input
                  id="settings-name"
                  className="input"
                  value={settings.name}
                  onChange={(event) => setSettings({ name: event.target.value })}
                  placeholder="Il tuo nome"
                />
              </Field>
            </div>
          </div>
          <Field label="Email (facoltativa)" htmlFor="settings-email" hint="Non viene inviata a nessun servizio. Serve solo come promemoria per te.">
            <input
              id="settings-email"
              className="input"
              type="email"
              value={settings.email}
              onChange={(event) => setSettings({ email: event.target.value })}
              placeholder="nome@esempio.it"
            />
          </Field>
          <div className="row" style={{ gap: 8 }}>
            <Badge tone="positive" dot>
              Nessun account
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
            <Field label="Valuta" htmlFor="settings-currency">
              <select
                id="settings-currency"
                className="select"
                value={settings.currency}
                onChange={(event) => setSettings({ currency: event.target.value as Currency })}
              >
                <option value="EUR">Euro (€)</option>
                <option value="USD">Dollaro ($)</option>
                <option value="GBP">Sterlina (£)</option>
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
          <div className="row wrap" style={{ gap: 6 }}>
            <Button variant="ghost" size="sm" icon={<Icon name="download" size={14} />} onClick={exportData}>
              Esporta dati (JSON)
            </Button>
            <Button variant="ghost" size="sm" icon={<Icon name="download" size={14} />} onClick={() => fileRef.current?.click()}>
              Importa backup
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              className="sr-only"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                const text = await file.text();
                const ok = importData(text);
                toast(ok ? "Backup importato" : "File non valido: serve un export VELORA", ok ? "success" : "error");
                event.target.value = "";
              }}
            />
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
            Versione 1.0.0 · Stack: React, TypeScript, Vite. Nessuna dipendenza a pagamento. Dati in locale. Sostituisce Cashew con un marchio nuovo.
          </p>
        </Card>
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
    </div>
  );
}
