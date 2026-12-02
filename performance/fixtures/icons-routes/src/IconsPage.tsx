import { Icon } from "@belikh/jupiter-ui/Icon";
import { Panel } from "@belikh/jupiter-ui/core";

const names = ["home", "search", "menu", "close", "plus", "minus", "check", "edit", "trash", "download", "upload", "settings"];

export default function IconsPage() {
  return (
    <Panel title="Icons route">
      <div style={{ display: "flex", gap: "var(--jp-space-3)", flexWrap: "wrap" }}>
        {names.map((name) => (
          <span key={name} title={name} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
            <Icon name={name} />
            {name}
          </span>
        ))}
      </div>
    </Panel>
  );
}
