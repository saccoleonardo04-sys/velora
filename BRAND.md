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
  Source: `public/velora-logo.svg` and the component `VeloraMark`.
- **App icon:** the same V on a near-black `#14171C` tile with 23% corner radius.
  Files: `public/icon.svg`, `public/favicon.svg`, and the component `VeloraIcon`.
  The sidebar uses this icon: a small dark tile reads better than a bare mark on white.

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
- Page entrance: 10px rise + fade, blocks stagger by 40ms.
- Every press scales the control down; a ripple starts where the finger lands.
- Hover lift only on devices with a mouse. All effects off with `prefers-reduced-motion`.

## 8. Components

- **Button:** pill, 40px (32 small, 46 large). Primary = ink fill; accent = blue;
  ghost = outline; quiet = text only; danger = red tint. Press = scale 0.965.
- **Field:** label 12px, 42px input, focus ring `0 0 0 3px` blue tint, error ring red,
  error text with icon, hint text below.
- **Segmented control:** 3px inset track, selected pill uses the surface colour.
- **Toggle:** 44×26, spring thumb, blue when on; the thumb stretches on press.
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
