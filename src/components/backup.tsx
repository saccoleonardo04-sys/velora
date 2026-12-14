import React, { useRef, useState } from "react";
import { Button, Card, CardHead, Dialog } from "./ui";
import { Icon } from "./icons";
import { useVelora } from "../store";
import { backupCounts, parseBackup, type BackupPayload } from "../lib/backup";
import { longDate } from "../lib/format";

/** Backup: one file out, one file back in. No server, no account. */
export function BackupCard() {
  const { state, exportBackup, importBackup, toast } = useVelora();
  const fileRef = useRef<HTMLInputElement>(null);
  const [saved, setSaved] = useState<{ name: string; counts: ReturnType<typeof backupCounts> } | null>(null);
  const [incoming, setIncoming] = useState<{ payload: BackupPayload; fileName: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const here = backupCounts(state);
  const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

  const doExport = () => {
    const result = exportBackup();
    setSaved(result);
  };

  const readFile = async (file?: File) => {
    if (!file) return;
    let text = "";
    try {
      text = await file.text();
    } catch {
      setError("Non riesco a leggere questo file. Non ho cambiato niente.");
      return;
    }
    const parsed = parseBackup(text);
    if (!parsed.ok) {
      setError(parsed.message);
      return;
    }
    setIncoming({ payload: parsed.payload, fileName: file.name });
  };

  const confirmImport = () => {
    if (!incoming) return;
    const counts = backupCounts(incoming.payload);
    importBackup(incoming.payload);
    setIncoming(null);
    toast(
      `Dati importati: ${plural(counts.transactions, "movimento", "movimenti")}, ${plural(counts.wallets, "portafoglio", "portafogli")}`,
    );
  };

  const fileDate = (value: string) => {
    const day = /^\d{4}-\d{2}-\d{2}$/.test(value.slice(0, 10)) ? value.slice(0, 10) : new Date().toISOString().slice(0, 10);
    return longDate(day, state.settings.locale);
  };

  return (
    <Card>
      <CardHead title="Backup" sub="Un file tuo, per cambiare telefono" />

      <p className="small">
        Esporta salva tutti i tuoi dati in un file. Importa rimette i dati da un file, per esempio su un telefono nuovo.
      </p>

      <div className="row wrap" style={{ gap: 8 }}>
        <Button variant="primary" size="sm" icon={<Icon name="download" size={15} />} onClick={doExport}>
          Esporta i dati
        </Button>
        <Button variant="ghost" size="sm" icon={<Icon name="arrow-up" size={15} />} onClick={() => fileRef.current?.click()}>
          Importa i dati
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          onChange={(event) => {
            void readFile(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </div>

      <p className="tiny">
        Nel file ora ci sono {plural(here.transactions, "movimento", "movimenti")}, {plural(here.wallets, "portafoglio", "portafogli")},{" "}
        {plural(here.budgets, "budget", "budget")}, {plural(here.goals, "obiettivo", "obiettivi")} e{" "}
        {plural(here.categories, "categoria", "categorie")}.
      </p>

      <div className="auth-warn" style={{ marginTop: 4 }}>
        <Icon name="shield" size={15} />
        <span>
          Il file contiene dati personali: tienilo in un posto sicuro e non condividerlo. La password non è dentro il file: l'accesso resta
          su questo telefono.
        </span>
      </div>

      <Dialog
        open={saved !== null}
        onClose={() => setSaved(null)}
        title="Backup salvato"
        description={saved?.name}
        footer={
          <Button variant="primary" onClick={() => setSaved(null)}>
            Ho capito
          </Button>
        }
      >
        {saved ? (
          <>
            <div className="stack-sm">
              {[
                { label: "Movimenti", value: saved.counts.transactions },
                { label: "Portafogli", value: saved.counts.wallets },
                { label: "Categorie", value: saved.counts.categories },
                { label: "Budget", value: saved.counts.budgets },
                { label: "Obiettivi", value: saved.counts.goals },
              ].map((row) => (
                <div key={row.label} className="row-between" style={{ padding: "8px 0", borderBottom: "1px solid var(--line)" }}>
                  <span className="small">{row.label}</span>
                  <span className="num" style={{ fontSize: 13, fontWeight: 600 }}>
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
            <p className="tiny" style={{ marginTop: 8 }}>
              Il file è nella cartella dei download di questo dispositivo.
            </p>
          </>
        ) : null}
      </Dialog>

      <Dialog
        open={incoming !== null}
        onClose={() => setIncoming(null)}
        title="Sostituire i dati attuali?"
        description="Importare un backup cancella i dati che ci sono ora e mette quelli del file."
        footer={
          <>
            <Button variant="quiet" onClick={() => setIncoming(null)}>
              Annulla
            </Button>
            <Button variant="danger" onClick={confirmImport}>
              Sostituisci i dati
            </Button>
          </>
        }
      >
        {incoming ? (
          <>
            <div className="stack-sm">
              {[
                { label: "File", value: incoming.fileName },
                { label: "Creato il", value: fileDate(incoming.payload.exportedAt) },
                { label: "Movimenti", value: String(incoming.payload.transactions.length) },
                { label: "Portafogli", value: String(incoming.payload.wallets.length) },
                { label: "Categorie", value: String(incoming.payload.categories.length) },
                { label: "Budget", value: String(incoming.payload.budgets.length) },
                { label: "Obiettivi", value: String(incoming.payload.goals.length) },
              ].map((row) => (
                <div key={row.label} className="row-between" style={{ padding: "8px 0", borderBottom: "1px solid var(--line)" }}>
                  <span className="small">{row.label}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, textAlign: "right" }} className={row.label === "File" ? "truncate" : "num"}>
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
            <p className="tiny" style={{ marginTop: 8 }}>
              L'accesso e la password non cambiano: restano quelli di questo telefono.
            </p>
          </>
        ) : null}
      </Dialog>

      <Dialog
        open={error !== null}
        onClose={() => setError(null)}
        title="Questo file non va bene"
        footer={
          <Button variant="primary" onClick={() => setError(null)}>
            Chiudi
          </Button>
        }
      >
        <p className="small">{error}</p>
      </Dialog>
    </Card>
  );
}
