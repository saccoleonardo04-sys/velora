/** Icon set — 1.5px line icons, drawn on a 24px grid. */
import React from "react";

type IconName =
  | "home"
  | "list"
  | "pie"
  | "target"
  | "sparkles"
  | "wallet"
  | "settings"
  | "bell"
  | "search"
  | "plus"
  | "arrow-up"
  | "arrow-down"
  | "chevron-right"
  | "chevron-left"
  | "chevron-down"
  | "close"
  | "check"
  | "filter"
  | "calendar"
  | "card"
  | "cash"
  | "transfer"
  | "repeat"
  | "basket"
  | "cup"
  | "car"
  | "bag"
  | "heart"
  | "plane"
  | "bolt"
  | "undo"
  | "trash"
  | "edit"
  | "download"
  | "shield"
  | "moon"
  | "sun"
  | "user"
  | "lock"
  | "arrow-right"
  | "alert"
  | "info"
  | "clock"
  | "globe"
  | "grid"
  | "trend";

const PATHS: Record<IconName, string[]> = {
  home: ["M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-9.5Z"],
  list: ["M8 6h12M8 12h12M8 18h12", "M4 6h.01M4 12h.01M4 18h.01"],
  pie: ["M12 3a9 9 0 1 0 9 9h-9V3Z"],
  target: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z", "M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Z", "M12 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"],
  sparkles: ["M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3Z", "M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z"],
  wallet: ["M4 8.5A2.5 2.5 0 0 1 6.5 6H18a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6.5A2.5 2.5 0 0 1 4 16.5v-8Z", "M4 9h13", "M16.5 13.5h.01"],
  settings: ["M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z", "M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4.6a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 11a2 2 0 1 1 0 4Z"],
  bell: ["M18 8.5a6 6 0 1 0-12 0c0 4-1.5 5.5-1.5 5.5h15S18 12.5 18 8.5Z", "M10.3 18a2 2 0 0 0 3.4 0"],
  search: ["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z", "M21 21l-4.3-4.3"],
  plus: ["M12 5v14M5 12h14"],
  "arrow-up": ["M7 17 17 7", "M9 7h8v8"],
  "arrow-down": ["M7 7l10 10", "M17 9v8H9"],
  "chevron-right": ["M9 6l6 6-6 6"],
  "chevron-left": ["M15 6l-6 6 6 6"],
  "chevron-down": ["M6 9l6 6 6-6"],
  close: ["M6 6l12 12M18 6 6 18"],
  check: ["M4.5 12.5 9 17l10.5-10.5"],
  filter: ["M4 6h16M7 12h10M10 18h4"],
  calendar: ["M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5v11A1.5 1.5 0 0 1 18.5 20h-13A1.5 1.5 0 0 1 4 18.5v-11Z", "M8 3.5V7M16 3.5V7M4 10.5h16"],
  card: ["M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8Z", "M3 10h18", "M7 15h3"],
  cash: ["M3 8.5A1.5 1.5 0 0 1 4.5 7h15A1.5 1.5 0 0 1 21 8.5v7a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 15.5v-7Z", "M12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z"],
  transfer: ["M4 9h13l-3-3M20 15H7l3 3"],
  repeat: ["M4 10V8a3 3 0 0 1 3-3h10l-2.5-2.5M20 14v2a3 3 0 0 1-3 3H7l2.5 2.5"],
  basket: ["M4 9h16l-1.6 9.2a2 2 0 0 1-2 1.8H7.6a2 2 0 0 1-2-1.8L4 9Z", "M9 9 11 4M15 9 13 4"],
  cup: ["M5 8h11v6a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5V8Z", "M16 9h2a2.5 2.5 0 0 1 0 5h-2"],
  car: ["M5 16.5V11l2-4h10l2 4v5.5", "M5 16.5h14", "M7.5 16.5h.01M16.5 16.5h.01", "M3.5 13h17"],
  bag: ["M6 8h12l1 12H5L6 8Z", "M9 8V6.5a3 3 0 0 1 6 0V8"],
  heart: ["M12 20s-7-4.4-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.6-7 9-7 9Z"],
  plane: ["M10 21l2-6 8-3-8-3-2-6-2 6-6 3 6 3 2 6Z"],
  bolt: ["M13 3 5 14h6l-1 7 8-11h-6l1-7Z"],
  undo: ["M4 9h9a5 5 0 0 1 0 10H8", "M8 5 4 9l4 4"],
  trash: ["M4 7h16", "M9 7V5h6v2", "M6 7l1 12h10l1-12", "M10 11v5M14 11v5"],
  edit: ["M4 20h4l10-10-4-4L4 16v4Z", "M14 6l4 4"],
  download: ["M12 4v10", "M8 10l4 4 4-4", "M4 18h16"],
  shield: ["M12 3l8 3v6c0 5-3.4 8-8 9-4.6-1-8-4-8-9V6l8-3Z", "M9 12l2 2 4-4"],
  moon: ["M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"],
  sun: ["M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z", "M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"],
  user: ["M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z", "M4 21a8 8 0 0 1 16 0"],
  lock: ["M6 11h12v9H6v-9Z", "M9 11V8a3 3 0 0 1 6 0v3"],
  "arrow-right": ["M4 12h16", "M14 6l6 6-6 6"],
  alert: ["M12 4l9 16H3l9-16Z", "M12 10v4", "M12 17h.01"],
  info: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z", "M12 11v5", "M12 8h.01"],
  clock: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z", "M12 8v4.5l3 1.8"],
  globe: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z", "M3 12h18", "M12 3c2.5 2.5 3.5 5.6 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.6-3.5-9S9.5 5.5 12 3Z"],
  grid: ["M4 4h7v7H4V4ZM13 4h7v7h-7V4ZM4 13h7v7H4v-7ZM13 13h7v7h-7v-7Z"],
  trend: ["M4 16l5-5 3.5 3L20 6", "M15 6h5v5"],
};

export function Icon({
  name,
  size = 18,
  className,
  strokeWidth = 1.6,
}: {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name].map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}

export function CategoryIcon({ name, size = 18 }: { name: string; size?: number }) {
  const known = PATHS[name as IconName] ? (name as IconName) : "bag";
  return <Icon name={known} size={size} />;
}

/** VELORA mark: the official V. Two ribbons, round ends, light from the top right. */
const ARM_LEFT = "M222 330 L512 742";
const ARM_RIGHT = "M802 330 L512 742";

/** Official app icon: the same V on a near-black rounded tile. */
export function VeloraIcon({ size = 42 }: { size?: number }) {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 1024 1024"
      fill="none"
      aria-hidden="true"
      className="brand-mark brand-icon"
      style={{ flex: "none" }}
    >
      <defs>
        <radialGradient id={`ti${uid}`} cx="50%" cy="16%" r="84%">
          <stop stopColor="#1F242C" />
          <stop offset="0.55" stopColor="#14171C" />
          <stop offset="1" stopColor="#0A0C0F" />
        </radialGradient>
        <linearGradient id={`il${uid}`} x1="222" y1="330" x2="512" y2="742" gradientUnits="userSpaceOnUse">
          <stop stopColor="#5527AE" />
          <stop offset="0.55" stopColor="#6C33C8" />
          <stop offset="1" stopColor="#7C43D9" />
        </linearGradient>
        <linearGradient id={`ir${uid}`} x1="802" y1="330" x2="512" y2="742" gradientUnits="userSpaceOnUse">
          <stop stopColor="#EFE8FC" />
          <stop offset="0.32" stopColor="#C6ADF2" />
          <stop offset="0.66" stopColor="#9B6FE0" />
          <stop offset="1" stopColor="#7B47D1" />
        </linearGradient>
      </defs>
      <rect width="1024" height="1024" rx="230" fill={`url(#ti${uid})`} />
      <g transform="translate(512 512) scale(1.15) translate(-512 -536)" fill="none" strokeLinecap="round">
        <path d={ARM_LEFT} stroke={`url(#il${uid})`} strokeWidth={168} />
        <path d={ARM_RIGHT} stroke={`url(#ir${uid})`} strokeWidth={168} />
      </g>
    </svg>
  );
}

export function VeloraMark({ size = 34 }: { size?: number }) {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 1024 1024"
      fill="none"
      aria-hidden="true"
      className="brand-mark"
      style={{ flex: "none" }}
    >
      <defs>
        <linearGradient id={`vl${uid}`} x1="222" y1="330" x2="512" y2="742" gradientUnits="userSpaceOnUse">
          <stop stopColor="#5527AE" />
          <stop offset="0.55" stopColor="#6C33C8" />
          <stop offset="1" stopColor="#7C43D9" />
        </linearGradient>
        <linearGradient id={`vr${uid}`} x1="802" y1="330" x2="512" y2="742" gradientUnits="userSpaceOnUse">
          <stop stopColor="#EFE8FC" />
          <stop offset="0.32" stopColor="#C6ADF2" />
          <stop offset="0.66" stopColor="#9B6FE0" />
          <stop offset="1" stopColor="#7B47D1" />
        </linearGradient>
      </defs>
      <g fill="none" strokeLinecap="round">
        <path d={ARM_LEFT} stroke={`url(#vl${uid})`} strokeWidth={168} />
        <path d={ARM_RIGHT} stroke={`url(#vr${uid})`} strokeWidth={168} />
      </g>
    </svg>
  );
}
