import { Panel } from "@belikh/jupiter-ui/core";
import { Icon } from "@belikh/jupiter-ui/Icon";

export default function DetailsRoute() {
  return (
    <Panel title="Details route">
      <p>Representative details chunk with icons.</p>
      <div className="adm-row"><Icon name="search" /><Icon name="filter" /><Icon name="download" /></div>
    </Panel>
  );
}
