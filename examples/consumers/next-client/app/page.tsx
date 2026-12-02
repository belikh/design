"use client";

import { PrefsProvider } from "@belikh/jupiter-ui/store";
import { Badge, Btn, PageHeader, Panel } from "@belikh/jupiter-ui/kit";

export default function Page() {
  return (
    <PrefsProvider>
      <main>
        <PageHeader title="Next.js client consumer" desc="Tokens and UI behind a client boundary." />
        <Panel title="Components">
          <div className="adm-row">
            <Btn variant="primary">Primary</Btn>
            <Btn>Secondary</Btn>
            <Badge s="ok">ok</Badge>
          </div>
        </Panel>
      </main>
    </PrefsProvider>
  );
}
