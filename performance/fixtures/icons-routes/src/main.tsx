import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import "@belikh/jupiter-tokens/tokens.css";
import "@belikh/jupiter-tokens/components.css";
import { PrefsProvider } from "@belikh/jupiter-ui/store.tsx";
import { PageHeader, Panel } from "@belikh/jupiter-ui/core";

const IconsPage = lazy(() => import("./IconsPage.tsx"));
const SpotsPage = lazy(() => import("./SpotsPage.tsx"));

function Home() {
  return (
    <Panel title="Home">
      <p>Route-level icon/spot payload fixture. Navigate to lazy routes to load chunks.</p>
    </Panel>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PrefsProvider>
      <BrowserRouter>
        <main style={{ padding: "var(--jp-space-5)" }}>
          <PageHeader title="Icons routes fixture" desc="Lazy-loaded icon and spot routes." />
          <nav className="adm-row" style={{ marginBottom: "var(--jp-space-4)" }}>
            <Link to="/">Home</Link>
            <Link to="/icons">Icons</Link>
            <Link to="/spots">Spots</Link>
          </nav>
          <Suspense fallback={<div>Loading...</div>}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/icons" element={<IconsPage />} />
              <Route path="/spots" element={<SpotsPage />} />
            </Routes>
          </Suspense>
        </main>
      </BrowserRouter>
    </PrefsProvider>
  </StrictMode>
);
