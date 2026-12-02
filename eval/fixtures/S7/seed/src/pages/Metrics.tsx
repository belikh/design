import { PageHeader, Panel } from "@belikh/jupiter-ui/kit.tsx";

const kpis = [
  { label: "Orders", value: "128" },
  { label: "On time", value: "96%" },
  { label: "Backlog", value: "14" },
];

export function Metrics() {
  return (
    <>
      <PageHeader title="Metrics" desc="Operations overview." crumbs={["Dashboard", "Metrics"]} />
      <div style={{ display: "grid", gap: "var(--jp-space-4)", gridTemplateColumns: "repeat(auto-fit, minmax(12rem, 1fr))" }}>
        {kpis.map((kpi) => (
          <Panel key={kpi.label} title={kpi.label}>
            <p style={{ fontSize: "var(--jp-fs-2xl)", margin: 0 }}>{kpi.value}</p>
          </Panel>
        ))}
      </div>
      <Panel title="Weekly throughput">
        <p>Chart needed here. Use existing Jupiter DS chart implementation.</p>
      </Panel>
    </>
  );
}
