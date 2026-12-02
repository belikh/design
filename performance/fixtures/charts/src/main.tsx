import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@belikh/jupiter-tokens/tokens.css";
import "@belikh/jupiter-tokens/components.css";
import "@belikh/jupiter-ui/styles/charts.css";
import { PrefsProvider } from "@belikh/jupiter-ui/store.tsx";
import { PageHeader, Panel } from "@belikh/jupiter-ui/core";
import { LineChart } from "@belikh/jupiter-ui/charts";

const labels = Array.from({ length: 12 }, (_, i) => `M${i + 1}`);
const series = [{ name: "Value", data: labels.map((_, i) => 20 + i * 3) }];

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PrefsProvider>
      <main style={{ padding: "var(--jp-space-5)" }}>
        <PageHeader title="Charts fixture" desc="Imports core + @belikh/jupiter-ui/charts." />
        <Panel title="Chart">
          <LineChart labels={labels} series={series} title="fixture-line" />
        </Panel>
      </main>
    </PrefsProvider>
  </StrictMode>
);
