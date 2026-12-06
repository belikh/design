import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { Graphic, Icon, Rule, Spot } from "./Icon.tsx";

describe("Icon / Graphic", () => {
  it("adds tier classes and pathLength=1 to Icon, Spot, Rule, and Scene graphics", () => {
    const icon = render(<Icon name="search" />);
    const iconSvg = icon.container.querySelector("svg")!;
    expect(iconSvg).toHaveClass("jp-line", "jp-line--icon");
    expect(iconSvg).toHaveAttribute("aria-hidden", "true");
    expect(iconSvg.querySelector("path")).toHaveAttribute("pathLength", "1");

    const spot = render(<Spot name="empty" />);
    const spotSvg = spot.container.querySelector("svg")!;
    expect(spotSvg).toHaveClass("jp-line", "jp-line--spot");
    expect(spotSvg.querySelector("path")).toHaveAttribute("pathLength", "1");

    const rule = render(<Rule name="wave" />);
    const ruleSvg = rule.container.querySelector("svg")!;
    expect(ruleSvg).toHaveClass("jp-line", "jp-line--rule", "adm-rule");
    expect(ruleSvg.querySelector("path")).toHaveAttribute("pathLength", "1");

    const scene = render(<Graphic id="scene-walker" title="Walker" className="custom-scene" />);
    const sceneSvg = scene.container.querySelector("svg")!;
    expect(sceneSvg).toHaveClass("jp-line", "jp-line--scene", "custom-scene");
    expect(sceneSvg).toHaveAttribute("role", "img");
    expect(sceneSvg).toHaveAttribute("aria-label", "Walker");
    expect(sceneSvg).not.toHaveAttribute("aria-hidden");
    expect(sceneSvg.querySelector("path")).toHaveAttribute("pathLength", "1");
  });

  it("renders nothing for unknown graphic IDs", () => {
    const { container } = render(<Graphic id="spot-does-not-exist" />);
    expect(container.firstChild).toBeNull();
  });
});
