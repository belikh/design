import { Spot } from "@belikh/jupiter-ui/Icon";
import { Panel } from "@belikh/jupiter-ui/core";

const names = ["profile", "wave", "plant", "flower", "tree", "cat", "bird", "cup", "idea", "rocket"];

export default function SpotsPage() {
  return (
    <Panel title="Spots route">
      <div style={{ display: "flex", gap: "var(--jp-space-4)", flexWrap: "wrap" }}>
        {names.map((name) => (
          <div key={name} style={{ textAlign: "center" }}>
            <Spot name={name} size={96} />
            <div>{name}</div>
          </div>
        ))}
      </div>
    </Panel>
  );
}
