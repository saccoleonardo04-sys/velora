import React, { useEffect, useState } from "react";
import { RouterProvider, useRouter } from "./router";
import { StoreProvider, useVelora } from "./store";
import { Sidebar, TopBar, BottomNav, MorePage, NotificationsPage } from "./components/shell";
import { Icon, VeloraMark } from "./components/icons";
import { Contatti, NotFoundPage, Privacy, Termini } from "./pages/legal";
import Presentazione from "./pages/presentazione";
import Auth from "./pages/Auth";
import Profile from "./pages/Profile";
import Report from "./pages/Report";
import Help from "./pages/Help";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Wallets from "./pages/Wallets";
import TransactionDetail from "./pages/TransactionDetail";
import Budgets from "./pages/Budgets";
import Goals from "./pages/Goals";
import Analytics from "./pages/Analytics";
import Assistant from "./pages/Assistant";
import Settings from "./pages/Settings";
import TransactionForm from "./pages/TransactionForm";
import { InstallChip } from "./components/install";

function ToastHost() {
  const { toasts } = useVelora();
  if (toasts.length === 0) return null;
  return (
    <div className="toast-wrap" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast ${toast.kind === "error" ? "error" : ""}`}>
          <Icon name={toast.kind === "error" ? "alert" : "check"} size={14} />
          {toast.message}
        </div>
      ))}
    </div>
  );
}

/** Opening: the V fades in with a small scale, then the app rises.
 *  It never waits for data and never lasts more than a second. */
function BootSplash() {
  // With "riduci animazioni" the opening is skipped: the app is simply there.
  const [gone, setGone] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setGone(true);
      return;
    }
    let second = 0;
    let timer = 0;
    // Leave as soon as the first frame is painted: the app is already behind it.
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => {
        setLeaving(true);
        timer = window.setTimeout(() => setGone(true), 240);
      });
    });
    const cap = window.setTimeout(() => setGone(true), 1000);
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
      window.clearTimeout(timer);
      window.clearTimeout(cap);
    };
  }, []);

  if (gone) return null;

  return (
    <div className={`boot ${leaving ? "is-leaving" : ""}`} aria-hidden="true">
      <div className="boot-mark">
        <VeloraMark size={62} />
      </div>
    </div>
  );
}

/** Everything the app can show. Anything else is a real 404 page. */
const APP_ROUTES = new Set([
  "",
  "wallets",
  "transactions",
  "budgets",
  "goals",
  "analytics",
  "assistant",
  "more",
  "notifications",
  "settings",
  "profile",
  "report",
  "help",
]);

function Screens() {
  const { path } = useRouter();
  const { state, unlocked } = useVelora();
  const [newTransaction, setNewTransaction] = useState(false);

  const segments = path.split("/").filter(Boolean);
  const root = segments[0] ?? "";

  // Public pages: no access needed, no app shell.
  if (root === "presentazione") return <Presentazione />;
  if (root === "privacy") return <Privacy />;
  if (root === "termini") return <Termini />;
  if (root === "contatti") return <Contatti />;
  if (!APP_ROUTES.has(root)) return <NotFoundPage />;

  // Welcome, first access or the lock screen, before anything else.
  if (!state.account || !unlocked) return <Auth />;

  // One main action per screen: no add button on settings, notifications or a single movement.
  const showAddButton =
    !["settings", "notifications", "more", "wallets", "profile", "report", "help"].includes(root) &&
    !(root === "transactions" && segments[1] !== undefined);

  let page: React.ReactNode;
  switch (root) {
    case "":
      page = <Dashboard onNewTransaction={() => setNewTransaction(true)} />;
      break;
    case "wallets":
      page = <Wallets />;
      break;
    case "transactions":
      page =
        segments[1] !== undefined ? (
          <TransactionDetail id={segments[1]} />
        ) : (
          <Transactions onNewTransaction={() => setNewTransaction(true)} />
        );
      break;
    case "budgets":
      page = <Budgets />;
      break;
    case "goals":
      page = <Goals />;
      break;
    case "analytics":
      page = <Analytics />;
      break;
    case "assistant":
      page = <Assistant />;
      break;
    case "more":
      page = <MorePage onNewTransaction={() => setNewTransaction(true)} />;
      break;
    case "notifications":
      page = <NotificationsPage />;
      break;
    case "settings":
      page = <Settings />;
      break;
    case "profile":
      page = <Profile />;
      break;
    case "report":
      page = <Report />;
      break;
    case "help":
      page = <Help />;
      break;
    default:
      page = <Dashboard onNewTransaction={() => setNewTransaction(true)} />;
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Salta al contenuto
      </a>
      <div className="shell">
        <Sidebar />
        <div className="main">
          <TopBar onNewTransaction={() => setNewTransaction(true)} />
          <main id="main" tabIndex={-1} key={path}>
            {page}
          </main>
        </div>
      </div>
      {showAddButton ? (
        <button
          type="button"
          className="fab"
          onClick={() => setNewTransaction(true)}
          aria-label="Aggiungi una spesa"
        >
          <Icon name="plus" size={26} strokeWidth={2} />
        </button>
      ) : null}
      <BottomNav />
      <TransactionForm open={newTransaction} onClose={() => setNewTransaction(false)} />
      <InstallChip />
      <ToastHost />
    </>
  );
}

/** Small tap ripple on buttons and rows. Off when the user asks for less motion. */
function useTapRipple() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      const host = target?.closest<HTMLElement>(
        ".btn, .icon-btn, .chip, .nav-item, .bottom-item, .list-row, .segmented button",
      );
      if (!host) return;
      const rect = host.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2;
      const wave = document.createElement("span");
      wave.className = "ripple";
      wave.style.width = `${size}px`;
      wave.style.height = `${size}px`;
      wave.style.left = `${event.clientX - rect.left}px`;
      wave.style.top = `${event.clientY - rect.top}px`;
      host.classList.add("ripple-host");
      host.appendChild(wave);
      wave.addEventListener("animationend", () => {
        wave.remove();
        if (!host.querySelector(".ripple")) host.classList.remove("ripple-host");
      });
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, []);
}

export default function App() {
  useTapRipple();
  return (
    <StoreProvider>
      <RouterProvider>
        <Screens />
      </RouterProvider>
      <BootSplash />
    </StoreProvider>
  );
}
