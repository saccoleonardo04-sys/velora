import React, { useRef, useState } from "react";
import { Button, Card, CardHead, Dialog, Field, PageHead } from "../components/ui";
import { Icon } from "../components/icons";
import { Link } from "../router";
import { useVelora } from "../store";
import { emailLooksValid } from "../lib/access";

/** The photo is picked from the phone, cut square and kept small on this device. */
async function fileToAvatar(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Non riesco a leggere il file."));
    reader.readAsDataURL(file);
  });

  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const element = new Image();
    element.onload = () => resolve(element);
    element.onerror = () => reject(new Error("Il file non è un'immagine."));
    element.src = dataUrl;
  });

  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return dataUrl;
  const side = Math.min(image.width, image.height);
  context.drawImage(
    image,
    (image.width - side) / 2,
    (image.height - side) / 2,
    side,
    side,
    0,
    0,
    size,
    size,
  );
  return canvas.toDataURL("image/jpeg", 0.85);
}

export default function Profile() {
  const { state, setSettings, toast, signOut } = useVelora();
  const { settings } = state;
  const [name, setName] = useState(settings.name);
  const [email, setEmail] = useState(settings.email);
  const [avatar, setAvatar] = useState(settings.avatar ?? "");
  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);
  const [confirmOut, setConfirmOut] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const initials =
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "V";

  const pickPhoto = async (file: File | undefined) => {
    if (!file) return;
    setReading(true);
    setError("");
    try {
      setAvatar(await fileToAvatar(file));
    } catch {
      setError("Non riesco a usare questa immagine. Provane un'altra.");
    } finally {
      setReading(false);
    }
  };

  const save = () => {
    if (email.trim() && !emailLooksValid(email)) return setError("Scrivi un'email valida, oppure lascia il campo vuoto.");
    setError("");
    setSettings({ name: name.trim(), email: email.trim(), avatar: avatar || undefined });
    toast("Profilo salvato");
  };

  return (
    <div className="page">
      <PageHead title="Profilo" sub="Nome, email e foto restano su questo telefono." />

      <Card>
        <div className="profile-head">
          <div className="profile-photo">
            {avatar ? (
              <img src={avatar} alt="La tua immagine profilo" width={96} height={96} />
            ) : (
              <span aria-hidden="true">{initials}</span>
            )}
          </div>
          <div className="stack-sm" style={{ gap: 8 }}>
            <div className="h4" style={{ fontSize: 20 }}>
              {name.trim() || "Senza nome"}
            </div>
            <div className="small">{email.trim() || "Nessuna email"}</div>
            <div className="row wrap" style={{ gap: 6, marginTop: 4 }}>
              <Button variant="ghost" size="sm" icon={<Icon name="download" size={14} />} onClick={() => fileRef.current?.click()} disabled={reading}>
                {reading ? "Leggo…" : avatar ? "Cambia foto" : "Scegli dal telefono"}
              </Button>
              {avatar ? (
                <Button variant="quiet" size="sm" onClick={() => setAvatar("")}>
                  Togli foto
                </Button>
              ) : null}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => {
                void pickPhoto(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </div>
        </div>

        <div className="grid grid-2">
          <Field label="Nome" htmlFor="profile-name" hint="Serve solo ai saluti nella Home.">
            <input
              id="profile-name"
              className="input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Il tuo nome"
              autoComplete="name"
            />
          </Field>
          <Field label="Email" htmlFor="profile-email" hint="Facoltativa. Non viene inviata a nessun servizio.">
            <input
              id="profile-email"
              className="input"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="nome@esempio.it"
              autoComplete="email"
            />
          </Field>
        </div>

        {error ? (
          <div className="field-error" role="alert">
            <Icon name="alert" size={13} /> {error}
          </div>
        ) : null}

        <div className="row wrap">
          <Button variant="primary" onClick={save} icon={<Icon name="check" size={15} />}>
            Salva profilo
          </Button>
          <span className="tiny">La V di VELORA resta il marchio dell'app: la foto è la tua.</span>
        </div>
      </Card>

      <Card>
        <CardHead title="Accesso" sub="Creato su questo telefono" />
        <div className="stack-sm">
          <div className="row-between" style={{ padding: "8px 0", borderBottom: "1px solid var(--line)" }}>
            <span className="small">Email di accesso</span>
            <span style={{ fontSize: 13, fontWeight: 550 }}>{state.account?.email ?? "—"}</span>
          </div>
          <div className="row-between" style={{ padding: "8px 0" }}>
            <span className="small">Password</span>
            <span style={{ fontSize: 13, fontWeight: 550 }}>Salvata qui, non recuperabile</span>
          </div>
        </div>
        <div className="row wrap">
          <Button variant="ghost" size="sm" onClick={() => setConfirmOut(true)}>
            Esci
          </Button>
          <Link to="/settings" className="btn btn-quiet btn-sm">
            Impostazioni
          </Link>
        </div>
        <p className="tiny">
          Uscire non cancella niente: movimenti, portafogli e profilo restano sul telefono. Per rientrare serve di nuovo la password.
        </p>
      </Card>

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
          Se non ricordi la password non potrai rientrare: non c'è un modo per recuperarla, perché nessun server la conosce.
        </p>
      </Dialog>
    </div>
  );
}
