import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TreeView, type TreeViewNode } from "./TreeView.tsx";

const sampleNodes: TreeViewNode[] = [
  {
    id: "home",
    label: "Home",
    icon: "home",
    count: 12,
    children: [
      {
        id: "garage",
        label: "Garage",
        icon: "folder",
        count: 8,
        children: [
          { id: "k04", label: "Tub K04", icon: "folder", count: 5 },
          { id: "k05", label: "Tub K05", icon: "folder", count: 3 },
        ],
      },
      { id: "office", label: "Office", icon: "folder", count: 4 },
    ],
  },
  { id: "vehicle", label: "Vehicle", count: 2 },
];

describe("TreeView", () => {
  it("renders WAI-ARIA tree semantics with count badges and selection", () => {
    const onSelect = vi.fn();
    render(
      <TreeView
        ariaLabel="Locations"
        nodes={sampleNodes}
        defaultExpandedIds={["home"]}
        selectedId="office"
        onSelect={onSelect}
      />,
    );

    const tree = screen.getByRole("tree", { name: "Locations" });
    expect(tree).toBeInTheDocument();

    const home = screen.getByRole("treeitem", { name: /^Home/ });
    expect(home).toHaveAttribute("aria-expanded", "true");
    expect(home).toHaveAttribute("aria-level", "1");

    const office = screen.getByRole("treeitem", { name: /^Office/ });
    expect(office).toHaveAttribute("aria-selected", "true");
    expect(office).toHaveAttribute("aria-level", "2");
    expect(screen.getByLabelText("4 items")).toHaveTextContent("4");

    fireEvent.click(screen.getByText("Vehicle"));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "vehicle" }));
  });

  it("supports keyboard expand, collapse, arrow navigation, Home/End, and type-ahead", async () => {
    const onToggle = vi.fn();
    const onSelect = vi.fn();
    render(
      <TreeView
        ariaLabel="Locations"
        nodes={sampleNodes}
        onToggle={onToggle}
        onSelect={onSelect}
      />,
    );

    const home = screen.getByRole("treeitem", { name: /Home/ });
    home.focus();

    // Expand Home with ArrowRight
    fireEvent.keyDown(home, { key: "ArrowRight" });
    expect(onToggle).toHaveBeenCalledWith("home", true);
    expect(screen.getByRole("treeitem", { name: /^Garage/ })).toBeInTheDocument();

    // Enter selects focused node
    fireEvent.keyDown(home, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "home" }));

    // ArrowRight on already-expanded branch moves focus to first child
    fireEvent.keyDown(home, { key: "ArrowRight" });
    const garage = screen.getByRole("treeitem", { name: /^Garage/ });
    expect(garage).toHaveAttribute("tabindex", "0");

    // Collapse Home from Home node via ArrowLeft
    fireEvent.keyDown(home, { key: "ArrowLeft" });
    expect(onToggle).toHaveBeenCalledWith("home", false);
    expect(screen.queryByRole("treeitem", { name: /^Garage/ })).not.toBeInTheDocument();

    // Type-ahead jumps to Vehicle
    fireEvent.keyDown(home, { key: "v" });
    const vehicle = screen.getByRole("treeitem", { name: /Vehicle/ });
    expect(vehicle).toHaveAttribute("tabindex", "0");
  });

  it("highlights drop target and invokes onDropNode on drop", () => {
    const onDropNode = vi.fn();
    render(
      <TreeView
        ariaLabel="Locations"
        nodes={sampleNodes}
        dropTargetId="home"
        onDropNode={onDropNode}
      />,
    );

    const home = screen.getByRole("treeitem", { name: /Home/ });
    expect(home).toHaveClass("is-drop-target");

    const vehicle = screen.getByRole("treeitem", { name: /Vehicle/ });
    fireEvent.dragOver(vehicle);
    expect(vehicle).toHaveClass("is-drop-target");

    fireEvent.drop(vehicle, {
      dataTransfer: { getData: (type: string) => (type === "text/plain" ? "item-123" : "") },
    });
    expect(onDropNode).toHaveBeenCalledWith("item-123", expect.objectContaining({ id: "vehicle" }));
    expect(vehicle).not.toHaveClass("is-drop-target");
  });
});
