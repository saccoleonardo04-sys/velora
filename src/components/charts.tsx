import React, { useEffect, useRef, useState } from "react";
import { dayLabel, shortDate, type Locale } from "../lib/format";

/* ---------------------------- helpers ---------------------------- */

const scale = (value: number, min: number, max: number, out: number) =>
  max === min ? out / 2 : (1 - (value - min) / (max - min)) * out;

/** Catmull-Rom → cubic Bézier, so lines feel drawn rather than plotted. */
function smoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

/* ---------------------------- area chart ---------------------------- */

export function AreaChart({
  points,
  height = 190,
  format,
  ariaLabel,
  secondary,
  secondaryLabel,
}: {
  points: { label: string; value: number }[];
  height?: number;
  format: (value: number) => string;
  ariaLabel: string;
  secondary?: { label: string; value: number }[];
  secondaryLabel?: string;
}) {
  const W = 600;
  const H = height;
  const padTop = 14;
  const padBottom = 10;
  const values = points.map((p) => p.value).concat(secondary?.map((p) => p.value) ?? []);
  const max = Math.max(...values, 1);
  const min = 0;

  const coords = points.map((p, i) => ({
    x: points.length === 1 ? W / 2 : (i / (points.length - 1)) * W,
    y: padTop + scale(p.value, min, max, H - padTop - padBottom),
  }));
  const secondCoords = secondary?.map((p, i) => ({
    x: secondary.length === 1 ? W / 2 : (i / (secondary.length - 1)) * W,
    y: padTop + scale(p.value, min, max, H - padTop - padBottom),
  }));

  const line = smoothPath(coords);
  const area = `${line} L ${coords[coords.length - 1]?.x ?? W} ${H - padBottom} L ${coords[0]?.x ?? 0} ${H - padBottom} Z`;
  const gradientId = React.useId();

  return (
    <div>
      <svg
        className="chart"
        viewBox={`0 0 ${W} ${H}`}
        height={H}
        preserveAspectRatio="none"
        role="img"
        aria-label={ariaLabel}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--lavender)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--lavender)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map((f) => (
          <line
            key={f}
            x1="0"
            x2={W}
            y1={padTop + f * (H - padTop - padBottom)}
            y2={padTop + f * (H - padTop - padBottom)}
            className="chart-grid"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        <path d={area} fill={`url(#${gradientId})`} />
        <path
          d={line}
          className="chart-line draw-line"
          vectorEffect="non-scaling-stroke"
          style={{ ["--dash" as string]: "1600" }}
        />
        {secondCoords ? (
          <path
            d={smoothPath(secondCoords)}
            className="chart-line accent draw-line"
            vectorEffect="non-scaling-stroke"
            strokeDasharray="4 4"
            style={{ ["--dash" as string]: "1600", opacity: 0.75 }}
          />
        ) : null}
        {coords.map((c, i) => (
          <circle key={i} cx={c.x} cy={c.y} r="3.4" className="chart-dot" vectorEffect="non-scaling-stroke">
            <title>{`${points[i].label}: ${format(points[i].value)}`}</title>
          </circle>
        ))}
      </svg>
      <div className="row-between" style={{ marginTop: 8 }}>
        {points.map((p) => (
          <span key={p.label} className="chart-axis" style={{ flex: 1, textAlign: "center" }}>
            {p.label}
          </span>
        ))}
      </div>
      {secondary && secondaryLabel ? (
        <div className="legend" style={{ marginTop: 12 }}>
          <span className="legend-item">
            <span className="legend-swatch" style={{ background: "var(--ink)" }} /> {ariaLabel}
          </span>
          <span className="legend-item">
            <span className="legend-swatch" style={{ background: "var(--lavender)" }} /> {secondaryLabel}
          </span>
        </div>
      ) : null}
    </div>
  );
}

/* ---------------------------- bars ---------------------------- */

export function BarChart({
  data,
  height = 150,
  format,
  activeIndex,
  onSelect,
  ariaLabel,
}: {
  data: { label: string; value: number }[];
  height?: number;
  format: (value: number) => string;
  activeIndex?: number;
  onSelect?: (index: number) => void;
  ariaLabel: string;
}) {
  const W = 600;
  const H = height;
  const max = Math.max(...data.map((d) => d.value), 1);
  const gap = 12;
  const barWidth = (W - gap * (data.length - 1)) / data.length;

  return (
    <div>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} height={H} preserveAspectRatio="none" role="img" aria-label={ariaLabel}>
        {data.map((d, i) => {
          const h = Math.max((d.value / max) * (H - 6), d.value > 0 ? 3 : 1);
          return (
            <rect
              key={d.label + i}
              x={i * (barWidth + gap)}
              y={H - h}
              width={barWidth}
              height={h}
              rx="6"
              className={`chart-bar ${activeIndex === i ? "active" : ""}`}
              onClick={() => onSelect?.(i)}
              style={{ cursor: onSelect ? "pointer" : "default" }}
            >
              <title>{`${d.label}: ${format(d.value)}`}</title>
            </rect>
          );
        })}
      </svg>
      <div className="row-between" style={{ marginTop: 8 }}>
        {data.map((d, i) => (
          <button
            key={d.label + i}
            type="button"
            className="chart-axis"
            style={{
              flex: 1,
              border: 0,
              background: "none",
              cursor: onSelect ? "pointer" : "default",
              color: activeIndex === i ? "var(--ink)" : undefined,
              fontWeight: activeIndex === i ? 600 : 500,
            }}
            onClick={() => onSelect?.(i)}
          >
            {d.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------- donut ---------------------------- */

export function Donut({
  slices,
  size = 168,
  stroke = 16,
  center,
  centerLabel,
  ariaLabel,
}: {
  slices: { label: string; value: number; color: string }[];
  size?: number;
  stroke?: number;
  center?: string;
  centerLabel?: string;
  ariaLabel: string;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  let offset = 0;

  return (
    <div style={{ position: "relative", width: size, height: size, flex: "none" }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={ariaLabel}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--surface-3)" strokeWidth={stroke} />
        {slices.map((slice) => {
          const portion = total > 0 ? slice.value / total : 0;
          const dash = portion * circumference;
          const dashOffset = -offset * circumference;
          offset += portion;
          return (
            <circle
              key={slice.label}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={slice.color}
              strokeWidth={stroke}
              strokeDasharray={`${Math.max(dash - 2, 0)} ${circumference}`}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
              style={{ transition: "stroke-dasharray 0.7s var(--ease)" }}
            >
              <title>{`${slice.label}: ${Math.round(portion * 100)}%`}</title>
            </circle>
          );
        })}
      </svg>
      {center ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeContent: "center",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 19, fontWeight: 600, letterSpacing: "-0.02em" }}>{center}</div>
          {centerLabel ? <div className="tiny">{centerLabel}</div> : null}
        </div>
      ) : null}
    </div>
  );
}

/* ---------------------------- progress ring ---------------------------- */

export function Ring({
  value,
  size = 56,
  stroke = 5,
  tone = "var(--blue)",
  label,
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  tone?: string;
  label: string;
  children?: React.ReactNode;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(value, 1));
  return (
    <div style={{ position: "relative", width: size, height: size, flex: "none" }} role="img" aria-label={`${label}: ${Math.round(clamped * 100)}%`}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--surface-3)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={tone}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${clamped * circumference} ${circumference}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dasharray 0.8s var(--ease)" }}
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "grid", placeContent: "center" }}>
        {children ?? <span style={{ fontSize: 11, fontWeight: 600 }}>{Math.round(clamped * 100)}%</span>}
      </div>
    </div>
  );
}

/* ---------------------------- days: touch and drag ---------------------------- */

export type DayDatum = { date: string; income: number; expenses: number; net: number };

/** Income and expenses day by day. Touch, drag or hover a day to read it.
 *  A tap outside, Escape or leaving with the mouse goes back to the overview. */
export function DayChart({
  days,
  format,
  locale,
  height = 132,
}: {
  days: DayDatum[];
  format: (value: number) => string;
  locale: Locale;
  height?: number;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const pick = (clientX: number) => {
    const el = ref.current;
    if (!el || days.length === 0) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0) return;
    const ratio = (clientX - rect.left) / rect.width;
    const next = Math.max(0, Math.min(days.length - 1, Math.floor(ratio * days.length)));
    setIndex(next);
  };

  // A tap outside the chart, or Escape, goes back to the overview.
  useEffect(() => {
    if (index === null) return;
    const onDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setIndex(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIndex(null);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [index]);

  const max = Math.max(...days.map((d) => Math.max(d.income, d.expenses)), 1);
  const active = index !== null ? days[index] : null;
  const quiet = active ? active.income === 0 && active.expenses === 0 : false;

  return (
    <div className="day-chart-wrap">
      <div className={`day-readout ${active ? "is-active" : ""}`} key={active ? active.date : "overview"}>
        {active ? (
          <>
            <div className="row-between" style={{ alignItems: "baseline" }}>
              <span className="day-readout-date">{dayLabel(active.date, locale)}</span>
              {quiet ? (
                <span className="tiny">Nessun movimento</span>
              ) : (
                <span className="tiny num" style={{ color: active.net >= 0 ? "var(--positive)" : "var(--negative)" }}>
                  Saldo {format(active.net)}
                </span>
              )}
            </div>
            {quiet ? null : (
              <div className="day-readout-values">
                <span>
                  <span className="tiny">Entrate</span>
                  <span className="num" style={{ color: "var(--positive)" }}>
                    {format(active.income)}
                  </span>
                </span>
                <span>
                  <span className="tiny">Uscite</span>
                  <span className="num">{format(active.expenses)}</span>
                </span>
              </div>
            )}
          </>
        ) : (
          <span className="tiny">Tocca un giorno per vedere entrate, uscite e saldo.</span>
        )}
      </div>

      <div
        ref={ref}
        className={`day-chart ${dragging ? "is-dragging" : ""}`}
        style={{ height }}
        role="img"
        aria-label="Entrate e uscite giorno per giorno"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          setDragging(true);
          pick(event.clientX);
        }}
        onPointerMove={(event) => {
          if (dragging) pick(event.clientX);
          else if (event.pointerType === "mouse") pick(event.clientX);
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onPointerLeave={(event) => {
          if (!dragging && event.pointerType === "mouse") setIndex(null);
        }}
      >
        <div className="day-bars">
          {days.map((d, i) => (
            <div key={d.date} className={`day-col ${i === index ? "is-active" : ""}`}>
              <span className="day-bar income" style={{ height: `${(d.income / max) * 100}%` }} />
              <span className="day-bar expense" style={{ height: `${(d.expenses / max) * 100}%` }} />
            </div>
          ))}
        </div>
        {index !== null ? (
          <span className="day-guide" style={{ left: `${((index + 0.5) / days.length) * 100}%` }} />
        ) : null}
      </div>

      <div className="row-between" style={{ marginTop: 8 }}>
        <span className="tiny">{days.length ? shortDate(days[0].date, locale) : ""}</span>
        <span className="legend">
          <span className="legend-item">
            <span className="legend-swatch" style={{ background: "var(--positive)" }} /> Entrate
          </span>
          <span className="legend-item">
            <span className="legend-swatch" style={{ background: "var(--ink)" }} /> Uscite
          </span>
        </span>
        <span className="tiny">{days.length ? shortDate(days[days.length - 1].date, locale) : ""}</span>
      </div>
    </div>
  );
}

/* ---------------------------- sparkline ---------------------------- */

export function Sparkline({ values, height = 36, tone = "var(--ink-3)" }: { values: number[]; height?: number; tone?: string }) {
  const W = 120;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const coords = values.map((v, i) => ({
    x: values.length === 1 ? W / 2 : (i / (values.length - 1)) * W,
    y: scale(v, min, max, height - 4) + 2,
  }));
  return (
    <svg viewBox={`0 0 ${W} ${height}`} width="100%" height={height} preserveAspectRatio="none" aria-hidden="true">
      <path d={smoothPath(coords)} fill="none" stroke={tone} strokeWidth="1.6" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
    </svg>
  );
}
