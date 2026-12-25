import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { QrCode, encodeQrMatrix, qrMatrixToPath } from "./QrCode.tsx";

describe("QrCode", () => {
  it("encodes deterministically into the expected matrix size and finder patterns", () => {
    const url = "https://jupiter.au/q/T-7K9M2C";
    const a = encodeQrMatrix(url, "Q");
    const b = encodeQrMatrix(url, "Q");
    expect(a.version).toBe(3); // 29 bytes at ECC Q fits version 3 (29x29)
    expect(a.size).toBe(17 + a.version * 4);
    expect(a.mask).toBe(b.mask);
    expect(a.modules).toEqual(b.modules);

    // Verify top-left finder outer border corners and dark module
    expect(a.modules[0][0]).toBe(true);
    expect(a.modules[0][6]).toBe(true);
    expect(a.modules[6][0]).toBe(true);
    expect(a.modules[3][3]).toBe(true);
    expect(a.modules[1][1]).toBe(false);
    expect(a.modules[a.size - 8][8]).toBe(true);

    const path = qrMatrixToPath(a, 4);
    expect(path.startsWith("M")).toBe(true);
  });

  it("renders inline SVG with zero canvas, currentColor fill, and optional caption", () => {
    const { container } = render(
      <QrCode
        value="https://jupiter.au/q/T-7K9M2C"
        ecc="Q"
        size={140}
        caption="T-7K9M2C"
      />,
    );

    expect(container.querySelector("canvas")).toBeNull();
    const svg = screen.getByRole("img", { name: "QR code for https://jupiter.au/q/T-7K9M2C" });
    expect(svg).toHaveAttribute("width", "140");
    expect(svg).toHaveAttribute("height", "140");
    expect(svg).toHaveAttribute("data-qr-ecc", "Q");

    const path = svg.querySelector("path");
    expect(path).toHaveAttribute("fill", "currentColor");
    expect(screen.getByText("T-7K9M2C")).toBeInTheDocument();
  });

  it("supports all ECC levels L, M, Q, H and rejects oversized payloads", () => {
    for (const ecc of ["L", "M", "Q", "H"] as const) {
      const m = encodeQrMatrix("T-7K9M2C", ecc);
      const expectedVersion = ecc === "H" ? 2 : 1; // 8 bytes -> 76 bits > V1-H (72 bits)
      expect(m.version).toBe(expectedVersion);
      expect(m.size).toBe(17 + expectedVersion * 4);
    }
    expect(() => encodeQrMatrix("A".repeat(400), "H")).toThrow(RangeError);
  });
});
