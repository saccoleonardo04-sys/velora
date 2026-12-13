import React, { useMemo, useState } from "react";
import { Badge, Bar, Button, Card, Dialog, EmptyState, Field, PageHead } from "../components/ui";
import { Icon } from "../components/icons";
import { Ring } from "../components/charts";
import { useVelora } from "../store";
import { goalStatuses, today } from "../model";
import { parseAmount, shortDate } from "../lib/format";

const MILESTONES = [0.25, 0.5, 0.75, 1];

export default function Goals() {
  const { state, fmt, addGoal, contributeToGoal, deleteGoal, toast } = useVelora();
  const goals = useMemo(() => goalStatuses(state.goals), [state.goals]);

  const [editorOpen, setEditorOpen] = useState(false);
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [saved, setSaved] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [monthly, setMonthly] = useState("");
  const [error, setError] = useState("");

  const [contributeId, setContributeId] = useState<string | null>(null);
  const [contributeValue, setContributeValue] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const totalSaved = state.goals.reduce((sum, g) => sum + g.saved, 0);
  const totalTarget = state.goals.reduce((sum, g) => sum + g.target, 0);

  const submit = () => {
    const targetValue = parseAmount(target, state.settings.locale);
    const savedValue = saved ? parseAmount(saved, state.settings.locale) : 0;
    const monthlyValue = monthly ? parseAmount(monthly, state.settings.locale) : 0;
    if (name.trim().length < 2) return setError("Dai un nome all'obiettivo.");
    if (targetValue === null || targetValue <= 0) return setError("Inserisci un importo obiettivo maggiore di zero.");
    if (savedValue !== null && targetValue !== null && savedValue > targetValue)
      return setError("Hai già risparmiato più dell'obiettivo.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) return setError("Scegli una data obiettivo.");
    addGoal({
      name: name.trim(),
      target: targetValue,
      saved: savedValue ?? 0,
      targetDate,
      monthlyContribution: monthlyValue ?? 0,
    });
    toast("Obiettivo creato");
    setEditorOpen(false);
    setName("");
    setTarget("");
    setSaved("");
    setMonthly("");
    setTargetDate("");
    setError("");
  };

  return (
    <div className="page">
      <PageHead
        eyebrow="Pianificazione"
        title="Obiettivi"
        sub="Un traguardo, una data, un ritmo. Il progresso è la somma dei versamenti che registri."
        actions={
          <Button variant="primary" size="sm" icon={<Icon name="plus" size={15} />} onClick={() => setEditorOpen(true)}>
            Nuovo obiettivo
          </Button>
        }
      />

      {goals.length > 0 ? (
        <Card className="card-tight">
          <div className="row-between wrap">
            <div className="row" style={{ gap: 16 }}>
              <Ring value={totalTarget > 0 ? totalSaved / totalTarget : 0} size={54} label="Totale risparmiato" tone="var(--lavender)" />
              <div>
                <div className="metric-label">Risparmiato in totale</div>
                <div className="metric-value num">{fmt(totalSaved)}</div>
                <div className="tiny">su {fmt(totalTarget)} di obiettivi attivi</div>
              </div>
            </div>
            <div className="row" style={{ gap: 8 }}>
              {goals.filter((g) => g.onTrack).length === goals.length ? (
                <Badge tone="positive" dot>
                  Tutti in linea
                </Badge>
              ) : (
                <Badge tone="warning" dot>
                  {goals.filter((g) => !g.onTrack).length} da rivedere
                </Badge>
              )}
            </div>
          </div>
        </Card>
      ) : null}

      {goals.length === 0 ? (
        <Card>
          <EmptyState
            icon="target"
            text="Un obiettivo trasforma un desiderio in un numero. Crea il primo e VELORA calcolerà quanto manca e quanto versare ogni mese."
            title="Nessun obiettivo"
            action={
              <Button variant="primary" size="sm" onClick={() => setEditorOpen(true)} icon={<Icon name="plus" size={15} />}>
                Crea il primo obiettivo
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-2">
          {goals.map((status) => (
            <Card key={status.goal.id}>
              <div className="row-between" style={{ alignItems: "flex-start" }}>
                <div className="row" style={{ gap: 14 }}>
                  <Ring
                    value={status.ratio}
                    size={62}
                    stroke={6}
                    tone={status.onTrack ? "var(--positive)" : "var(--warning)"}
                    label={`Avanzamento ${status.goal.name}`}
                  />
                  <div>
                    <div className="h4">{status.goal.name}</div>
                    <div className="tiny">
                      {fmt(status.goal.saved)} di {fmt(status.goal.target)}
                    </div>
                    {status.goal.demo ? (
                      <div style={{ marginTop: 6 }}>
                        <Badge tone="lav">Demo</Badge>
                      </div>
                    ) : null}
                  </div>
                </div>
                <Badge tone={status.onTrack ? "positive" : "warning"} dot>
                  {status.onTrack ? "In linea" : "Da rivedere"}
                </Badge>
              </div>

              <Bar ratio={status.ratio} tone={status.onTrack ? "positive" : "warning"} label={`Avanzamento ${status.goal.name}`} />

              <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
                {MILESTONES.map((step) => (
                  <span
                    key={step}
                    className="chip chip-static"
                    style={
                      status.ratio >= step
                        ? { background: "var(--positive-soft)", borderColor: "transparent", color: "var(--positive)" }
                        : undefined
                    }
                  >
                    {status.ratio >= step ? <Icon name="check" size={12} /> : null}
                    {Math.round(step * 100)}%
                  </span>
                ))}
              </div>

              <div className="grid grid-2" style={{ gap: 10 }}>
                <div>
                  <div className="metric-label">Manca</div>
                  <div className="num" style={{ fontWeight: 600 }}>
                    {fmt(status.remaining)}
                  </div>
                </div>
                <div>
                  <div className="metric-label">Da versare al mese</div>
                  <div className="num" style={{ fontWeight: 600 }}>
                    {status.monthsLeft > 0 ? fmt(status.neededPerMonth) : fmt(status.remaining)}
                  </div>
                </div>
                <div>
                  <div className="metric-label">Data obiettivo</div>
                  <div style={{ fontWeight: 600 }}>{shortDate(status.goal.targetDate, state.settings.locale)}</div>
                </div>
                <div>
                  <div className="metric-label">Ritmo impostato</div>
                  <div style={{ fontWeight: 600 }}>{status.goal.monthlyContribution > 0 ? `${fmt(status.goal.monthlyContribution)} / mese` : "—"}</div>
                </div>
              </div>

              <p className="tiny">
                {status.etaMonths === null
                  ? "Aggiungi un contributo mensile per vedere una stima di arrivo."
                  : status.remaining === 0
                    ? "Obiettivo raggiunto con i versamenti registrati."
                    : `Con il ritmo attuale arrivi al traguardo in circa ${status.etaMonths} mesi. Stima lineare, non una promessa.`}
              </p>

              <div className="row" style={{ gap: 6 }}>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<Icon name="plus" size={14} />}
                  onClick={() => {
                    setContributeId(status.goal.id);
                    setContributeValue("");
                  }}
                >
                  Versamento
                </Button>
                <Button variant="quiet" size="sm" onClick={() => setDeleteId(status.goal.id)}>
                  Elimina
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title="Nuovo obiettivo"
        description="I versamenti li registri tu: nessun addebito automatico."
        footer={
          <>
            <Button variant="quiet" onClick={() => setEditorOpen(false)}>
              Annulla
            </Button>
            <Button variant="primary" onClick={submit}>
              Crea obiettivo
            </Button>
          </>
        }
      >
        <div className="stack">
          <Field label="Nome" htmlFor="goal-name">
            <input id="goal-name" className="input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Fondo emergenze" />
          </Field>
          <div className="grid grid-2">
            <Field label="Importo obiettivo" htmlFor="goal-target">
              <input id="goal-target" className="input" inputMode="decimal" value={target} onChange={(event) => setTarget(event.target.value)} placeholder="12000" />
            </Field>
            <Field label="Già risparmiato" htmlFor="goal-saved" hint="Facoltativo">
              <input id="goal-saved" className="input" inputMode="decimal" value={saved} onChange={(event) => setSaved(event.target.value)} placeholder="0" />
            </Field>
          </div>
          <div className="grid grid-2">
            <Field label="Data obiettivo" htmlFor="goal-date">
              <input id="goal-date" type="date" className="input" min={today()} value={targetDate} onChange={(event) => setTargetDate(event.target.value)} />
            </Field>
            <Field label="Contributo mensile" htmlFor="goal-monthly" hint="Serve per la stima">
              <input id="goal-monthly" className="input" inputMode="decimal" value={monthly} onChange={(event) => setMonthly(event.target.value)} placeholder="300" />
            </Field>
          </div>
          {error ? <div className="field-error" role="alert">{error}</div> : null}
        </div>
      </Dialog>

      <Dialog
        open={Boolean(contributeId)}
        onClose={() => setContributeId(null)}
        title="Registra un versamento"
        description="L'importo si somma al risparmiato e non supera l'obiettivo."
        footer={
          <>
            <Button variant="quiet" onClick={() => setContributeId(null)}>
              Annulla
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                const value = parseAmount(contributeValue, state.settings.locale);
                if (value === null || value <= 0) return;
                if (contributeId) contributeToGoal(contributeId, value);
                setContributeId(null);
                toast("Versamento aggiunto");
              }}
            >
              Aggiungi
            </Button>
          </>
        }
      >
        <Field label="Importo del versamento" htmlFor="contribute-amount">
          <input
            id="contribute-amount"
            className="input"
            inputMode="decimal"
            value={contributeValue}
            onChange={(event) => setContributeValue(event.target.value)}
            placeholder="250"
          />
        </Field>
      </Dialog>

      <Dialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        title="Eliminare l'obiettivo?"
        description="I versamenti già registrati restano nella cronologia delle transazioni, se li hai inseriti come movimenti."
        footer={
          <>
            <Button variant="quiet" onClick={() => setDeleteId(null)}>
              Annulla
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (deleteId) deleteGoal(deleteId);
                setDeleteId(null);
                toast("Obiettivo eliminato");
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
