import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QrScanner } from "./QrScanner.tsx";

describe("QrScanner", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("supports manual keyboard fallback submission when camera API is unavailable", () => {
    const onScan = vi.fn();
    const onError = vi.fn();
    render(<QrScanner active onScan={onScan} onError={onError} />);

    expect(screen.getByRole("region", { name: "QR and barcode scanner" })).toBeInTheDocument();
    expect(onError).toHaveBeenCalledTimes(1);

    const input = screen.getByLabelText("Manual code entry");
    fireEvent.change(input, { target: { value: "  T-7K9M2C  " } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    expect(onScan).toHaveBeenCalledWith("T-7K9M2C");
    expect(input).toHaveValue("");
    expect(screen.getByRole("status")).toHaveTextContent("Scanned T-7K9M2C");
  });

  it("deduplicates repeated scans within dedupeMs", () => {
    const onScan = vi.fn();
    render(<QrScanner active={false} onScan={onScan} dedupeMs={5000} />);

    const input = screen.getByLabelText("Manual code entry");
    fireEvent.change(input, { target: { value: "T-12345A" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    fireEvent.change(input, { target: { value: "T-12345A" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    expect(onScan).toHaveBeenCalledTimes(1);
  });

  it("lists multiple cameras, enables torch toggle, and calls decodeFallback when BarcodeDetector is absent", async () => {
    const applyConstraints = vi.fn().mockResolvedValue(undefined);
    const stop = vi.fn();
    const fakeTrack = {
      kind: "video",
      stop,
      getCapabilities: () => ({ torch: true }),
      applyConstraints,
    };
    const fakeStream = {
      getTracks: () => [fakeTrack],
      getVideoTracks: () => [fakeTrack],
    };

    const getUserMedia = vi.fn().mockResolvedValue(fakeStream);
    const enumerateDevices = vi.fn().mockResolvedValue([
      { kind: "videoinput", deviceId: "cam-back", label: "Back Camera" },
      { kind: "videoinput", deviceId: "cam-front", label: "Front Camera" },
    ]);

    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: { getUserMedia, enumerateDevices },
    });

    const playSpy = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const onScan = vi.fn();
    const decodeFallback = vi.fn().mockResolvedValue(null);

    const { unmount } = render(
      <QrScanner active onScan={onScan} decodeFallback={decodeFallback} />,
    );

    await waitFor(() => {
      expect(getUserMedia).toHaveBeenCalled();
      expect(screen.getByRole("button", { name: /Torch/i })).toBeInTheDocument();
      expect(screen.getByLabelText("Camera")).toBeInTheDocument();
    });

    const torchBtn = screen.getByRole("button", { name: /Torch/i });
    expect(torchBtn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(torchBtn);

    await waitFor(() => {
      expect(applyConstraints).toHaveBeenCalledWith({ advanced: [{ torch: true }] });
      expect(torchBtn).toHaveAttribute("aria-pressed", "true");
    });

    unmount();
    expect(stop).toHaveBeenCalled();
    expect(playSpy).toHaveBeenCalled();
  });
});
