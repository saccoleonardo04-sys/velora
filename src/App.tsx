import React, { useEffect, useState } from "react";
import { RouterProvider, useRouter } from "./router";
import { StoreProvider, useVelora } from "./store";
import { Sidebar, TopBar, BottomNav, NotificationsPage } from "./components/shell";
import { Button, Card, EmptyState } from "./components/ui";
import { Icon } from "./components/icons";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import TransactionDetail from "./pages/TransactionDetail";
import Budgets from "./pages/Budgets";
import Goals from "./pages/Goals";
import Analytics from "./pages/Analytics";
import Assistant from "./pages/Assistant";
import Settings from "./pages/Settings";
import TransactionForm from "./pages/TransactionForm";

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

function NotFound({ path }: { path: string }) {
  const { navigate } = useRouter();
  return (
    <div className="page">
      <Card>
        <EmptyState
          icon="alert"
          title="Pagina non trovata"
          text={`Nessuna schermata corrisponde a “${path}”. Il link può essere vecchio, oppure la pagina non esiste.`}
          action={
            <Button variant="primary" size="sm" onClick={() => navigate("/")}>
              Torna alla panoramica
            </Button>
          }
        />
      </Card>
    </div>
  );
}

function Screens() {
  const { path } = useRouter();
  const { state } = useVelora();
  const [newTransaction, setNewTransaction] = useState(false);

  if (!state.onboarded) return <Onboarding />;

  const segments = path.split("/").filter(Boolean);
  const root = segments[0] ?? "";

  let page: React.ReactNode;
  switch (root) {
    case "":
      page = <Dashboard onNewTransaction={() => setNewTransaction(true)} />;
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
    case "notifications":
      page = <NotificationsPage />;
      break;
    case "settings":
      page = <Settings />;
      break;
    default:
      page = <NotFound path={path} />;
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
      <BottomNav />
      <TransactionForm open={newTransaction} onClose={() => setNewTransaction(false)} />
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
    </StoreProvider>
  );
}
