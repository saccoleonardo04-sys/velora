import React, { useState } from "react";
import { VeloraMark, Icon } from "../components/icons";
import { Button, Field } from "../components/ui";
import { useVelora } from "../store";
import { emailLooksValid, MIN_PASSWORD_LENGTH, normalizeEmail } from "../lib/access";
import { Link } from "../router";

/** Everything before the app: welcome, first access, or the lock screen.
 *  No network call anywhere: the password never leaves this device. */

export default function Auth() {
  const { state, unlocked, createAccount, signIn } = useVelora();
  const [step, setStep] = useState<"intro" | "create">("intro");

  if (state.account && !unlocked) return <SignIn />;
  if (state.account) return null;
  if (step === "create") return <CreateAccess onBack={() => setStep("intro")} createAccount={createAccount} />;

  return (
    <div className="auth">
      <div className="auth-card">
        <div className="auth-brand">
          <VeloraMark size={38} />
          <span className="auth-brand-name">VELORA</span>
        </div>

        <h1 className="auth-title">
          I tuoi soldi,
          <br />
          in ordine.
        </h1>
        <p className="auth-text">Spese, portafogli e budget sul telefono. I dati restano lì.</p>

        <div className="auth-actions">
          <Button variant="primary" size="lg" block onClick={() => setStep("create")}>
            Inizia
          </Button>
          <span className="tiny" style={{ textAlign: "center" }}>
            Nessuna carta richiesta
          </span>
        </div>

        <div className="auth-note">
          <Icon name="lock" size={15} />
          <span>Non serve internet né un account su un sito: niente cloud, niente pubblicità.</span>
        </div>

        <Link to="/presentazione" className="auth-more">
          Scopri cosa fa Velora
        </Link>
      </div>
    </div>
  );
}

function CreateAccess({
  onBack,
  createAccount,
}: {
  onBack: () => void;
  createAccount: (input: { email: string; password: string }) => Promise<boolean>;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!emailLooksValid(email)) return setError("Scrivi un'email valida, per esempio nome@esempio.it.");
    if (password.length < MIN_PASSWORD_LENGTH) return setError(`La password deve avere almeno ${MIN_PASSWORD_LENGTH} caratteri.`);
    setError("");
    setBusy(true);
    try {
      await createAccount({ email, password });
    } catch {
      setError("Non riesco a salvare l'accesso su questo dispositivo. Riprova.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-brand">
          <VeloraMark size={32} />
          <span className="auth-brand-name">VELORA</span>
        </div>

        <h1 className="auth-title" style={{ fontSize: "clamp(26px, 6vw, 34px)" }}>
          Crea il tuo accesso
        </h1>
        <p className="auth-text">Email e password restano su questo telefono. Non partono verso nessun server.</p>

        <Field label="Email" htmlFor="auth-email" error={error && !emailLooksValid(email) ? error : undefined}>
          <input
            id="auth-email"
            className="input"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="nome@esempio.it"
          />
        </Field>

        <Field
          label="Password"
          htmlFor="auth-password"
          error={error && emailLooksValid(email) ? error : undefined}
          hint={`Almeno ${MIN_PASSWORD_LENGTH} caratteri.`}
        >
          <input
            id="auth-password"
            className="input"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••"
          />
        </Field>

        <div className="auth-warn">
          <Icon name="alert" size={15} />
          <span>
            La password non si può recuperare: i dati stanno su questo telefono, non su un server. Se la dimentichi, nessuno può ridartela.
          </span>
        </div>

        <div className="auth-actions">
          <Button variant="primary" size="lg" block type="submit" disabled={busy}>
            {busy ? "Salvo…" : "Crea accesso"}
          </Button>
          <Button variant="quiet" size="sm" block onClick={onBack} type="button">
            Indietro
          </Button>
        </div>
      </form>
    </div>
  );
}

function SignIn() {
  const { state, signIn } = useVelora();
  const [email, setEmail] = useState(state.account?.email ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !password) return setError("Scrivi email e password.");
    setError("");
    setBusy(true);
    try {
      const ok = await signIn(email, password);
      if (!ok) setError("Email o password non giusti. Controlla e riprova.");
    } catch {
      setError("Non riesco a leggere l'accesso su questo dispositivo.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-brand">
          <VeloraMark size={32} />
          <span className="auth-brand-name">VELORA</span>
        </div>

        <h1 className="auth-title" style={{ fontSize: "clamp(26px, 6vw, 34px)" }}>
          Entra in VELORA
        </h1>
        <p className="auth-text">Questo accesso esiste solo su questo telefono.</p>

        <Field label="Email" htmlFor="signin-email">
          <input
            id="signin-email"
            className="input"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>

        <Field label="Password" htmlFor="signin-password" error={error || undefined}>
          <input
            id="signin-password"
            className="input"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••"
            autoFocus
          />
        </Field>

        <div className="auth-warn">
          <Icon name="alert" size={15} />
          <span>La password non si può recuperare: i tuoi dati stanno qui, non su un server.</span>
        </div>

        <div className="auth-actions">
          <Button variant="primary" size="lg" block type="submit" disabled={busy}>
            {busy ? "Controllo…" : "Entra"}
          </Button>
        </div>

        {state.account ? <p className="tiny" style={{ textAlign: "center" }}>Accesso di {normalizeEmail(state.account.email)}</p> : null}
      </form>
    </div>
  );
}
