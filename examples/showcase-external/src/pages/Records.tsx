import { useState } from "react";
import { PageHeader, Panel } from "@belikh/jupiter-ui/kit";
import { DataTable, type Col } from "@belikh/jupiter-ui/DataTable";
import { rows as seed, type RecordRow } from "../data";

const cols: Col<RecordRow>[] = [
  { key: "id", header: "ID" },
  { key: "name", header: "Name", editor: { type: "text" } },
  { key: "status", header: "Status" },
  { key: "owner", header: "Owner", editor: { type: "text" } },
];

export function Records() {
  const [rows, setRows] = useState(seed);
  return (
    <>
      <PageHeader title="Records" desc="Demo-only fictional data. Not package API." />
      <Panel title="Inventory">
        <DataTable
          rows={rows}
          cols={cols}
          ariaLabel="Showcase records"
          onCommit={(id, key, value) => {
            setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
            return null;
          }}
        />
      </Panel>
    </>
  );
}
