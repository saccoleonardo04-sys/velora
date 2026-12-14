import React, { useEffect, useId, useRef, useState } from "react";
import { Icon } from "./icons";

/* ---------------------------- button ---------------------------- */

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "accent" | "ghost" | "quiet" | "danger";
  size?: "sm" | "md" | "lg";
  block?: boolean;
  icon?: React.ReactNode;
};

export function Button({ variant = "primary", size = "md", block, icon, className = "", children, ...rest }: ButtonProps) {
  const classes = [
    "btn",
    variant === "primary" ? "btn-primary" : variant === "accent" ? "btn-accent" : `btn-${variant}`,
    size !== "md" ? `btn-${size}` : "",
    block ? "btn-block" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <button type="button" className={classes} {...rest}>
      {icon}
      {children}
    </button>
  );
}

export function IconButton({
  label,
  children,
  bare,
  className = "",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string; bare?: boolean }) {
  return (
    <button
      type="button"
      className={`icon-btn ${bare ? "bare" : ""} ${className}`}
      aria-label={label}
      title={label}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ---------------------------- structure ---------------------------- */

export function Card({
  children,
  className = "",
  as = "section",
  ...rest
}: { children: React.ReactNode; className?: string; as?: "section" | "div" | "article" } & React.HTMLAttributes<HTMLElement>) {
  const Tag = as as React.ElementType;
  return (
    <Tag className={`card ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

export function CardHead({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="card-head">
      <div>
        <div className="card-title">{title}</div>
        {sub ? <div className="card-sub">{sub}</div> : null}
      </div>
      {action}
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
  dot,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "positive" | "negative" | "warning" | "lav" | "blue";
  dot?: boolean;
}) {
  return (
    <span className={`badge ${tone !== "neutral" ? `badge-${tone}` : ""}`}>
      {dot ? <span className="dot" /> : null}
      {children}
    </span>
  );
}

/* ---------------------------- controls ---------------------------- */

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  label: string;
}) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <div className="switch-row">
      <div>
        <div className="h4">{label}</div>
        {description ? <div className="small" style={{ marginTop: 2 }}>{description}</div> : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        className="toggle"
        onClick={() => onChange(!checked)}
      />
    </div>
  );
}

export function Bar({ ratio, tone = "blue", label }: { ratio: number; tone?: string; label: string }) {
  const clamped = Math.max(0, Math.min(ratio, 1));
  return (
    <div className={`bar tone-${tone}`} role="progressbar" aria-valuenow={Math.round(clamped * 100)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <span style={{ width: `${clamped * 100}%` }} />
    </div>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
  htmlFor,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  htmlFor?: string;
}) {
  return (
    <div className="field">
      <label className="label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {error ? (
        <div className="field-error" role="alert">
          <Icon name="alert" size={13} /> {error}
        </div>
      ) : hint ? (
        <div className="field-hint">{hint}</div>
      ) : null}
    </div>
  );
}

/* ---------------------------- dialog ---------------------------- */

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  wide?: boolean;
}) {
  const titleId = useId();
  const ref = useRef<HTMLDivElement>(null);
  // The sheet stays mounted for a moment while it closes, so it never snaps away.
  const [mounted, setMounted] = useState(open);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      setLeaving(false);
      return;
    }
    if (!mounted) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMounted(false);
      return;
    }
    setLeaving(true);
    const timer = window.setTimeout(() => {
      setMounted(false);
      setLeaving(false);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [open, mounted]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab" && ref.current) {
        const focusables = ref.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        } else if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => {
      const target = ref.current?.querySelector<HTMLElement>(
        "input, select, textarea, button:not([data-close])",
      );
      target?.focus();
    }, 40);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
      window.clearTimeout(timer);
    };
  }, [open, onClose]);

  if (!mounted) return null;

  return (
    <div
      className={`overlay ${leaving ? "is-leaving" : ""}`}
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        className={`dialog ${leaving ? "is-leaving" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        ref={ref}
        style={wide ? { width: "min(680px, 100%)" } : undefined}
      >
        <div className="dialog-head">
          <div>
            <h2 className="h2" id={titleId}>
              {title}
            </h2>
            {description ? <p className="small" style={{ marginTop: 4 }}>{description}</p> : null}
          </div>
          <IconButton label="Chiudi" bare data-close onClick={onClose}>
            <Icon name="close" size={18} />
          </IconButton>
        </div>
        {children}
        {footer ? <div className="dialog-foot">{footer}</div> : null}
      </div>
    </div>
  );
}

/* ---------------------------- states ---------------------------- */

export function EmptyState({
  icon = "sparkles",
  title,
  text,
  action,
  secondary,
}: {
  icon?: React.ReactNode | string;
  title: string;
  text: string;
  action?: React.ReactNode;
  secondary?: React.ReactNode;
}) {
  return (
    <div className="empty">
      <div className="empty-art">
        {typeof icon === "string" ? <Icon name={icon as never} size={34} strokeWidth={1.2} /> : icon}
      </div>
      <div className="empty-title">{title}</div>
      <p className="empty-text">{text}</p>
      {action ? <div style={{ marginTop: 6 }}>{action}</div> : null}
      {secondary}
    </div>
  );
}

export function Skeleton({ width = "100%", height = 14 }: { width?: number | string; height?: number }) {
  return <div className="skeleton" style={{ width, height }} aria-hidden="true" />;
}

export function Metric({
  label,
  value,
  delta,
  tone,
}: {
  label: string;
  value: string;
  delta?: string;
  tone?: "positive" | "negative";
}) {
  return (
    <div className="metric">
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}</div>
      {delta ? (
        <div className="row" style={{ gap: 6 }}>
          <span className={`tiny ${tone === "negative" ? "" : ""}`} style={{ color: tone === "negative" ? "var(--negative)" : tone === "positive" ? "var(--positive)" : "var(--ink-3)" }}>
            {delta}
          </span>
        </div>
      ) : null}
    </div>
  );
}

export function PageHead({
  eyebrow,
  title,
  sub,
  actions,
}: {
  eyebrow?: string;
  title: string;
  sub?: string;
  actions?: React.ReactNode;
}) {
  return (
    <header className="page-head">
      <div className="page-title">
        {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
        <h1 className="h1">{title}</h1>
        {sub ? <p className="body" style={{ maxWidth: "62ch" }}>{sub}</p> : null}
      </div>
      {actions ? <div className="row wrap">{actions}</div> : null}
    </header>
  );
}
