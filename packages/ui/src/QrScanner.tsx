// Accessible camera QR / barcode scanner frame using the native BarcodeDetector API with
// a lazy consumer-supplied fallback hook (e.g. @zxing/wasm), camera selector, torch toggle,
// reduced-motion reticle, and keyboard fallback input.
import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Icon } from "./Icon.tsx";
import "./styles/qrscanner.css";

interface BarcodeResult {
  rawValue: string;
}

interface BarcodeDetectorLike {
  detect(source: HTMLVideoElement): Promise<BarcodeResult[]>;
}

interface BarcodeDetectorCtor {
  new (options?: { formats?: string[] }): BarcodeDetectorLike;
}

interface TorchCapabilities extends MediaTrackCapabilities {
  torch?: boolean;
}

interface TorchConstraintSet extends MediaTrackConstraintSet {
  torch?: boolean;
}

export interface QrScannerProps {
  /** Called once per detected (or manually entered) code. */
  onScan: (value: string) => void;
  /** Called when camera permission or decoding fails. */
  onError?: (error: Error) => void;
  /** Optional lazy fallback decoder called per animation frame when BarcodeDetector is unavailable. */
  decodeFallback?: (video: HTMLVideoElement, signal: AbortSignal) => Promise<string | null>;
  /** Whether the camera stream is active. Defaults to true. */
  active?: boolean;
  /** BarcodeDetector format allowlist. */
  formats?: string[];
  /** Suppress repeated fires of the same code within this window (ms). Defaults to 1500. */
  dedupeMs?: number;
  /** Accessible label for the scanner region. */
  ariaLabel?: string;
  /** Placeholder for the keyboard fallback input. */
  inputPlaceholder?: string;
  /** Label for the keyboard fallback submit button. */
  submitLabel?: string;
  className?: string;
}

const DEFAULT_FORMATS = ["qr_code", "ean_13", "ean_8", "code_128", "data_matrix"];

export function QrScanner({
  onScan,
  onError,
  decodeFallback,
  active = true,
  formats = DEFAULT_FORMATS,
  dedupeMs = 1500,
  ariaLabel = "QR and barcode scanner",
  inputPlaceholder = "Enter code manually (e.g. T-7K9M2C)",
  submitLabel = "Submit",
  className,
}: QrScannerProps) {
  const inputId = useId();
  const selectId = useId();
  const videoRef = useRef<HTMLVideoElement>(null);
  const trackRef = useRef<MediaStreamTrack | null>(null);
  const lastScanRef = useRef<{ value: string; at: number }>({ value: "", at: 0 });
  const onScanRef = useRef(onScan);
  const onErrorRef = useRef(onError);
  const fallbackRef = useRef(decodeFallback);

  onScanRef.current = onScan;
  onErrorRef.current = onError;
  fallbackRef.current = decodeFallback;

  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>("");
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [manualValue, setManualValue] = useState("");
  const [cameraState, setCameraState] = useState<"idle" | "starting" | "ready" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState<string>(
    "Point the camera at a code or enter it below.",
  );

  const emitCode = useCallback(
    (raw: string) => {
      const value = raw.trim();
      if (!value) return;
      const now = Date.now();
      if (lastScanRef.current.value === value && now - lastScanRef.current.at < dedupeMs) {
        return;
      }
      lastScanRef.current = { value, at: now };
      setStatusMessage(`Scanned ${value}`);
      onScanRef.current(value);
    },
    [dedupeMs],
  );

  useEffect(() => {
    if (!active) {
      setCameraState("idle");
      setTorchOn(false);
      setTorchSupported(false);
      return;
    }

    const mediaDevices = typeof navigator !== "undefined" ? navigator.mediaDevices : undefined;
    if (!mediaDevices?.getUserMedia) {
      setCameraState("error");
      setStatusMessage("Camera unavailable in this browser. Use the manual code input below.");
      onErrorRef.current?.(new Error("navigator.mediaDevices.getUserMedia is not available"));
      return;
    }

    const controller = new AbortController();
    let stream: MediaStream | null = null;
    let rafId = 0;

    const start = async () => {
      setCameraState("starting");
      setStatusMessage("Starting camera...");
      try {
        const videoConstraint: MediaTrackConstraints = selectedDeviceId
          ? { deviceId: { exact: selectedDeviceId } }
          : { facingMode: { ideal: "environment" } };
        stream = await mediaDevices.getUserMedia({ video: videoConstraint, audio: false });
        if (controller.signal.aborted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        const track = stream.getVideoTracks()[0] ?? null;
        trackRef.current = track;
        const caps = (track?.getCapabilities?.() ?? {}) as TorchCapabilities;
        setTorchSupported(Boolean(caps.torch));

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play?.();
        }

        if (mediaDevices.enumerateDevices) {
          const all = await mediaDevices.enumerateDevices();
          if (!controller.signal.aborted) {
            const videoInputs = all.filter((d) => d.kind === "videoinput");
            setCameras(videoInputs);
            if (!selectedDeviceId && videoInputs[0]?.deviceId) {
              setSelectedDeviceId(videoInputs[0].deviceId);
            }
          }
        }

        setCameraState("ready");

        const Detector = (globalThis as { BarcodeDetector?: BarcodeDetectorCtor }).BarcodeDetector;
        const detector = Detector ? new Detector({ formats }) : null;
        if (!detector && !fallbackRef.current) {
          setStatusMessage("Native barcode detection unavailable. Use the manual code input below.");
          return;
        }
        setStatusMessage("Scanning for codes...");

        const tick = async () => {
          if (controller.signal.aborted) return;
          const video = videoRef.current;
          if (video && video.readyState >= 2) {
            try {
              if (detector) {
                const results = await detector.detect(video);
                if (results[0]?.rawValue) emitCode(results[0].rawValue);
              } else if (fallbackRef.current) {
                const value = await fallbackRef.current(video, controller.signal);
                if (value) emitCode(value);
              }
            } catch (err) {
              onErrorRef.current?.(err instanceof Error ? err : new Error(String(err)));
            }
          }
          if (!controller.signal.aborted) {
            rafId = requestAnimationFrame(() => {
              void tick();
            });
          }
        };

        rafId = requestAnimationFrame(() => {
          void tick();
        });
      } catch (err) {
        if (controller.signal.aborted) return;
        const error = err instanceof Error ? err : new Error(String(err));
        setCameraState("error");
        setStatusMessage(`Camera error: ${error.message}. Use the manual code input below.`);
        onErrorRef.current?.(error);
      }
    };

    void start();

    return () => {
      controller.abort();
      if (rafId) cancelAnimationFrame(rafId);
      if (stream) stream.getTracks().forEach((t) => t.stop());
      trackRef.current = null;
      setTorchOn(false);
    };
  }, [active, selectedDeviceId, formats, emitCode]);

  const toggleTorch = async () => {
    const track = trackRef.current;
    if (!track || !torchSupported) return;
    const next = !torchOn;
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as TorchConstraintSet],
      });
      setTorchOn(next);
      setStatusMessage(next ? "Torch enabled." : "Torch disabled.");
    } catch (err) {
      onErrorRef.current?.(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleManualSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = manualValue.trim();
    if (!trimmed) return;
    emitCode(trimmed);
    setManualValue("");
  };

  return (
    <section
      className={["jp-qr-scanner", className].filter(Boolean).join(" ")}
      aria-label={ariaLabel}
    >
      <div className="jp-qr-scanner__viewport">
        {active && cameraState !== "error" ? (
          <>
            <video
              ref={videoRef}
              className="jp-qr-scanner__video"
              muted
              playsInline
              autoPlay
              aria-hidden
            />
            <div
              className={`jp-qr-scanner__reticle${cameraState === "ready" ? " jp-qr-scanner__reticle--active" : ""}`}
              aria-hidden
            >
              <div className="jp-qr-scanner__line" />
            </div>
          </>
        ) : (
          <div className="jp-qr-scanner__placeholder">
            <Icon name="camera" size={28} />
            <span>{cameraState === "error" ? "Camera unavailable" : "Camera paused"}</span>
          </div>
        )}
      </div>

      {(cameras.length > 1 || torchSupported) && (
        <div className="jp-qr-scanner__controls">
          {cameras.length > 1 && (
            <>
              <label htmlFor={selectId} className="adm-sr">
                Camera
              </label>
              <select
                id={selectId}
                className="jp-qr-scanner__select"
                value={selectedDeviceId}
                onChange={(e) => setSelectedDeviceId(e.target.value)}
              >
                {cameras.map((cam, idx) => (
                  <option key={cam.deviceId || idx} value={cam.deviceId}>
                    {cam.label || `Camera ${idx + 1}`}
                  </option>
                ))}
              </select>
            </>
          )}
          {torchSupported && (
            <button
              type="button"
              className="jp-qr-scanner__btn"
              aria-pressed={torchOn}
              onClick={() => void toggleTorch()}
            >
              <Icon name="bolt" size={16} />
              <span>{torchOn ? "Torch on" : "Torch"}</span>
            </button>
          )}
        </div>
      )}

      <form className="jp-qr-scanner__fallback" onSubmit={handleManualSubmit}>
        <label htmlFor={inputId} className="adm-sr">
          Manual code entry
        </label>
        <input
          id={inputId}
          type="text"
          className="jp-qr-scanner__input"
          value={manualValue}
          onChange={(e) => setManualValue(e.target.value)}
          placeholder={inputPlaceholder}
          autoComplete="off"
          spellCheck={false}
        />
        <button type="submit" className="jp-qr-scanner__btn">
          {submitLabel}
        </button>
      </form>

      <p
        className="jp-qr-scanner__status"
        role="status"
        aria-live="polite"
        data-tone={cameraState === "error" ? "danger" : undefined}
      >
        {statusMessage}
      </p>
    </section>
  );
}
