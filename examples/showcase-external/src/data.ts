export type RecordRow = {
  id: string;
  name: string;
  status: "ok" | "warn" | "danger";
  owner: string;
};

export const rows: RecordRow[] = [
  { id: "INV-001", name: "Alpha relay", status: "ok", owner: "A. North" },
  { id: "INV-002", name: "Beta sensor", status: "warn", owner: "B. West" },
  { id: "INV-003", name: "Gamma pump", status: "danger", owner: "C. South" },
];
