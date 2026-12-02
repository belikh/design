import { Badge, Btn, PageHeader, Panel } from "@belikh/jupiter-ui/kit";

export function Overview() {
  return (
    <>
      <PageHeader
        title="External showcase skeleton"
        desc="Fictional composition using @belikh/jupiter-* as an external consumer would."
      />
      <Panel title="Status">
        <div className="adm-row">
          <Badge s="ok">stable</Badge>
          <Badge s="warn">beta</Badge>
          <Badge s="info">demo-only</Badge>
        </div>
        <div className="adm-row" style={{ marginTop: "var(--jp-space-4)" }}>
          <Btn variant="primary">Primary action</Btn>
          <Btn>Secondary</Btn>
        </div>
      </Panel>
    </>
  );
}
