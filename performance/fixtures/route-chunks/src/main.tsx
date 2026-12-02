import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import "@belikh/jupiter-tokens/tokens.css";
import "@belikh/jupiter-tokens/components.css";
import { PrefsProvider } from "@belikh/jupiter-ui/store.tsx";
import { PageHeader, Panel } from "@belikh/jupiter-ui/core";

const SummaryRoute = lazy(() => import("./routes/SummaryRoute.tsx"));
const DetailsRoute = lazy(() => import("./routes/DetailsRoute.tsx"));
const SettingsRoute = lazy(() => import("./routes/SettingsRoute.tsx"));

function Home() {
  return <Panel title="Home"><p>Lazy route chunks for route-growth measurement.</p></Panel>;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PrefsProvider>
      <BrowserRouter>
        <main style={{ padding: "var(--jp-space-5)" }}>
          <PageHeader title="Route chunks fixture" desc="Deterministic lazy route chunks." />
          <nav className="adm-row" style={{ marginBottom: "var(--jp-space-4)" }}>
            <Link to="/">Home</Link>
            <Link to="/summary">Summary</Link>
            <Link to="/details">Details</Link>
            <Link to="/settings">Settings</Link>
          </nav>
          <Suspense fallback={<div>Loading...</div>}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/summary" element={<SummaryRoute />} />
              <Route path="/details" element={<DetailsRoute />} />
              <Route path="/settings" element={<SettingsRoute />} />
            </Routes>
          </Suspense>
        </main>
      </BrowserRouter>
    </PrefsProvider>
  </StrictMode>
);
