import React from "react";
import { Icon, VeloraMark } from "../components/icons";
import { Link } from "../router";
import { useDocumentTitle } from "../lib/useDocumentTitle";
import { SiteFooter } from "./legal";

const POINTS = [
  {
    icon: "lock" as const,
    title: "Dati solo sul tuo telefono",
    text: "Movimenti, saldi e budget restano nel browser. Niente server, niente cloud, nessun tracciamento.",
  },
  {
    icon: "wallet" as const,
    title: "Portafogli e valute",
    text: "Contanti, carta, banca: ogni portafoglio tiene la sua valuta e i conti non si mescolano.",
  },
  {
    icon: "sparkles" as const,
    title: "Categorie con emoji",
    text: "Scegli l'emoji per ogni categoria: trovi la spesa al primo sguardo.",
  },
  {
    icon: "download" as const,
    title: "Report in PDF",
    text: "Un PDF pronto da stampare o da salvare, con i movimenti del periodo.",
  },
];

export default function Presentazione() {
  useDocumentTitle(
    "VELORA — I tuoi soldi, in ordine.",
    "Velora tiene spese, entrate e budget sul tuo telefono. Dati solo sul dispositivo, gratis, senza account sul cloud.",
  );
  return (
    <div className="pres-page">
      <header className="legal-head pres-head">
        <Link to="/" className="legal-brand" aria-label="VELORA">
          <VeloraMark size={26} />
          <span>VELORA</span>
        </Link>
        <Link to="/" className="btn btn-quiet btn-sm pres-open">
          Apri Velora
        </Link>
      </header>

      <main className="pres-body">
        <section className="pres-hero">
          <p className="pres-eyebrow">Finanza personale</p>
          <h1 className="pres-title">I tuoi soldi, in ordine.</h1>
          <p className="pres-sub">
            Spese, entrate e budget sul telefono. I dati restano lì: nessun account sul cloud, nessuna pubblicità.
          </p>
          <div className="pres-actions">
            <Link to="/" className="btn btn-primary btn-lg">
              Apri Velora
            </Link>
            <span className="tiny">Gratis. Nessuna carta richiesta.</span>
          </div>
        </section>

        <ul className="pres-points">
          {POINTS.map((point) => (
            <li key={point.title} className="pres-point">
              <span className="pres-point-icon">
                <Icon name={point.icon} size={18} />
              </span>
              <div>
                <div className="pres-point-title">{point.title}</div>
                <p className="pres-point-text">{point.text}</p>
              </div>
            </li>
          ))}
        </ul>

        <figure className="pres-shot">
          <img
            src="/anteprima-app.png"
            alt="La schermata iniziale di Velora su un telefono: saldo del mese, entrate, spese e ultimi movimenti."
            width="402"
            height="860"
            loading="lazy"
          />
        </figure>

        <section className="pres-cta-box">
          <h2 className="pres-cta-title">Pronto a mettere ordine?</h2>
          <p className="pres-cta-text">Serve solo un'email e una password, che restano su questo telefono.</p>
          <Link to="/" className="btn btn-primary btn-lg">
            Apri Velora
          </Link>
        </section>

        <SiteFooter />
      </main>
    </div>
  );
}
