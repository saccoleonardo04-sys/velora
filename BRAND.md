# VELORA — brand and design system

## 1. Brand

- **Name:** VELORA (always uppercase in the wordmark, normal case in text).
- **Tagline:** Your money. Your clarity. Your future.
- **Idea:** calm precision. A financial tool that removes noise instead of adding features.
- **Voice:** short sentences, no hype, no promises about money. When a number is missing,
  the product says so.
- **Logo:** the official "V". Two thick ribbons with round ends: the left one deep violet,
  the right one light lavender at the top that falls to violet at the base. The ribbons meet
  at a rounded base. Light comes from the top right. No tile, no border, no line.
  Left arm `#5527AE` → `#6C33C8` → `#7C43D9`; right arm `#EFE8FC` → `#C6ADF2` → `#9B6FE0` → `#7B47D1`.
  Source file: `files/velora_V.png` (1600 × 1600). The drawing is used as it is: the
  background is cut and the drawing is trimmed to 1052 × 874. Never rebuild it as paths.
  `node tools/build-mark.mjs` regenerates every size from that file.
- **App icon:** the same V on a near-black `#14171C` tile with 23% corner radius.
  Files: `velora/public/velora-mark.png` (bare V, transparent), `icon-192.png`,
  `icon-512.png`, `icon-maskable-512.png`, `favicon-48.png`, `favicon-96.png`, `apple-touch-icon.png`.
  In the app the V comes from `<VeloraMark>` in `src/components/icons.tsx` (an image, ratio 1052:874).

Wordmark rules: mark + "VELORA" with 0.24em letter spacing, tagline below in 10px.
Never stretch, never recolour outside the gradient, never place on busy imagery.

## 2. Art direction

Premium, quiet, precise. Large margins, few borders, one accent at a time.
Surfaces are flat by default; depth comes from a single soft shadow.
Glass is used only where the interface floats over content: top bar, bottom navigation, dialogs.

## 3. Colour

Light theme

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#F4F3F0` | warm white page |
| `--surface` | `#FFFFFF` | cards, sheets |
| `--surface-2/3` | `#FAF9F7` / `#F2F1EE` | insets, chips, tracks |
| `--ink` | `#15171B` | graphite text, primary buttons |
| `--ink-2/3/4` | `#4A4F57` / `#82878F` / `#A8ACB2` | secondary, tertiary, disabled |
| `--lavender` | `#9B85DD` | progress, highlights, brand gradient |
| `--blue` | `#2E6BFF` | single call to action, focus ring |
| `--positive` | `#1F8A5B` | income, on track |
| `--negative` | `#C0392B` | expenses over limit, destructive |
| `--warning` | `#A6700A` | 80% budget threshold |

Dark theme: `--bg #0C0E11`, `--surface #14171C`, `--ink #F2F1EE`, accents lightened
(`#B7A3E8`, `#6E9BFF`) to keep contrast. Both themes meet AA for body text; never place
`--ink-3` text under 12px on `--bg`.

## 4. Typography

System sans stack (`-apple-system`, `Inter`, `Segoe UI`, `Roboto`), tabular figures everywhere.

| Role | Size | Weight | Tracking |
| --- | --- | --- | --- |
| Display | 40–54px | 600 | −0.035em |
| H1 | 31px | 600 | −0.03em |
| H2 | 24px | 600 | −0.024em |
| H3 | 19px | 600 | −0.018em |
| Body | 14px | 400–500 | 0 |
| Small | 13px | 400 | 0 |
| Eyebrow | 11px | 600 | 0.14em uppercase |

Money uses `.num` (tabular, −0.02em) so digits align in columns.

## 5. Spacing, grid, radius

- Spacing scale: 4, 8, 12, 16, 20, 24, 32, 40, 56, 72.
- Page: max 1180px, 24px gutters, 72px bottom padding; mobile 16px gutters + 96px for the bar.
- Grid: 12 columns implied; cards use 2/3/4 column groups that collapse at 1180px and 900px.
- Radii: 6 / 10 / 14 / 20 / 28 / pill. Cards 20, dialogs 28, controls 10–14, buttons pill.

## 6. Elevation and borders

- Default card: 1px `rgba(21,23,27,0.08)` border, no shadow.
- Raised (hero, dialog): `0 32px 70px -40px rgba(16,18,22,0.5)`.
- Never combine heavy shadow and heavy border.

## 7. Motion

- Duration 160–420ms, `cubic-bezier(0.22, 1, 0.36, 1)`; toggles use a spring curve.
- Page entrance: 10px rise + fade. Charts draw once with `stroke-dashoffset`.
- `prefers-reduced-motion: reduce` removes animation and transition duration.

## 7b. Navigation (2.0)

- Five sections: Panoramica, Portafogli, Movimenti, Budget, Altro. Analisi, Obiettivi, Assistente,
  Notifiche and Impostazioni open from Altro on the phone and sit in the sidebar on desktop.
- Wallets are called "Portafogli" in the interface, never "conti" or "account". Each one has a
  type (Conto, Contanti, Carta, Risparmio), a starting balance and its own total. A movement
  always belongs to one wallet and the form starts from the wallet used last.
- Phone: floating glass bar, 10px from the edge, 26px radius, 7px inner padding. The active
  label is a full violet pill that slides with a spring (300ms, overshoot 0.32).
- One main action per screen: a 58px violet circle at the bottom right, 92px above the edge.
  Hidden on Altro, Notifiche, Impostazioni and on a single movement.
- Sheet: dialogs rise from the bottom edge on the phone (92dvh max, 26px top radius). The
  floating nav and the install chip hide while a sheet is open, so no button is covered.

## 7c. Currency (money, never mixed)

- Every wallet has its own currency (EUR, USD, GBP, CHF, JPY, CAD, AUD, BRL, MXN, INR). EUR is the
  default. The main currency lives in Settings and drives the general total, budgets and analytics.
- Amounts are written in the format of their currency: `1.234,56 EUR`, `$1,234.56`. Never a plain
  number without its currency.
- No exchange rate exists anywhere. The general total only adds wallets in the main currency; the
  other currencies are listed apart with their own total. Budgets use main-currency movements only.
- Changing the currency of a wallet that already has movements asks for confirmation first: the
  numbers stay the same, only their currency changes.
- Demo data stays in EUR whatever the main currency is.

## 7d. Local access (no online account)

- Order at start: welcome screen, then the local access (email + password), then the app. The
  welcome screen has one button, "Inizia", and the note "Nessuna carta richiesta". No Google
  button, no sign-in service, no account on a site.
- The password is hashed with PBKDF2-SHA256 and a random salt, and kept in the same local storage
  as the rest. Nothing is sent anywhere. The interface says in plain Italian that the password
  cannot be recovered, because the data lives on the phone.
- Every full page load asks for the password again; moving inside the app does not. "Esci" lives in
  Settings (with a confirmation) and does not delete anything.
- Profile page (`/profile`, from Altro or Settings): name, email and a photo picked from the phone.
  The photo is cut square, resized to 256px and kept as a small data URL, shown round. The V stays
  the app mark; the photo is the user's.
- Production builds carry a Content-Security-Policy that allows only our own files, so the tracking
  beacon the host adds is blocked as well.

## 7e. Backup

- Settings → Backup holds the two actions: "Esporta i dati" and "Importa i dati". One JSON file, no
  server. Name: `velora-backup-YYYY-MM-DD.json`.
- The file carries movements, categories, wallets with their currencies, budgets, goals and settings,
  profile included. It never carries the local access, so the password stays on the phone.
- Export confirms with the counts. Import shows a summary (file, date, movements, wallets) and asks
  before replacing. A file that is not a VELORA backup is refused with a plain Italian message and
  nothing changes.
- After an import the access and password stay as they are: only the data is replaced.

## 7k. Aiuto

- `/help`, reached from Altro and from the sidebar. Seven written questions, no chat, no AI.
- Search on top: lower case, accents removed (`normalize("NFD")`), every word must appear in the question or
  in its answer. No result: a kind line plus the mail link.
- One question open at a time. The panel opens with `grid-template-rows: 0fr → 1fr`, 260ms; closed answers are
  `visibility: hidden`, so a screen reader skips them. Reduced motion removes the transition.
- The answers follow the code: `localStorage`, backup export/import that replaces the data, password that cannot
  be recovered, offline after the first visit, wallets with their own currency, built-in categories without rename,
  report from Impostazioni → Report PDF.
- One address only: veloraitalia@proton.me, `mailto:` with subject "Aiuto Velora" in both places.

## 7m. Presentazione e immagine per i link

- `/presentazione` is the public page: "I tuoi soldi, in ordine.", one line, four points (dati sul telefono,
  portafogli e valute, categorie con emoji, report PDF), the phone shot, "Apri Velora" twice, the usual footer.
  Reached from the welcome screen with "Scopri cosa fa Velora" and from the header button.
- Nothing in English is left: the sidebar tag is "Sul tuo telefono", the manifest name is "VELORA — I tuoi soldi,
  in ordine.". The first screen already said "I tuoi soldi, in ordine.".
- Sharing image: `public/og-velora.png`, 1200 × 630, PNG 173 kB. Light background, the purple V, VELORA,
  "I tuoi soldi, in ordine.", "Dati solo sul tuo telefono". Made in a 1200 × 630 box in the browser with
  `scale: "css"`, so the pixels are real. Redo it the same way if the words change.
- Meta in `index.html`: og:type, site_name, locale, title, description, url, image (absolute, with width, height,
  type, alt) and twitter:card `summary_large_image`. `scripts/pages.mjs` copies them into the other pages.
- `public/anteprima-app.png` (402 × 860) is the phone shot in the presentation.

## 7l. Privacy, Termini, Contatti, 404

- `/privacy`, `/termini`, `/contatti` are public: no app shell, no access. A brand line, the title, short cards,
  then a footer with the three links and the single address veloraitalia@proton.me (`mailto:` with subject "Velora").
- The 404 is its own page: centered card, the V, "Questa pagina non esiste", one kind line, "Torna all'app".
- Status codes come from `deploy/velora/worker.js`: real files keep their response, app routes get the shell with
  200, everything else gets `404.html` with 404. A missing page never answers with the home any more.
- `scripts/pages.mjs` runs after `vite build` and writes `dist/privacy/index.html`, `dist/termini/index.html`,
  `dist/contatti/index.html` and `dist/404.html` from the built `index.html`, changing only the title, the
  description and the content of `#root`. The text lives in `src/pages/legal.tsx` and in that script: change both.
- Titles and descriptions: "Privacy — VELORA", "Termini — VELORA", "Contatti — VELORA", "Pagina non trovata —
  VELORA" (plus `noindex` on the 404). `useDocumentTitle` keeps them right when you move inside the app.
- In the app the three links sit at the bottom of Impostazioni, after the free-VELORA card.
- The words stay honest: data in the browser, no cloud account, no tracking, no ads, no statistics, the backup is
  a file you keep, the password cannot be recovered, and the app is not financial advice.

## 7j. Polish

- One shadow scale: cards `--shadow-sm`, press `--shadow-md` with a 1px lift, hero cards included.
  `.card:has(:active)` makes the lift work when the finger lands on text or a button inside the card.
- The balance and the monthly figures count to their new value in 460ms (ease-out cubic) through
  `useAnimatedNumber`; numbers use tabular figures, so nothing jumps. Off with "riduci animazioni".
- Header: hairline plus a soft shadow below it. Bottom bar: soft shadow and a 1px light line inside.
  No heavy glass, no new colours.
- Text colours were checked: light ink-3 #666C75 (4.6:1 on the page, 5.3:1 on white), positive
  #1A774E (5.5:1), warning #8F5F08 (5.5:1); dark ink-3 #868B93 (5.7:1 on the dark page).

## 7i. Report PDF

- Settings → "Report PDF" → `/report`. Pick a period (from / to, with the shortcuts Questo mese, Mese scorso,
  Quest'anno, Tutto) and the wallets (all preselected, chips to remove one).
- The report is real A4, built as fixed pages: cover, one summary page per currency, the movements by
  month, then the closing balance. Nothing is left to the browser's page breaking.
- Pages are 210 × 297 mm with 16/18/20 mm margins, a footer with the page number, rows of 7.2 mm that
  never split. A month heading repeats when a month continues on the next page.
- Amounts always show the code (`1.234,56 EUR`), one block per currency, never converted. A day or a
  category with no movements is left out; an empty day is never a row of zeros.
- "Stampa o salva PDF" calls the browser print dialog: `@page { size: A4; margin: 0 }`, the app chrome is
  hidden, every page breaks after itself. In the dialog the user picks A4 and "Salva come PDF".
- The old-save rule holds: a movement with no wallet belongs to the first wallet, exactly like `walletOf`.

## 7h. Day chart

- Home, card "Entrate e uscite": two thin bars per day, income green and expenses ink, last 7, 30 or
  90 days. One scale for both bars, so a day is read at a glance.
- Touch, drag or hover a day: a light guide line and a soft column highlight follow the finger, and
  the readout above shows "dom 14 dic", Entrate, Uscite and Saldo. A tap outside, Escape or the
  mouse leaving the chart goes back to the overview.
- A day with no movements says "Nessun movimento": never a row of zeros.
- `dailySeries` in `model.ts` returns every day of the range, empty days included. Values are in the
  main currency only, like the rest of the page.
- `prefers-reduced-motion` removes the guide transition and the readout fade: the values change at once.

## 7g. Motion

- Opening: the V fades in with a small scale (0.86 → 1) while the app rises behind it. The splash
  leaves on the second painted frame, never waits for data, and has a hard cap of one second.
- Sections: fade with a 6px rise and a 0.4% scale, 260ms. Sheets: `pop` in, `sheet-out` down on the
  phone, 180ms out. One curve for everything: `--ease` = cubic-bezier(0.22, 1, 0.36, 1).
- A closing sheet stays mounted for its 180ms exit, so nothing snaps away.
- `prefers-reduced-motion: reduce` removes the splash and every duration (0.001ms), and the sheet
  closes at once: no movement, only the change.
- The first paint already uses the right background, so a dark phone never shows a white frame.

## 7f. Category emoji

- 148 native emoji in eight themes: Spesa e cibo, Casa, Trasporti, Salute e sport, Tempo libero e
  viaggi, Soldi e lavoro, Famiglia e animali, Altro. Data and Italian words live in `lib/emojis.ts`.
- The chooser has a search field on top: Italian words and synonyms, accents ignored, every word
  must match. Six columns on the phone, eight on desktop, 44px targets, the list scrolls inside.
- The same chooser creates a category and changes the emoji of one that already exists (Settings →
  Categorie, tap the tile). Built-in categories keep their name and colour; the chosen emoji wins and
  survives a reload. Old saves without an emoji get the built-in one.

## 8. Components

- **Button:** pill, 40px (32 small, 46 large). Primary = ink fill; accent = blue;
  ghost = outline; quiet = text only; danger = red tint. Press = scale 0.975.
- **Field:** label 12px, 42px input, focus ring `0 0 0 3px` blue tint, error ring red,
  error text with icon, hint text below.
- **Segmented control:** 3px inset track, selected pill uses the surface colour.
- **Toggle:** 44×26, spring thumb, blue when on.
- **Card:** 20px radius, 20px padding, title + subtitle + optional action.
- **Badge:** 22px pill, 6 tones, optional dot.
- **Progress bar:** 8px, tone by state (positive, warning, negative, lavender, blue).
- **Dialog:** centred, 560px, focus trap, Esc to close, primary action on the right.
- **List row:** 38px icon tile, title, meta, right-aligned amount. Demo rows carry a badge.
- **Empty state:** 92px icon tile, one sentence of explanation, one action.
- **Toast:** ink pill at the bottom, 3.2s, announced with `aria-live`.

## 9. Accessibility

- Skip link to `#main`, `aria-current="page"` on navigation, visible focus ring on every control.
- Dialogs trap focus and restore the body scroll lock on close.
- Charts expose `role="img"` with an explicit label and per-point titles.
- Toggles are `role="switch"` with `aria-checked`; progress bars use `aria-valuenow`.
- Contrast targets: 4.5:1 for body text, 3:1 for large text and UI borders.

## 10. Charts

- Area chart: smooth Catmull-Rom curve, gradient fill at 55% → 0, 3 grid lines, labelled months.
- Bars: 6px radius, active bar in ink, hover in lavender, values in `title`.
- Donut: 16px stroke, 2px gaps, centre holds the total.
- Rings: 5–6px stroke for goals and totals.
- Always show the period and the unit; never imply a forecast without labelling it as such.
