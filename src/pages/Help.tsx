import React, { useEffect, useMemo, useState } from "react";
import { Card, PageHead } from "../components/ui";
import { Icon } from "../components/icons";

const MAIL = "veloraitalia@proton.me";
const MAIL_LINK = `mailto:${MAIL}?subject=${encodeURIComponent("Aiuto Velora")}`;

type Faq = { id: string; q: string; a: string };

/** Written from what the code does: backup, access, wallets, categories, report. */
const FAQS: Faq[] = [
  {
    id: "data",
    q: "Dove finiscono i miei dati?",
    a: "Restano dentro questo browser, nella memoria del telefono. Non partono verso nessun server e non c'è un account online. Chi usa questo telefono con il tuo profilo del browser può leggerli: proteggili con il blocco schermo.",
  },
  {
    id: "backup",
    q: "Come faccio un backup e come lo ripristino?",
    a: "Impostazioni → Backup → Esporta i dati. Ottieni un file JSON nella cartella dei download: tienilo in un posto sicuro. Per rimettere i dati: Importa i dati e scegli il file. L'importazione sostituisce i movimenti che ci sono ora, quindi falla quando vuoi partire dal file. La password non è dentro il file.",
  },
  {
    id: "password",
    q: "Ho dimenticato la password, cosa faccio?",
    a: "Non c'è un modo per recuperarla: nessun server la conosce e non c'è un'email di recupero. Se hai un backup, crea un nuovo accesso su questo telefono e importa il file. Senza backup, i dati salvati in questo browser non si possono riaprire.",
  },
  {
    id: "offline",
    q: "Funziona senza internet?",
    a: "Sì. Movimenti, portafogli, budget, grafico e report funzionano senza rete. Serve internet la prima volta per aprire l'app; dopo, se l'hai installata, si apre anche offline. Il backup e il PDF restano sul telefono.",
  },
  {
    id: "wallets",
    q: "Posso avere più portafogli e valute diverse?",
    a: "Sì. Portafogli → Nuovo: ogni portafoglio ha un nome, un saldo di partenza e la sua valuta. Non c'è conversione: il totale generale mostra solo la valuta principale, le altre restano separate. Budget e analisi usano la valuta principale.",
  },
  {
    id: "categories",
    q: "Come tolgo o rinomino una categoria?",
    a: "Impostazioni → Categorie. Le 23 categorie pronte non si rinominano e non si eliminano: puoi cambiare l'emoji toccandola. Le categorie tue si eliminano con il cestino, ma solo se non hanno movimenti. Per un nome diverso, crea una categoria nuova: Categoria di spesa o Categoria di entrata.",
  },
  {
    id: "pdf",
    q: "Come esporto i movimenti in PDF?",
    a: "Impostazioni → Report PDF. Scegli il periodo e i portafogli, tocca Genera report, poi Stampa o salva PDF. Nel dialogo di stampa scegli il formato A4 e “Salva come PDF”. Il file si apre sul telefono e si stampa bene.",
  },
];

const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

export default function Help() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const words = useMemo(() => plain(query).split(/\s+/).filter(Boolean), [query]);
  const results = useMemo(() => {
    if (words.length === 0) return FAQS;
    return FAQS.filter((item) => {
      const text = plain(`${item.q} ${item.a}`);
      return words.every((word) => text.includes(word));
    });
  }, [words]);

  // A question that leaves the list cannot stay open.
  useEffect(() => {
    if (open && !results.some((item) => item.id === open)) setOpen(null);
  }, [results, open]);

  return (
    <div className="page help-page">
      <PageHead title="Aiuto" sub="Domande frequenti, risposte brevi" />

      <div className="help-search">
        <Icon name="search" size={17} />
        <input
          id="help-search"
          type="text"
          inputMode="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Cerca: backup, password, portafogli…"
          aria-label="Cerca nelle domande frequenti"
          autoComplete="off"
        />
        {query ? (
          <button type="button" className="help-clear" aria-label="Cancella la ricerca" onClick={() => setQuery("")}>
            <Icon name="close" size={15} />
          </button>
        ) : null}
      </div>

      <Card className="help-card">
        {results.length === 0 ? (
          <div className="help-empty">
            <span className="help-empty-icon">
              <Icon name="search" size={20} />
            </span>
            <p className="small">
              Nessuna domanda contiene “{query.trim()}”. Prova con una parola più semplice, oppure scrivimi: ti rispondo io.
            </p>
            <a className="btn btn-ghost btn-sm" href={MAIL_LINK}>
              <Icon name="mail" size={15} /> Scrivi a {MAIL}
            </a>
          </div>
        ) : (
          <div className="faq">
            {results.map((item) => {
              const isOpen = open === item.id;
              return (
                <div className={`faq-item ${isOpen ? "is-open" : ""}`} key={item.id}>
                  <button
                    type="button"
                    className="faq-q"
                    aria-expanded={isOpen}
                    aria-controls={`faq-${item.id}`}
                    onClick={() => setOpen(isOpen ? null : item.id)}
                  >
                    <span>{item.q}</span>
                    <Icon name="chevron-down" size={16} className="faq-chevron" />
                  </button>
                  <div className="faq-a" id={`faq-${item.id}`} role="region">
                    <div className="faq-a-inner">
                      <p>{item.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <div className="help-foot">
        <span className="small">Non hai trovato la risposta?</span>
        <a className="help-mail" href={MAIL_LINK}>
          <Icon name="mail" size={15} /> {MAIL}
        </a>
      </div>
    </div>
  );
}
