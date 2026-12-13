import React, { useState } from "react";
import { Icon, VeloraMark } from "../components/icons";
import { Button, Field } from "../components/ui";
import { useVelora } from "../store";
import type { Currency, Locale } from "../lib/format";

const STEPS = 3;

export default function Onboarding() {
  const { finishOnboarding, toast } = useVelora();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState<Currency>("EUR");
  const [locale, setLocale] = useState<Locale>("it");
  const [useDemo, setUseDemo] = useState(true);

  const complete = () => {
    finishOnboarding({ useDemo, name: name.trim(), currency, locale });
    toast(useDemo ? "Pronto. I dati demo sono attivi e segnati come demo." : "Pronto. Inizia con la tua prima transazione.");
  };

  return (
    <div
      style={{
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        padding: "var(--s5)",
        background:
          "radial-gradient(120% 90% at 50% -10%, var(--lavender-soft), transparent 60%), var(--bg)",
      }}
    >
      <div style={{ width: "min(560px, 100%)", paddingBottom: 40 }}>
        <div className="row" style={{ gap: 10, marginBottom: 34 }}>
          <VeloraMark size={30} />
          <span style={{ letterSpacing: "0.28em", fontSize: 13, fontWeight: 650 }}>VELORA</span>
          <span className="tiny" style={{ marginLeft: "auto" }}>
            {step + 1} / {STEPS}
          </span>
        </div>

        {step === 0 ? (
          <div style={{ animation: "rise 0.5s var(--ease) both" }}>
            <h1 className="display" style={{ fontSize: "clamp(34px, 7vw, 52px)" }}>
              Your money.
              <br />
              Your clarity.
              <br />
              <span style={{ color: "var(--lavender-ink)" }}>Your future.</span>
            </h1>
            <p className="body" style={{ marginTop: 18, fontSize: 16, maxWidth: "44ch" }}>
              VELORA mette ordine nel tuo denaro con calma e precisione. Tutto resta sul tuo dispositivo.
              Senza account, senza abbonamenti, senza pubblicità.
            </p>
            <div className="row" style={{ marginTop: 30, gap: 10 }}>
              <Button variant="primary" size="lg" onClick={() => setStep(1)} icon={<Icon name="arrow-right" size={17} />}>
                Inizia
              </Button>
              <span className="tiny">Nessuna carta richiesta</span>
            </div>
          </div>
        ) : null}

        {step === 1 ? (
          <div style={{ animation: "rise 0.45s var(--ease) both" }}>
            <span className="eyebrow">Come funziona</span>
            <h1 className="h1" style={{ marginTop: 8, marginBottom: 22 }}>
              Tre promesse, nessuna eccezione.
            </h1>
            <div className="stack">
              {[
                {
                  icon: "lock" as const,
                  title: "Privato per costruzione",
                  text: "Le transazioni si salvano nel browser. Niente sincronizzazione automatica, niente server di terze parti.",
                },
                {
                  icon: "sparkles" as const,
                  title: "Assistente onesto",
                  text: "Risponde solo con i tuoi numeri reali. Se un dato manca, lo dice invece di inventarlo.",
                },
                {
                  icon: "shield" as const,
                  title: "Gratis, davvero",
                  text: "Nessun piano, nessun limite, nessun paywall. Esporti ed elimini i tuoi dati quando vuoi.",
                },
              ].map((item) => (
                <div key={item.title} className="row" style={{ alignItems: "flex-start", gap: 14 }}>
                  <div className="avatar" style={{ width: 40, height: 40 }}>
                    <Icon name={item.icon} size={18} />
                  </div>
                  <div>
                    <div className="h4">{item.title}</div>
                    <p className="small" style={{ marginTop: 2 }}>
                      {item.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="row" style={{ marginTop: 30 }}>
              <Button variant="primary" size="lg" onClick={() => setStep(2)}>
                Continua
              </Button>
              <Button variant="quiet" onClick={() => setStep(0)}>
                Indietro
              </Button>
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div style={{ animation: "rise 0.45s var(--ease) both" }}>
            <span className="eyebrow">Configurazione</span>
            <h1 className="h1" style={{ marginTop: 8, marginBottom: 6 }}>
              Come ti chiami?
            </h1>
            <p className="body" style={{ marginBottom: 22 }}>
              Serve solo a personalizzare i saluti. Non crea un account.
            </p>
            <div className="stack">
              <Field label="Nome" htmlFor="onb-name" hint="Puoi lasciarlo vuoto e cambiarlo dopo.">
                <input
                  id="onb-name"
                  className="input"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Luca Ferri"
                  autoComplete="name"
                />
              </Field>
              <div className="grid grid-2">
                <Field label="Valuta" htmlFor="onb-currency">
                  <select id="onb-currency" className="select" value={currency} onChange={(event) => setCurrency(event.target.value as Currency)}>
                    <option value="EUR">Euro (€)</option>
                    <option value="USD">Dollaro ($)</option>
                    <option value="GBP">Sterlina (£)</option>
                  </select>
                </Field>
                <Field label="Lingua dei numeri e delle date" htmlFor="onb-locale">
                  <select id="onb-locale" className="select" value={locale} onChange={(event) => setLocale(event.target.value as Locale)}>
                    <option value="it">Italiano</option>
                    <option value="en">English</option>
                  </select>
                </Field>
              </div>

              <label
                className="card card-tight"
                style={{ cursor: "pointer", flexDirection: "row", alignItems: "flex-start", gap: 12 }}
              >
                <input
                  type="checkbox"
                  checked={useDemo}
                  onChange={(event) => setUseDemo(event.target.checked)}
                  style={{ marginTop: 3, width: 16, height: 16, accentColor: "var(--blue)" }}
                />
                <span>
                  <span className="h4" style={{ display: "block" }}>
                    Parti con dati demo
                  </span>
                  <span className="small">
                    Sei mesi di transazioni di esempio, segnate come demo. Puoi cancellarle in un clic.
                  </span>
                </span>
              </label>
            </div>
            <div className="row" style={{ marginTop: 26 }}>
              <Button variant="primary" size="lg" onClick={complete} block icon={<Icon name="check" size={17} />}>
                Apri VELORA
              </Button>
            </div>
            <div className="row" style={{ marginTop: 10, justifyContent: "center" }}>
              <Button variant="quiet" size="sm" onClick={() => setStep(1)}>
                Indietro
              </Button>
            </div>
          </div>
        ) : null}

        <p className="tiny" style={{ marginTop: 28, textAlign: "center" }}>
          VELORA è gratuita e senza pubblicità. I dati restano in questo browser finché non li elimini.
        </p>
      </div>
    </div>
  );
}
