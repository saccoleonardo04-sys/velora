# VELORA

**Your money. Your clarity. Your future.**

VELORA is a personal finance app: dashboard, transactions, budgets, savings goals,
analytics, a local assistant, onboarding, settings, light and dark themes.
It is free, with no subscription, no account and no paid service.

App online: <https://velora-qi1ne2.freebuff.site/>

## Stack

- React 18 + TypeScript, built with Vite 5.
- No UI kit, no icon package, no chart library: the design system, the icon set and
  the charts are written in this repository (SVG + CSS).
- Data in `localStorage`, key `velora.state.v1`. No backend, no external API.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # type check + production build in dist/
npm run preview  # serve the production build
```

## Architecture

```
src/
  App.tsx              route table + shell + new transaction dialog + tap ripple
  router.tsx           history API routing (pushState, popstate, Link)
  store.tsx            state, persistence, actions, toasts
  model.ts             types, demo dataset, pure financial selectors
  lib/format.ts        currency, dates, percentages, amount parsing
  lib/assistant.ts     rule-based answer engine (no network)
  components/          ui.tsx, icons.tsx, charts.tsx, shell.tsx
  pages/               Onboarding, Dashboard, Transactions, TransactionDetail,
                       Budgets, Goals, Analytics, Assistant, Settings, TransactionForm
public/                logo, favicon and app icon (SVG)
```

Data model (same concepts as Cashew's Drift tables: transactions, categories,
category budget limits, objectives):

- `Transaction` — date, merchant, amount, type, category, method, notes, `demo` flag.
- `Category` — name, kind, colour, icon.
- `Budget` — category, limit, period (monthly or weekly).
- `Goal` — name, target, saved, target date, monthly contribution.
- `NotificationItem` — local alert, read/unread.
- `Settings` — name, currency, locale, theme, week start, notifications, display.

All money figures come from these selectors. Nothing is hardcoded in the UI.

## Routes

| Path | Screen |
| --- | --- |
| `/` | Dashboard |
| `/transactions` | Transaction list, search, filters, sorting, pagination |
| `/transactions/:id` | Transaction detail, edit, delete |
| `/budgets` | Category budgets, progress, warnings |
| `/goals` | Savings goals, contributions, milestones |
| `/analytics` | Trends, weekly/monthly/yearly views, categories, insights |
| `/assistant` | Local financial assistant |
| `/notifications` | Notification centre and preferences |
| `/settings` | Profile, appearance, region, privacy, data, free-product statement |

Any other path shows a not-found screen with a way back.

## Free product rules

- No subscription, tier, paywall or trial anywhere in the code.
- No paid dependency. Runtime dependencies: `react`, `react-dom` (MIT).
  Dev dependencies: `vite`, `@vitejs/plugin-react`, `typescript`, `@types/react`,
  `@types/react-dom` (MIT).
- Hosting on Freebuff Sites (free tier). Local storage means no database cost.
- The assistant uses local logic only: no AI API, no key, no per-request cost.
- No analytics, no tracking pixels, no third-party scripts.

## Data and privacy

- Everything stays in the browser profile that uses the app.
- Export: Settings → Sicurezza e privacy → Esporta dati (JSON).
- Import the same file to restore a backup.
- Delete: Settings → Dati → Cancella tutto.
- Demo data is marked `demo: true`, shows a "Demo" badge and can be removed in one click.
- There is no login and no encryption beyond what the browser provides. The app says this
  in the interface instead of implying protection it does not have.

## Motion and touch

- Page change: 10px rise + fade, blocks stagger by 40ms.
- Press feedback: buttons and rows scale down, a soft ripple starts where you touch.
- Hover lift only on devices with a mouse (`@media (hover: hover)`).
- Everything is off when the system asks for reduced motion.

## Known limits

- No bank connection, no CSV import, no multi-device sync, no accounts.
- The assistant answers in Italian with fixed intents; it does not understand free-form
  language beyond keyword matching.
- Charts use the browser viewport; very small screens hide some axis labels.
- Data in `localStorage` is lost if the user clears browsing data.
- No automated test suite yet; checks so far are the TypeScript build and manual
  browser passes over every route at mobile and desktop widths.

## Design

See [BRAND.md](BRAND.md) for palette, type scale, spacing, radii, motion and component rules.
