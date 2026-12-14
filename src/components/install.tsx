import React, { useEffect, useState } from "react";
import { Icon } from "./icons";
import { Button, Dialog } from "./ui";

type PromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

let deferred: PromptEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((fn) => fn());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferred = event as PromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    notify();
  });
}

const DISMISS_KEY = "velora.install.dismissed";

const isStandalone = () =>
  typeof window !== "undefined" &&
  (window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true);

const isIos = () =>
  typeof navigator !== "undefined" && /iPad|iPhone|iPod/.test(navigator.userAgent) && !isStandalone();

/** Install button: shows only when the app can be added to the device. */
export function InstallChip() {
  const [available, setAvailable] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [help, setHelp] = useState(false);

  useEffect(() => {
    const sync = () => setAvailable(Boolean(deferred));
    listeners.add(sync);
    sync();
    setDismissed(window.localStorage.getItem(DISMISS_KEY) === "1");
    const onInstall = () => setAvailable(false);
    window.addEventListener("appinstalled", onInstall);
    return () => {
      listeners.delete(sync);
      window.removeEventListener("appinstalled", onInstall);
    };
  }, []);

  if (dismissed || isStandalone()) return null;
  const manual = !available && isIos();
  if (!available && !manual) return null;

  const hide = () => {
    window.localStorage.setItem(DISMISS_KEY, "1");
    setDismissed(true);
  };

  const install = async () => {
    if (!deferred) {
      setHelp(true);
      return;
    }
    await deferred.prompt();
    const choice = await deferred.userChoice;
    deferred = null;
    notify();
    if (choice.outcome === "accepted") setDismissed(true);
  };

  return (
    <>
      <div className="install-chip" role="region" aria-label="Installa VELORA">
        <span className="install-text">Scarica l'app</span>
        <Button variant="accent" size="sm" onClick={install} icon={<Icon name="download" size={15} />}>
          Installa
        </Button>
        <button type="button" className="install-close" onClick={hide} aria-label="Non ora">
          <Icon name="close" size={14} />
        </button>
      </div>

      <Dialog
        open={help}
        onClose={() => setHelp(false)}
        title="Aggiungi VELORA alla schermata Home"
        description="Sul telefono l'app si apre a tutto schermo e funziona anche senza connessione."
        footer={
          <Button variant="primary" onClick={() => setHelp(false)}>
            Ho capito
          </Button>
        }
      >
        <div className="stack-sm">
          <p className="small">
            <strong>iPhone o iPad:</strong> tocca il pulsante Condividi in Safari, poi “Aggiungi alla schermata Home”.
          </p>
          <p className="small">
            <strong>Android:</strong> tocca i tre puntini in alto in Chrome, poi “Installa app” o “Aggiungi alla schermata Home”.
          </p>
          <p className="small">
            <strong>Computer:</strong> nella barra degli indirizzi di Chrome o Edge compare l'icona di installazione.
          </p>
          <p className="tiny">
            Non serve un account. Non serve un negozio di app. L'icona è la V di VELORA.
          </p>
        </div>
      </Dialog>
    </>
  );
}

/** Registers the service worker. Offline support never blocks the interface. */
export function registerServiceWorker() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  if (location.protocol !== "https:" && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  });
}
