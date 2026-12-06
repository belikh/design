import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { LineChart } from "./Charts.tsx";

const LABELS = ["T0", "T1", "T2", "T3", "T4", "T5"];
const SERIES = [{ name: "Latency", data: [10, 12, 11, 13, 12, 90] }];

describe("LineChart", () => {
  it("supports pointer drag-to-zoom with touch-action pan-y and clears on pointercancel", () => {
    const { container } = render(<LineChart labels={LABELS} series={SERIES} tools={false} />);
    const plot = container.querySelector(".adm-chart__plot") as HTMLDivElement;
    expect(plot.style.touchAction).toBe("pan-y");

    vi.spyOn(plot, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      right: 640,
      bottom: 240,
      width: 640,
      height: 240,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    // Pointer cancel clears active selection without zooming
    fireEvent.pointerDown(plot, { clientX: 44, button: 0, pointerId: 1 });
    fireEvent.pointerMove(plot, { clientX: 394, pointerId: 1 });
    expect(plot.querySelector('rect[opacity="0.15"]')).toBeTruthy();
    fireEvent.pointerCancel(plot, { pointerId: 1 });
    expect(plot.querySelector('rect[opacity="0.15"]')).toBeNull();
    expect(screen.queryByRole("button", { name: "Reset zoom" })).toBeNull();

    // Pointer drag across >= 2 indices zooms and can be reset
    fireEvent.pointerDown(plot, { clientX: 44, button: 0, pointerId: 2 });
    fireEvent.pointerMove(plot, { clientX: 394, pointerId: 2 });
    fireEvent.pointerUp(plot, { clientX: 394, pointerId: 2 });

    const resetBtn = screen.getByRole("button", { name: "Reset zoom" });
    expect(resetBtn).toBeInTheDocument();
    expect(plot.textContent).not.toContain("T5");

    fireEvent.click(resetBtn);
    expect(screen.queryByRole("button", { name: "Reset zoom" })).toBeNull();
    expect(plot.textContent).toContain("T5");
  });

  it("omits touch-action when zoomable is false and renders semantic anomaly tooltip text without warning glyph", () => {
    const { container } = render(<LineChart labels={LABELS} series={SERIES} anomalies zoomable={false} tools={false} />);
    const plot = container.querySelector(".adm-chart__plot") as HTMLDivElement;
    expect(plot.style.touchAction).toBe("");

    vi.spyOn(plot, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      right: 640,
      bottom: 240,
      width: 640,
      height: 240,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    // Hover the outlier at index 5 (right edge: 44 + 584 = 628)
    fireEvent.pointerMove(plot, { clientX: 628, pointerId: 1 });
    const tooltip = container.querySelector(".adm-tt")!;
    expect(tooltip).toBeTruthy();
    expect(tooltip.textContent).toContain("Anomaly: Latency");
    expect(tooltip.textContent).not.toContain("⚠");
  });
});
