import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@belikh/jupiter-tokens/tokens.css";
import "@belikh/jupiter-tokens/components.css";
import { PrefsProvider } from "@belikh/jupiter-ui/store.tsx";
import { Badge, Btn, PageHeader, Panel } from "@belikh/jupiter-ui/core";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PrefsProvider>
      <main style={{ padding: "var(--jp-space-5)" }}>
        <PageHeader title="Core only fixture" desc="Imports @belikh/jupiter-ui/core only." />
        <Panel title="Core">
          <div className="adm-row">
            <Btn variant="primary">Primary</Btn>
            <Btn>Secondary</Btn>
            <Badge s="ok">ok</Badge>
          </div>
        </Panel>
      </main>
    </PrefsProvider>
  </StrictMode>
);
