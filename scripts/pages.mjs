/**
 * Static copies of the public pages, written after `vite build`.
 * A request for /privacy, /termini or /contatti gets its own file, with its own
 * title and description, and the 404 page gets a real file served with status 404.
 * React replaces the content of #root as soon as the app starts, so the markup
 * below is what a crawler reads and what a visitor sees before the first paint.
 *
 * The text is the same as src/pages/legal.tsx: change both when a sentence changes.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";

const DIST = new URL("../dist/", import.meta.url).pathname;
const MAIL = "veloraitalia@proton.me";
const mail = (subject) => `mailto:${MAIL}?subject=${encodeURIComponent(subject)}`;

const footer = `<footer class="legal-foot">
      <div class="legal-links"><a href="/privacy">Privacy</a><a href="/termini">Termini</a><a href="/contatti">Contatti</a></div>
      <a class="legal-mail" href="${mail("Velora")}">${MAIL}</a>
      <span class="tiny">VELORA · Dati solo sul tuo dispositivo</span>
    </footer>`;

const page = (title, sub, sections, date) => `<div class="legal-page">
  <header class="legal-head"><a class="legal-brand" href="/"><img src="/velora-mark.png" alt="" height="26" style="height:26px;width:auto" /><span>VELORA</span></a></header>
  <main class="legal-body">
    <h1 class="legal-title">${title}</h1>
    <p class="legal-sub">${sub}</p>
    ${sections}
    ${date ? `<p class="legal-date">${date}</p>` : ""}
    ${footer}
  </main>
</div>`;

const section = (heading, text) =>
  `<section class="legal-section"><h2>${heading}</h2><p>${text}</p></section>`;

const PAGES = {
  privacy: {
    title: "Privacy — VELORA",
    description:
      "Cosa fa Velora con i tuoi dati: tutto resta sul telefono. Nessun server, nessun tracciamento, il backup lo crei tu.",
    body: page(
      "Privacy",
      "Cosa succede ai tuoi dati, in breve e senza giri di parole.",
      [
        section(
          "I movimenti restano sul tuo telefono",
          "Movimenti, portafogli, budget e obiettivi sono salvati dentro l'app, nella memoria di questo dispositivo. Velora non li invia a nessun server.",
        ),
        section(
          "Nessun account, nessuna statistica",
          "Non c'è un account sul cloud e non c'è sincronizzazione tra dispositivi. Non c'è tracciamento, non ci sono pubblicità e non ci sono strumenti di statistica.",
        ),
        section(
          "Il backup è un file tuo",
          "Il backup è un file che crei tu da Impostazioni → Backup. Resta dove lo metti, per esempio nella cartella dei download o su una chiavetta. Chi ha quel file può leggere i dati: tienilo in un posto sicuro. La password non è dentro il file.",
        ),
        section(
          "La password resta qui",
          "Serve solo su questo dispositivo per aprire l'app. Non si può recuperare: nessun server la conosce, quindi non esiste un'email di recupero.",
        ),
        section("Domande sui dati", `Scrivi a <a class="legal-inline" href="${mail("Velora — privacy")}">${MAIL}</a>. Risponde una persona.`),
      ],
      "Ultimo aggiornamento: 14 dicembre 2026.",
    ),
  },
  termini: {
    title: "Termini — VELORA",
    description: "Cos'è Velora, cosa non è e come si usa: strumento informativo, dati tuoi, nessun abbonamento.",
    body: page(
      "Termini",
      "Cosa è Velora, cosa non è, e cosa ti aspetti da lei.",
      [
        section(
          "Cos'è Velora",
          "Un'app per tenere in ordine spese ed entrate, guardare dove vanno i soldi e salvare qualcosa mese dopo mese. È gratis, senza account online, con i dati sul tuo telefono.",
        ),
        section(
          "Non è consulenza finanziaria",
          "Velora è uno strumento informativo. Non dà consigli di investimento e non dice cosa comprare o vendere. Per decisioni importanti rivolgiti a una persona competente.",
        ),
        section(
          "I dati sono tuoi",
          "Sei tu che inserisci movimenti, categorie e portafogli. Restano sul tuo dispositivo: nessuno li controlla e nessuno li corregge.",
        ),
        section(
          "I calcoli seguono i tuoi dati",
          "Totali, budget e report sono calcolati su quello che inserisci. Se un dato è sbagliato, anche il risultato è sbagliato: Velora non garantisce l'accuratezza dei numeri.",
        ),
        section(
          "Uso a tuo rischio",
          "L'app è offerta così com'è. Tieni un backup: se cancelli i dati del browser senza un file, non si possono recuperare.",
        ),
        section("Nessun abbonamento", "Non ci sono abbonamenti, pagamenti o funzioni a pagamento. Non ci sono pubblicità."),
        section("Contatto", `Per qualunque domanda scrivi a <a class="legal-inline" href="${mail("Velora")}">${MAIL}</a>.`),
      ],
      "Ultimo aggiornamento: 14 dicembre 2026.",
    ),
  },
  contatti: {
    title: "Contatti — VELORA",
    description: `Scrivi a Velora: un solo indirizzo, ${MAIL}.`,
    body: page(
      "Contatti",
      "Una persona legge, una persona risponde.",
      [
        `<section class="legal-section"><p>Per domande, problemi o idee su Velora c'è un solo indirizzo. Scrivi quando vuoi.</p><a class="btn btn-primary legal-cta" href="${mail("Velora")}">Scrivi a ${MAIL}</a><p class="tiny">Rispondo appena posso. Nessun altro indirizzo è ufficiale.</p></section>`,
        `<section class="legal-section"><h2>Come trattiamo i dati</h2><p>In breve: restano sul tuo telefono. I dettagli sono nella <a class="legal-inline" href="/privacy">pagina Privacy</a>.</p></section>`,
      ],
      "",
    ),
  },
  presentazione: {
    title: "VELORA — I tuoi soldi, in ordine.",
    description:
      "Velora tiene spese, entrate e budget sul tuo telefono. Dati solo sul dispositivo, gratis, senza account sul cloud.",
    body: `<div class="pres-page">
  <header class="legal-head pres-head"><a class="legal-brand" href="/"><img src="/velora-mark.png" alt="" height="26" style="height:26px;width:auto" /><span>VELORA</span></a><a class="btn btn-quiet btn-sm pres-open" href="/">Apri Velora</a></header>
  <main class="pres-body">
    <section class="pres-hero">
      <p class="pres-eyebrow">Finanza personale</p>
      <h1 class="pres-title">I tuoi soldi, in ordine.</h1>
      <p class="pres-sub">Spese, entrate e budget sul telefono. I dati restano lì: nessun account sul cloud, nessuna pubblicità.</p>
      <div class="pres-actions"><a class="btn btn-primary btn-lg" href="/">Apri Velora</a><span class="tiny">Gratis. Nessuna carta richiesta.</span></div>
    </section>
    <ul class="pres-points">
      <li class="pres-point"><div><div class="pres-point-title">Dati solo sul tuo telefono</div><p class="pres-point-text">Movimenti, saldi e budget restano nel browser. Niente server, niente cloud, nessun tracciamento.</p></div></li>
      <li class="pres-point"><div><div class="pres-point-title">Portafogli e valute</div><p class="pres-point-text">Contanti, carta, banca: ogni portafoglio tiene la sua valuta e i conti non si mescolano.</p></div></li>
      <li class="pres-point"><div><div class="pres-point-title">Categorie con emoji</div><p class="pres-point-text">Scegli l'emoji per ogni categoria: trovi la spesa al primo sguardo.</p></div></li>
      <li class="pres-point"><div><div class="pres-point-title">Report in PDF</div><p class="pres-point-text">Un PDF pronto da stampare o da salvare, con i movimenti del periodo.</p></div></li>
    </ul>
    <figure class="pres-shot"><img src="/anteprima-app.png" alt="La schermata iniziale di Velora su un telefono: saldo del mese, entrate, spese e ultimi movimenti." width="402" height="860" /></figure>
    <section class="pres-cta-box"><h2 class="pres-cta-title">Pronto a mettere ordine?</h2><p class="pres-cta-text">Serve solo un'email e una password, che restano su questo telefono.</p><a class="btn btn-primary btn-lg" href="/">Apri Velora</a></section>
    ${footer}
  </main>
</div>`,
  },
  notfound: {
    file: "404.html",
    noindex: true,
    title: "Pagina non trovata — VELORA",
    description: "Questa pagina non esiste. Torna all'app Velora.",
    body: `<div class="nf-page"><div class="nf-card">
      <img src="/velora-mark.png" alt="" height="44" style="height:44px;width:auto" />
      <h1 class="nf-title">Questa pagina non esiste</h1>
      <p class="nf-text">Forse il link è vecchio, o c'è un errore di scrittura. Nessun problema: i tuoi dati sono al loro posto.</p>
      <a class="btn btn-primary" href="/">Torna all'app</a>
      ${footer}
    </div></div>`,
  },
};

const index = await readFile(join(DIST, "index.html"), "utf8");

// The built index.html holds the hashed script, the stylesheet and the CSP:
// change only the title, the description and the content of #root.
const build = (item) => {
  let html = index
    .replace(/<title>[^<]*<\/title>/, `<title>${item.title}</title>`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/, `<meta name="description" content="${item.description}" />`)
    .replace('<div id="root"></div>', `<div id="root">${item.body}</div>`);
  if (item.noindex) {
    html = html.replace("</head>", '    <meta name="robots" content="noindex" />\n  </head>');
  }
  return html;
};

for (const [slug, item] of Object.entries(PAGES)) {
  const html = build(item);
  const target = item.file ?? join(slug, "index.html");
  const path = join(DIST, target);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, html);
  console.log(`pages: ${target} (${item.title})`);
}
