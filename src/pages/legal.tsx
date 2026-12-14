import React from "react";
import { Icon, VeloraMark } from "../components/icons";
import { Link } from "../router";
import { useDocumentTitle } from "../lib/useDocumentTitle";

const MAIL = "veloraitalia@proton.me";
const mailTo = (subject: string) => `mailto:${MAIL}?subject=${encodeURIComponent(subject)}`;

export function SiteFooter() {
  return (
    <footer className="legal-foot">
      <div className="legal-links">
        <Link to="/privacy">Privacy</Link>
        <Link to="/termini">Termini</Link>
        <Link to="/contatti">Contatti</Link>
      </div>
      <a className="legal-mail" href={mailTo("Velora")}>
        <Icon name="mail" size={14} /> {MAIL}
      </a>
      <span className="tiny">VELORA · Dati solo sul tuo dispositivo</span>
    </footer>
  );
}

function LegalPage({
  title,
  sub,
  children,
}: {
  title: string;
  sub: string;
  children: React.ReactNode;
}) {
  return (
    <div className="legal-page">
      <header className="legal-head">
        <Link to="/" className="legal-brand" aria-label="VELORA">
          <VeloraMark size={26} />
          <span>VELORA</span>
        </Link>
      </header>
      <main className="legal-body">
        <h1 className="legal-title">{title}</h1>
        <p className="legal-sub">{sub}</p>
        {children}
        <SiteFooter />
      </main>
    </div>
  );
}

export function Privacy() {
  useDocumentTitle(
    "Privacy — VELORA",
    "Cosa fa Velora con i tuoi dati: tutto resta sul telefono. Nessun server, nessun tracciamento, il backup lo crei tu.",
  );
  return (
    <LegalPage title="Privacy" sub="Cosa succede ai tuoi dati, in breve e senza giri di parole.">
      <section className="legal-section">
        <h2>I movimenti restano sul tuo telefono</h2>
        <p>
          Movimenti, portafogli, budget e obiettivi sono salvati dentro l'app, nella memoria di questo dispositivo. Velora
          non li invia a nessun server.
        </p>
      </section>
      <section className="legal-section">
        <h2>Nessun account, nessuna statistica</h2>
        <p>
          Non c'è un account sul cloud e non c'è sincronizzazione tra dispositivi. Non c'è tracciamento, non ci sono
          pubblicità e non ci sono strumenti di statistica.
        </p>
      </section>
      <section className="legal-section">
        <h2>Il backup è un file tuo</h2>
        <p>
          Il backup è un file che crei tu da Impostazioni → Backup. Resta dove lo metti, per esempio nella cartella dei
          download o su una chiavetta. Chi ha quel file può leggere i dati: tienilo in un posto sicuro. La password non è
          dentro il file.
        </p>
      </section>
      <section className="legal-section">
        <h2>La password resta qui</h2>
        <p>
          Serve solo su questo dispositivo per aprire l'app. Non si può recuperare: nessun server la conosce, quindi non
          esiste un'email di recupero.
        </p>
      </section>
      <section className="legal-section">
        <h2>Domande sui dati</h2>
        <p>
          Scrivi a{" "}
          <a className="legal-inline" href={mailTo("Velora — privacy")}>
            {MAIL}
          </a>
          . Risponde una persona.
        </p>
      </section>
      <p className="legal-date">Ultimo aggiornamento: 14 dicembre 2026.</p>
    </LegalPage>
  );
}

export function Termini() {
  useDocumentTitle(
    "Termini — VELORA",
    "Cos'è Velora, cosa non è e come si usa: strumento informativo, dati tuoi, nessun abbonamento.",
  );
  return (
    <LegalPage title="Termini" sub="Cosa è Velora, cosa non è, e cosa ti aspetti da lei.">
      <section className="legal-section">
        <h2>Cos'è Velora</h2>
        <p>
          Un'app per tenere in ordine spese ed entrate, guardare dove vanno i soldi e salvare qualcosa mese dopo mese.
          È gratis, senza account online, con i dati sul tuo telefono.
        </p>
      </section>
      <section className="legal-section">
        <h2>Non è consulenza finanziaria</h2>
        <p>
          Velora è uno strumento informativo. Non dà consigli di investimento e non dice cosa comprare o vendere. Per
          decisioni importanti rivolgiti a una persona competente.
        </p>
      </section>
      <section className="legal-section">
        <h2>I dati sono tuoi</h2>
        <p>
          Sei tu che inserisci movimenti, categorie e portafogli. Restano sul tuo dispositivo: nessuno li controlla e
          nessuno li corregge.
        </p>
      </section>
      <section className="legal-section">
        <h2>I calcoli seguono i tuoi dati</h2>
        <p>
          Totali, budget e report sono calcolati su quello che inserisci. Se un dato è sbagliato, anche il risultato è
          sbagliato: Velora non garantisce l'accuratezza dei numeri.
        </p>
      </section>
      <section className="legal-section">
        <h2>Uso a tuo rischio</h2>
        <p>
          L'app è offerta così com'è. Tieni un backup: se cancelli i dati del browser senza un file, non si possono
          recuperare.
        </p>
      </section>
      <section className="legal-section">
        <h2>Nessun abbonamento</h2>
        <p>Non ci sono abbonamenti, pagamenti o funzioni a pagamento. Non ci sono pubblicità.</p>
      </section>
      <section className="legal-section">
        <h2>Contatto</h2>
        <p>
          Per qualunque domanda scrivi a{" "}
          <a className="legal-inline" href={mailTo("Velora")}>
            {MAIL}
          </a>
          .
        </p>
      </section>
      <p className="legal-date">Ultimo aggiornamento: 14 dicembre 2026.</p>
    </LegalPage>
  );
}

export function Contatti() {
  useDocumentTitle("Contatti — VELORA", "Scrivi a Velora: un solo indirizzo, veloraitalia@proton.me.");
  return (
    <LegalPage title="Contatti" sub="Una persona legge, una persona risponde.">
      <section className="legal-section">
        <p>
          Per domande, problemi o idee su Velora c'è un solo indirizzo. Scrivi quando vuoi.
        </p>
        <a className="btn btn-primary legal-cta" href={mailTo("Velora")}>
          <Icon name="mail" size={16} /> Scrivi a {MAIL}
        </a>
        <p className="tiny">Rispondo appena posso. Nessun altro indirizzo è ufficiale.</p>
      </section>
      <section className="legal-section">
        <h2>Come trattiamo i dati</h2>
        <p>
          In breve: restano sul tuo telefono. I dettagli sono nella{" "}
          <Link to="/privacy" className="legal-inline">
            pagina Privacy
          </Link>
          .
        </p>
      </section>
    </LegalPage>
  );
}

export function NotFoundPage() {
  useDocumentTitle("Pagina non trovata — VELORA", "Questa pagina non esiste. Torna all'app Velora.");
  return (
    <div className="nf-page">
      <div className="nf-card">
        <VeloraMark size={44} />
        <h1 className="nf-title">Questa pagina non esiste</h1>
        <p className="nf-text">
          Forse il link è vecchio, o c'è un errore di scrittura. Nessun problema: i tuoi dati sono al loro posto.
        </p>
        <Link to="/" className="btn btn-primary">
          Torna all'app
        </Link>
        <SiteFooter />
      </div>
    </div>
  );
}
