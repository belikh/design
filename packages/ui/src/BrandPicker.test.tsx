import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrandPicker, BRANDS } from "./BrandPicker.tsx";

describe("BrandPicker", () => {
  it("renders default and every brand option", () => {
    render(<BrandPicker value="default" onChange={() => {}} />);
    expect(screen.getByRole("radiogroup", { name: "Colour theme" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Default/i })).toHaveAttribute("aria-pressed", "true");
    for (const b of BRANDS) expect(screen.getByRole("button", { name: b.label })).toBeTruthy();
  });

  it("marks the selected brand and calls onChange", async () => {
    const onChange = vi.fn();
    render(<BrandPicker value="pink-raisin" onChange={onChange} />);
    expect(screen.getByRole("button", { name: "Pink and raisin" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /Default/i })).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(screen.getByRole("button", { name: "Red, sea-foam, jade and violet" }));
    expect(onChange).toHaveBeenCalledWith("red-seafoam-jade-violet");
  });
});
