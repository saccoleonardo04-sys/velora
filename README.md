# VELORA

**I tuoi soldi, in ordine.**

VELORA è un'app di finanza personale in italiano: spese, entrate, portafogli, budget, obiettivi,
analisi e un report in PDF. È gratis, senza abbonamenti e senza account sul cloud: i dati restano
sul tuo telefono.

- Sito: <https://velora-qi1ne2.freebuff.site/>
- Contatto: <veloraitalia@proton.me>

## Cosa fa

- **Dati solo sul tuo telefono.** Movimenti, saldi e preferenze vivono in `localStorage`, nella
  memoria del browser. Nessun server, nessun cloud, nessun tracciamento, nessuna pubblicità.
- **Portafogli e valute.** Contanti, carta, banca: ogni portafoglio tiene la sua valuta e i totali
  non si mescolano. Non ci sono cambi automatici.
- **Categorie con emoji.** Ventitré categorie pronte e le tue categorie personalizzate, ognuna con
  la sua emoji.
- **Report in PDF.** Un PDF con i movimenti del periodo, pronto da stampare o da salvare.
- **Backup.** Un file JSON che crei tu da Impostazioni → Backup, più l'import dello stesso file.
  La password non è dentro il file.

## Pagine del sito

| Percorso | Cosa mostra |
| --- | --- |
| `/` | L'app |
| `/presentazione` | La presentazione pubblica |
| `/privacy` | Privacy |
| `/termini` | Termini |
| `/contatti` | Contatti |
| altro | Pagina 404 vera, con lo stato 404 |

## Come si avvia in locale

```bash
npm install
npm run dev       # http://localhost:3000
npm run build     # controllo dei tipi, build di produzione e pagine del sito
npm run preview   # guarda la build di produzione
```

## Come si pubblica

1. `npm run build` scrive tutto in `dist/`: l'app, le pagine `privacy`, `termini`, `contatti`,
   `presentazione` e il file `404.html`.
2. Carica `dist/` su un host statico.
3. Le rotte dell'app devono servire `index.html`; una pagina inventata deve servire `404.html`
   con stato 404. Se l'host non lo fa da solo, il file `deploy/velora/worker.js` contiene la
   regola pronta (usata sul sito online).

## Struttura

```
src/
  App.tsx            tabella delle rotte, guscio, dialoghi
  router.tsx         navigazione con la History API
  store.tsx          stato, salvataggio, azioni
  model.ts           tipi, dati demo, calcoli
  lib/               formattazione, backup, accesso, testi dell'aiuto
  components/        interfaccia, icone, grafici, guscio
  pages/             Panoramica, Movimenti, Portafogli, Budget, Obiettivi, Analisi,
                     Impostazioni, Profilo, Report, Aiuto, pagine legali, presentazione
public/              icone, logo, anteprima e immagine per i link condivisi
scripts/pages.mjs    crea le pagine pubbliche dentro dist/ dopo la build
```

## Dati e privacy

- Tutto resta nel browser che usa l'app. Non c'è login sul cloud e non c'è sincronizzazione.
- La password serve solo su quel dispositivo e non si può recuperare.
- Backup: Impostazioni → Backup. Cancellazione: Impostazioni → Cancella tutto.
- I dati demo sono segnati `demo: true` e si tolgono con un tocco.

## Una nota

VELORA è uno strumento informativo. Non dà consigli finanziari e non garantisce l'accuratezza dei
calcoli se i dati inseriti sono sbagliati.

## Design

Vedi [BRAND.md](BRAND.md) per colori, tipografia, spaziature, movimento e regole dei componenti.
