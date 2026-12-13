import React, { useMemo, useRef, useState } from "react";
import { Badge, Button, Card, CardHead, EmptyState, PageHead } from "../components/ui";
import { Icon } from "../components/icons";
import { useVelora } from "../store";
import { answerQuestion, suggestionList, type Answer } from "../lib/assistant";

type Message =
  | { id: number; role: "user"; text: string }
  | { id: number; role: "assistant"; answer: Answer; question: string };

export default function Assistant() {
  const { state, toast } = useVelora();
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestions = useMemo(() => suggestionList(state), [state]);

  const ask = (question: string) => {
    const text = question.trim();
    if (!text) return;
    const answer = answerQuestion(text, state);
    setMessages((current) => [
      ...current,
      { id: Date.now(), role: "user", text },
      { id: Date.now() + 1, role: "assistant", answer, question: text },
    ]);
    setDraft("");
    inputRef.current?.focus();
  };

  const lastAnswer = [...messages].reverse().find((m) => m.role === "assistant") as
    | { role: "assistant"; answer: Answer }
    | undefined;

  return (
    <div className="page">
      <PageHead
        eyebrow="Assistente"
        title="Domande sui tuoi numeri"
        sub="Risposte calcolate in locale sulle transazioni salvate. Nessuna chiamata a servizi AI esterni."
        actions={
          messages.length > 0 ? (
            <Button variant="ghost" size="sm" onClick={() => setMessages([])} icon={<Icon name="repeat" size={15} />}>
              Nuova conversazione
            </Button>
          ) : null
        }
      />

      <div className="grid grid-split">
        <Card style={{ minHeight: 460 }}>
          <CardHead
            title="Conversazione"
            sub={state.transactions.length > 0 ? `${state.transactions.length} transazioni disponibili` : "Nessuna transazione salvata"}
            action={
              <Badge tone={state.transactions.length > 0 ? "positive" : "warning"} dot>
                {state.transactions.length > 0 ? "Dati disponibili" : "Senza dati"}
              </Badge>
            }
          />

          {messages.length === 0 ? (
            <div className="stack" style={{ marginTop: "auto", marginBottom: "auto" }}>
              <div className="row" style={{ gap: 12, alignItems: "flex-start" }}>
                <span className="avatar" style={{ background: "var(--lavender-soft)", color: "var(--lavender-ink)" }}>
                  <Icon name="sparkles" size={17} />
                </span>
                <div>
                  <div className="h4">Ciao{state.settings.name ? `, ${state.settings.name.split(" ")[0]}` : ""}. Cosa vuoi sapere?</div>
                  <p className="small" style={{ marginTop: 4, maxWidth: "52ch" }}>
                    Posso leggere spese, entrate, risparmio, budget, obiettivi, categorie e previsioni. Se un dato manca, lo dico
                    invece di inventarlo.
                  </p>
                </div>
              </div>
              <div className="stack-sm">
                {suggestions.slice(0, 4).map((suggestion) => (
                  <button key={suggestion} type="button" className="chip" style={{ height: 38, justifyContent: "flex-start" }} onClick={() => ask(suggestion)}>
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="stack" style={{ marginTop: 8 }}>
              {messages.map((message) =>
                message.role === "user" ? (
                  <div key={message.id} className="row" style={{ justifyContent: "flex-end" }}>
                    <div
                      style={{
                        maxWidth: "86%",
                        padding: "10px 14px",
                        borderRadius: "18px 18px 6px 18px",
                        background: "var(--ink)",
                        color: "var(--bg)",
                        fontSize: 13.5,
                        lineHeight: 1.45,
                        animation: "rise 0.3s var(--ease) both",
                      }}
                    >
                      {message.text}
                    </div>
                  </div>
                ) : (
                  <div key={message.id} className="stack-sm" style={{ animation: "rise 0.35s var(--ease) both" }}>
                    <div className="card card-tight" style={{ background: "var(--surface-2)" }}>
                      <div className="h4">{message.answer.title}</div>
                      <p className="small" style={{ marginTop: 4 }}>
                        {message.answer.body}
                      </p>
                      {message.answer.facts.length > 0 ? (
                        <div className="stack-sm" style={{ marginTop: 8 }}>
                          {message.answer.facts.map((fact) => (
                            <div key={fact.label} className="row-between">
                              <span className="small">{fact.label}</span>
                              <span
                                className="num"
                                style={{
                                  fontWeight: 600,
                                  color:
                                    fact.tone === "negative"
                                      ? "var(--negative)"
                                      : fact.tone === "positive"
                                        ? "var(--positive)"
                                        : "var(--ink)",
                                }}
                              >
                                {fact.value}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : null}
                      {message.answer.footnote ? <p className="tiny" style={{ marginTop: 8 }}>{message.answer.footnote}</p> : null}
                    </div>
                    <div className="row wrap" style={{ gap: 6 }}>
                      {message.answer.followUps.map((followUp) => (
                        <button key={followUp} type="button" className="chip" onClick={() => ask(followUp)}>
                          {followUp}
                        </button>
                      ))}
                    </div>
                  </div>
                ),
              )}
            </div>
          )}

          <form
            className="row"
            style={{ gap: 8, marginTop: "auto", paddingTop: 8 }}
            onSubmit={(event) => {
              event.preventDefault();
              ask(draft);
            }}
          >
            <label className="sr-only" htmlFor="assistant-input">
              Scrivi una domanda
            </label>
            <input
              id="assistant-input"
              ref={inputRef}
              className="input"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Es. dove spendo di più questo mese?"
              autoComplete="off"
            />
            <Button variant="primary" onClick={() => ask(draft)} icon={<Icon name="arrow-right" size={16} />} disabled={!draft.trim()}>
              Chiedi
            </Button>
          </form>
        </Card>

        <div className="stack">
          <Card className="card-tight">
            <CardHead title="Come lavora" sub="Trasparenza sui limiti" />
            <ul className="small" style={{ margin: 0, paddingLeft: 18, lineHeight: 1.65 }}>
              <li>Legge solo le transazioni salvate in questo browser.</li>
              <li>Usa formule verificabili: somme, medie, regressione lineare.</li>
              <li>Non si collega a banche, non vede conti, non sposta denaro.</li>
              <li>Non usa un'API AI a pagamento: nessun costo, nessun invio di dati.</li>
            </ul>
          </Card>

          {lastAnswer ? (
            <Card className="card-tight">
              <CardHead title="Ultima risposta" sub={lastAnswer.answer.dataAvailable ? "Basata sui tuoi dati" : "Dati insufficienti"} />
              <p className="small">{lastAnswer.answer.title}</p>
              <Button
                variant="quiet"
                size="sm"
                onClick={() => {
                  navigator.clipboard?.writeText(
                    `${lastAnswer.answer.title}\n${lastAnswer.answer.body}\n${lastAnswer.answer.facts
                      .map((f) => `${f.label}: ${f.value}`)
                      .join("\n")}`,
                  );
                  toast("Risposta copiata");
                }}
              >
                Copia risposta
              </Button>
            </Card>
          ) : (
            <Card className="card-tight">
              <CardHead title="Suggerimenti" />
              <div className="stack-sm">
                {suggestions.slice(2, 6).map((suggestion) => (
                  <button key={suggestion} type="button" className="row-between" style={{ border: 0, background: "none", padding: "6px 0", cursor: "pointer", textAlign: "left" }} onClick={() => ask(suggestion)}>
                    <span className="small" style={{ color: "var(--ink)" }}>
                      {suggestion}
                    </span>
                    <Icon name="chevron-right" size={14} />
                  </button>
                ))}
              </div>
            </Card>
          )}

          {state.transactions.length === 0 ? (
            <Card className="card-tight">
              <EmptyState
                icon="info"
                title="Nessun dato da leggere"
                text="Aggiungi una transazione o carica i dati demo dalla panoramica. L'assistente risponderà con i numeri reali."
              />
            </Card>
          ) : null}
        </div>
      </div>

      <p className="tiny">
        L'assistente non fornisce consulenza finanziaria. Le risposte sono calcoli sui dati che hai inserito.
      </p>
    </div>
  );
}
