import { NavLink, Route, Routes } from "react-router-dom";
import { Overview } from "./pages/Overview";
import { Records } from "./pages/Records";

export function App() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", minHeight: "100dvh" }}>
      <aside style={{ padding: "var(--jp-space-4)", borderInlineEnd: "1px solid var(--jp-border)" }}>
        <p style={{ fontSize: "var(--jp-fs-lg)", margin: 0 }}>Showcase</p>
        <p style={{ fontSize: "var(--jp-fs-sm)", color: "var(--jp-text-muted)", marginTop: "var(--jp-space-1)" }}>
          External skeleton
        </p>
        <nav style={{ display: "grid", gap: "var(--jp-space-2)", marginTop: "var(--jp-space-4)" }}>
          <NavLink to="/">Overview</NavLink>
          <NavLink to="/records">Records</NavLink>
        </nav>
      </aside>
      <main style={{ padding: "var(--jp-space-5)" }}>
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/records" element={<Records />} />
        </Routes>
      </main>
    </div>
  );
}
