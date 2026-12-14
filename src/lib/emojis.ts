/** Emoji for categories: native characters, grouped by theme, with Italian words
 *  so the search finds them. No images, no font: the phone draws them. */

export type EmojiEntry = { char: string; words: string };
export type EmojiTheme = { id: string; label: string; emojis: EmojiEntry[] };

export const EMOJI_THEMES: EmojiTheme[] = [
  {
    id: "cibo",
    label: "Spesa e cibo",
    emojis: [
      { char: "🛒", words: "spesa carrello supermercato market alimentari" },
      { char: "🍽️", words: "ristorante cena pranzo mangiare fuori piatto" },
      { char: "☕", words: "caffè caffe bar espresso colazione tazzina" },
      { char: "🍕", words: "pizza trancio forno asporto" },
      { char: "🍔", words: "hamburger panino burger fast food" },
      { char: "🍣", words: "sushi giapponese pesce crudo" },
      { char: "🥗", words: "insalata verdure sana pranzo leggero" },
      { char: "🍎", words: "mela frutta mercato alimentari" },
      { char: "🥖", words: "pane panificio forno baguette" },
      { char: "🧀", words: "formaggio latticini caseificio" },
      { char: "🍷", words: "vino enoteca bottiglia aperitivo" },
      { char: "🍺", words: "birra pub birreria aperitivo" },
      { char: "🍦", words: "gelato cono estate dolce" },
      { char: "🍫", words: "cioccolato dolce snack merenda" },
      { char: "🥐", words: "cornetto brioche colazione bar" },
      { char: "🍜", words: "ramen noodles zuppa asiatico" },
      { char: "🍳", words: "uova cucina colazione pentola" },
      { char: "🥡", words: "asporto take away cibo cinese scatola" },
      { char: "🍇", words: "uva frutta vigneto" },
      { char: "🥤", words: "bibita bevanda succo fast food" },
      { char: "🍰", words: "torta compleanno pasticceria dolce" },
      { char: "🌮", words: "taco messicano cibo strada" },
    ],
  },
  {
    id: "casa",
    label: "Casa",
    emojis: [
      { char: "🏠", words: "casa affitto mutuo abitazione" },
      { char: "🛋️", words: "divano soggiorno arredamento mobile" },
      { char: "🛏️", words: "letto camera matrimoniale arredo" },
      { char: "🧺", words: "bucato lavatrice cesto biancheria" },
      { char: "🧹", words: "pulizia scopa casa rassetto" },
      { char: "🧴", words: "detersivo sapone bagnoschiuma igiene" },
      { char: "🍴", words: "posate tavolo cucina arredo" },
      { char: "💡", words: "bolletta luce elettricità lampadina" },
      { char: "🔌", words: "corrente presa elettricità ricarica" },
      { char: "🚿", words: "doccia acqua bagno bolletta" },
      { char: "🧻", words: "carta igienica bagno spesa" },
      { char: "🌱", words: "pianta vaso giardino verde" },
      { char: "🧽", words: "spugna pulizia cucina piatti" },
      { char: "🚨", words: "allarme sicurezza casa" },
      { char: "🔧", words: "riparazione attrezzi idraulico manutenzione" },
      { char: "🚪", words: "porta finestra casa ingresso" },
      { char: "❄️", words: "frigo freezer ghiaccio congelatore" },
      { char: "🔑", words: "chiavi serratura casa affitto" },
    ],
  },
  {
    id: "trasporti",
    label: "Trasporti",
    emojis: [
      { char: "🚗", words: "auto automobile macchina trasporti viaggio" },
      { char: "🚌", words: "autobus bus pullman abbonamento trasporti" },
      { char: "🚇", words: "metro metropolitana treno urbano" },
      { char: "🚲", words: "bici bicicletta ciclo riparazione" },
      { char: "🛵", words: "scooter motorino vespa benzina" },
      { char: "🚕", words: "taxi corsa tassista" },
      { char: "🚆", words: "treno ferrovia biglietto stazione" },
      { char: "✈️", words: "aereo volo viaggio biglietto aeroporto" },
      { char: "⛽", words: "benzina carburante gasolio rifornimento" },
      { char: "🅿️", words: "parcheggio sosta auto" },
      { char: "🛴", words: "monopattino scooter sharing città" },
      { char: "🚢", words: "nave traghetto crociera mare" },
      { char: "🚦", words: "semaforo strada traffico multa" },
      { char: "🚁", words: "elicottero volo trasporto" },
      { char: "🚙", words: "auto famiglia gomme pneumatici" },
      { char: "🧭", words: "bussola viaggio direzione" },
    ],
  },
  {
    id: "salute",
    label: "Salute e sport",
    emojis: [
      { char: "💊", words: "farmacia medicine pastiglie salute" },
      { char: "🏥", words: "ospedale visita medico pronto soccorso" },
      { char: "🩺", words: "dottore medico controllo salute" },
      { char: "🦷", words: "dentista denti igiene" },
      { char: "🏋️", words: "palestra pesi allenamento sport" },
      { char: "🏃", words: "corsa running allenamento sport" },
      { char: "⚽", words: "calcio pallone partita sport" },
      { char: "🎾", words: "tennis racchetta sport campo" },
      { char: "🏊", words: "nuoto piscina sport mare" },
      { char: "🧘", words: "yoga meditazione relax benessere" },
      { char: "🚴", words: "ciclismo bici sport allenamento" },
      { char: "🩹", words: "cerotto medicazione farmacia" },
      { char: "💉", words: "vaccino iniezione analisi salute" },
      { char: "🏀", words: "basket pallacanestro sport" },
      { char: "🎿", words: "sci neve montagna sport inverno" },
      { char: "🧠", words: "psicologo mente terapia salute" },
      { char: "👓", words: "occhiali vista ottico" },
      { char: "🦵", words: "fisioterapia ginocchio riabilitazione" },
    ],
  },
  {
    id: "tempo-libero",
    label: "Tempo libero e viaggi",
    emojis: [
      { char: "🎬", words: "cinema film serie tv svago" },
      { char: "🎵", words: "musica concerto canzone abbonamento" },
      { char: "🎮", words: "videogiochi gioco console svago" },
      { char: "🎨", words: "arte hobby pittura corso creativo" },
      { char: "📷", words: "fotografia macchina foto hobby" },
      { char: "🎧", words: "cuffie musica podcast abbonamento" },
      { char: "🎤", words: "karaoke concerto canto" },
      { char: "🎳", words: "bowling gioco amici svago" },
      { char: "🎯", words: "freccette bersaglio gioco" },
      { char: "🏖️", words: "spiaggia vacanza mare estate" },
      { char: "🏨", words: "hotel albergo vacanza prenotazione" },
      { char: "🗺️", words: "mappa viaggio vacanza itinerario" },
      { char: "🎡", words: "luna park giostra famiglia svago" },
      { char: "🎢", words: "parco divertimenti giostra vacanza" },
      { char: "🎟️", words: "biglietti teatro concerto ingresso" },
      { char: "🏕️", words: "campeggio tenda vacanza natura" },
      { char: "🎣", words: "pesca hobby lago mare" },
      { char: "📖", words: "libro lettura libreria hobby" },
      { char: "🎭", words: "teatro spettacolo cultura" },
      { char: "🎲", words: "giochi da tavolo amici svago" },
    ],
  },
  {
    id: "soldi",
    label: "Soldi e lavoro",
    emojis: [
      { char: "💼", words: "lavoro stipendio ufficio impiego" },
      { char: "💰", words: "soldi risparmio guadagno entrata" },
      { char: "💳", words: "carta pagamento bancomat acquisto" },
      { char: "🏦", words: "banca conto interessi prelievo" },
      { char: "📈", words: "investimenti guadagno crescita azioni" },
      { char: "📉", words: "perdita calo investimenti mercato" },
      { char: "💵", words: "contanti banconota soldi pagamento" },
      { char: "💶", words: "euro moneta spiccioli risparmio" },
      { char: "🧾", words: "ricevuta scontrino tasse bolletta" },
      { char: "📊", words: "grafico analisi lavoro report" },
      { char: "🏢", words: "azienda ufficio lavoro sede" },
      { char: "💸", words: "spesa pagamento trasferimento soldi" },
      { char: "🖥️", words: "computer lavoro scrivania ufficio" },
      { char: "📱", words: "telefono abbonamento smartphone ricarica" },
      { char: "⌚", words: "orologio accessorio acquisto" },
      { char: "🤝", words: "accordo cliente collaborazione lavoro" },
      { char: "📦", words: "pacco spedizione vendita online" },
      { char: "👔", words: "cravatta lavoro ufficio professionista" },
    ],
  },
  {
    id: "famiglia",
    label: "Famiglia e animali",
    emojis: [
      { char: "🐱", words: "gatto gatti animali veterinario" },
      { char: "🐶", words: "cane cani animali veterinario" },
      { char: "🐾", words: "zampe animali cuccioli pets" },
      { char: "🧸", words: "peluche giocattolo bambino regalo" },
      { char: "👶", words: "neonato bambino pannolini famiglia" },
      { char: "👕", words: "vestiti abbigliamento maglietta shopping" },
      { char: "👟", words: "scarpe sneakers abbigliamento sport" },
      { char: "🎁", words: "regalo compleanno natale dono" },
      { char: "💍", words: "anello matrimonio fidanzamento regalo" },
      { char: "🍼", words: "biberon latte bambino famiglia" },
      { char: "🎓", words: "laurea scuola diploma studio" },
      { char: "🧒", words: "bambino figlio scuola famiglia" },
      { char: "🐟", words: "pesce acquario animali" },
      { char: "🐦", words: "uccello volatile animali" },
      { char: "👗", words: "vestito abbigliamento moda shopping" },
      { char: "🛁", words: "bagno vasca igiene casa" },
      { char: "🎈", words: "festa compleanno bambini" },
      { char: "🐴", words: "cavallo maneggio animali sport" },
    ],
  },
  {
    id: "altro",
    label: "Altro",
    emojis: [
      { char: "🏷️", words: "etichetta categoria altro generico" },
      { char: "⚙️", words: "impostazioni ingranaggio servizi" },
      { char: "🧰", words: "attrezzi bricolage riparazione" },
      { char: "🌟", words: "speciale preferito stella" },
      { char: "❤️", words: "cuore amore donazione" },
      { char: "🔥", words: "fuoco urgente importante" },
      { char: "⏰", words: "sveglia orario promemoria" },
      { char: "📅", words: "calendario data scadenza" },
      { char: "🧩", words: "puzzle hobby altro" },
      { char: "🔔", words: "campanello avviso notifica" },
      { char: "🎗️", words: "causa beneficenza donazione" },
      { char: "🛡️", words: "assicurazione protezione sicurezza" },
      { char: "📚", words: "studio libri scuola corso" },
      { char: "✏️", words: "cancelleria penna scuola ufficio" },
      { char: "🖨️", words: "stampante ufficio stampa" },
      { char: "🌍", words: "mondo viaggio internazionale" },
      { char: "🎉", words: "festa evento celebrazione" },
      { char: "📑", words: "tasse dichiarazione commercialista documenti" },
    ],
  },
];

/** Every emoji, in theme order. */
export const ALL_EMOJIS: string[] = EMOJI_THEMES.flatMap((theme) => theme.emojis.map((entry) => entry.char));

const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

export type EmojiGroup = { label: string; emojis: string[] };

/** Search in Italian: every word must appear in the emoji words or in its theme. */
export function searchEmojis(query: string): EmojiGroup[] {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return EMOJI_THEMES.map((theme) => ({ label: theme.label, emojis: theme.emojis.map((e) => e.char) }));

  const groups: EmojiGroup[] = [];
  for (const theme of EMOJI_THEMES) {
    const found = theme.emojis
      .filter((entry) => {
        const haystack = normalize(`${entry.words} ${theme.label}`);
        return terms.every((term) => haystack.includes(term));
      })
      .map((entry) => entry.char);
    if (found.length > 0) groups.push({ label: theme.label, emojis: found });
  }
  return groups;
}
