/** The printable report: real A4 pages, built as fixed boxes so nothing is cut in half. */

import React from "react";
import type { Locale } from "../lib/format";
import {
  reportDay,
  reportLongDate,
  reportMoney,
  type ReportCategoryTotal,
  type ReportCurrencyBlock,
  type ReportData,
  type ReportMonth,
  type ReportRow,
} from "../lib/report";

/* Heights in millimetres. A page is 297mm tall with 16mm top and 20mm bottom padding. */
const PAGE_H = 249;
const ROW = 7.2;
const HEAD = 7.5;
const MONTH = 10;

type Section = { month: string; rows: ReportRow[] };
type MovePage = { sections: Section[] };

/** Pack the rows into pages: a row is never split, a month heading never ends a page alone. */
function paginateMovements(months: ReportMonth[]): MovePage[] {
  const pages: MovePage[] = [];
  let page: MovePage = { sections: [] };
  let used = 0;
  let section: Section | null = null;

  for (const month of months) {
    for (const row of month.rows) {
      const needsHeading = !section || section.month !== month.label;
      if (used + (needsHeading ? MONTH + HEAD : 0) + ROW > PAGE_H) {
        pages.push(page);
        page = { sections: [] };
        used = 0;
        section = null;
      }
      if (!section || section.month !== month.label) {
        section = { month: month.label, rows: [] };
        page.sections.push(section);
        used += MONTH + HEAD;
      }
      section.rows.push(row);
      used += ROW;
    }
  }
  pages.push(page);
  return pages;
}

function chunk<T>(items: T[], size: number): T[][] {
  if (items.length === 0) return [[]];
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

type CategoryRow = ReportCategoryTotal & { type: "income" | "expense" };

function categoryRows(block: ReportCurrencyBlock): CategoryRow[] {
  return [
    ...block.expenseCategories.map((item) => ({ ...item, type: "expense" as const })),
    ...block.incomeCategories.map((item) => ({ ...item, type: "income" as const })),
  ].sort((a, b) => b.amount - a.amount);
}

function Cover({ data, locale }: { data: ReportData; locale: Locale }) {
  const wallets = data.wallets.map((wallet) => wallet.name).join(", ");
  return (
    <div className="report-cover">
      <div className="report-cover-brand">
        <img src="/velora-mark.png" alt="" className="report-mark" />
        <span className="report-wordmark">VELORA</span>
      </div>
      <div className="report-cover-body">
        <span className="report-eyebrow">Report dei movimenti</span>
        <h1 className="report-title">
          {reportLongDate(data.from, locale)}
          <span className="report-title-sep"> — </span>
          {reportLongDate(data.to, locale)}
        </h1>
        <p className="report-cover-line">{wallets || "Nessun portafoglio"}</p>
        <p className="report-cover-line report-muted">
          {data.count === 1 ? "1 movimento" : `${data.count} movimenti`} ·{" "}
          {data.currencies.map((block) => block.currency).join(", ")}
        </p>
      </div>
      <div className="report-cover-foot">
        <span>Creato il {reportLongDate(data.created.slice(0, 10), locale)}</span>
        <span className="report-muted">Dati salvati solo su questo dispositivo</span>
      </div>
    </div>
  );
}

function SummaryPage({
  block,
  locale,
  rows,
  continued,
}: {
  block: ReportCurrencyBlock;
  locale: Locale;
  rows: CategoryRow[];
  continued: boolean;
}) {
  return (
    <div className="report-body">
      <div className="report-page-head">
        <h2 className="report-h2">Riepilogo</h2>
        <span className="report-chip">{block.currency}</span>
      </div>

      {continued ? null : (
        <div className="report-metrics">
          <div>
            <span className="report-label">Entrate</span>
            <span className="report-metric report-positive">{reportMoney(block.income, block.currency)}</span>
          </div>
          <div>
            <span className="report-label">Uscite</span>
            <span className="report-metric">{reportMoney(block.expenses, block.currency)}</span>
          </div>
          <div>
            <span className="report-label">Saldo del periodo</span>
            <span className={`report-metric ${block.net >= 0 ? "report-positive" : "report-negative"}`}>
              {reportMoney(block.net, block.currency)}
            </span>
          </div>
        </div>
      )}

      <h3 className="report-h3">{continued ? "Totali per categoria (continua)" : "Totali per categoria"}</h3>
      <div className="report-cats">
        {rows.map((row) => (
          <div className="report-cat" key={`${row.type}-${row.category.id}`}>
            <span className="report-cat-emoji">{row.category.emoji}</span>
            <span className="report-cat-name">{row.category.name}</span>
            <span className="report-cat-count">{row.count === 1 ? "1 movimento" : `${row.count} movimenti`}</span>
            <span className={`report-cat-amount ${row.type === "income" ? "report-positive" : ""}`}>
              {row.type === "income" ? "+" : "−"}
              {reportMoney(row.amount, block.currency)}
            </span>
          </div>
        ))}
        {rows.length === 0 ? <p className="report-empty">Nessun movimento nel periodo.</p> : null}
      </div>
    </div>
  );
}

function MovementsPage({ page, locale, period }: { page: MovePage; locale: Locale; period: string }) {
  return (
    <div className="report-body">
      <div className="report-page-head">
        <h2 className="report-h2">Movimenti</h2>
        <span className="report-muted report-small">{period}</span>
      </div>

      {page.sections.map((section, index) => (
        <div key={`${section.month}-${index}`}>
          <div className="report-month">{section.month}</div>
          <div className="report-row report-row-head">
            <span>Data</span>
            <span>Descrizione</span>
            <span>Categoria</span>
            <span className="report-right">Importo</span>
          </div>
          {section.rows.map((row) => (
            <div className="report-row" key={row.id}>
              <span className="report-muted">{reportDay(row.date, locale)}</span>
              <span className="report-desc">{row.merchant}</span>
              <span className="report-cat-cell">
                <span className="report-cat-emoji">{row.category.emoji}</span>
                {row.category.name}
              </span>
              <span className={`report-right report-amount ${row.type === "income" ? "report-positive" : ""}`}>
                {row.type === "income" ? "+" : "−"}
                {reportMoney(row.amount, row.currency)}
              </span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function ClosingPage({ data, locale }: { data: ReportData; locale: Locale }) {
  return (
    <div className="report-body">
      <h2 className="report-h2">Saldo di fine periodo</h2>
      <p className="report-muted report-small">
        Calcolato al {reportLongDate(data.to, locale)}: saldo iniziale dei portafogli più i movimenti fino a quella data.
      </p>
      <div className="report-closing">
        {data.currencies.map((block) => (
          <div className="report-closing-row" key={block.currency}>
            <span>{block.currency}</span>
            <span className={`report-closing-amount ${block.endBalance >= 0 ? "" : "report-negative"}`}>
              {reportMoney(block.endBalance, block.currency)}
            </span>
          </div>
        ))}
      </div>
      <p className="report-muted report-small">
        {data.count === 1 ? "1 movimento nel periodo" : `${data.count} movimenti nel periodo`}. Nessuna conversione tra
        valute: ogni totale resta nella sua.
      </p>
    </div>
  );
}

export function ReportPages({ data, locale }: { data: ReportData; locale: Locale }) {
  const period = `${reportLongDate(data.from, locale)} — ${reportLongDate(data.to, locale)}`;
  const contents: React.ReactNode[] = [];

  contents.push(<Cover data={data} locale={locale} key="cover" />);

  for (const block of data.currencies) {
    const rows = categoryRows(block);
    const pages = chunk(rows, 26);
    pages.forEach((slice, index) => {
      contents.push(
        <SummaryPage block={block} locale={locale} rows={slice} continued={index > 0} key={`sum-${block.currency}-${index}`} />,
      );
    });
  }

  const months = data.currencies.flatMap((block) => block.months);
  const movePages = paginateMovements(months);
  movePages.forEach((page, index) => {
    contents.push(<MovementsPage page={page} locale={locale} period={period} key={`mov-${index}`} />);
  });

  contents.push(<ClosingPage data={data} locale={locale} key="closing" />);

  const numbered = contents.length - 1;

  return (
    <div className="report-pages">
      {contents.map((content, index) => (
        <div className="report-frame" key={index}>
          <section className={`report-page ${index === 0 ? "report-page-cover" : ""}`}>
            {content}
            {index === 0 ? null : (
              <footer className="report-foot">
                <span>VELORA · Report</span>
                <span>
                  Pagina {index} di {numbered}
                </span>
              </footer>
            )}
          </section>
        </div>
      ))}
    </div>
  );
}
