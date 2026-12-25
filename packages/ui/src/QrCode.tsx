// Zero-canvas deterministic inline SVG QR code using pure TypeScript ISO/IEC 18004 encoding.
// Uses currentColor / var(--jp-text) and var(--jp-font-mono) tokens; no external CDN or canvas.
import { useMemo } from "react";
import { encodeQrMatrix, qrMatrixToPath, type QrEcc, type QrMatrix } from "./qrMatrix.ts";
import "./styles/qrcode.css";

export { encodeQrMatrix, qrMatrixToPath };
export type { QrEcc, QrMatrix };

export interface QrCodeProps {
  /** UTF-8 string payload to encode (e.g. "https://jupiter.au/q/T-7K9M2C"). */
  value: string;
  /** Error correction level. Defaults to "Q" (25% recovery, recommended for physical labels). */
  ecc?: QrEcc;
  /** Rendered width/height of the SVG in CSS pixels. Defaults to 160. */
  size?: number;
  /** Quiet-zone margin in QR modules around the symbol. Defaults to 4. */
  quietZone?: number;
  /** Optional caption rendered below the QR code in monospace. */
  caption?: string;
  /** Accessible label override. Defaults to "QR code for <value>". */
  ariaLabel?: string;
  className?: string;
}

export function QrCode({
  value,
  ecc = "Q",
  size = 160,
  quietZone = 4,
  caption,
  ariaLabel,
  className,
}: QrCodeProps) {
  const { path, viewSize, version } = useMemo(() => {
    const matrix = encodeQrMatrix(value, ecc);
    const total = matrix.size + quietZone * 2;
    return {
      path: qrMatrixToPath(matrix, quietZone),
      viewSize: total,
      version: matrix.version,
    };
  }, [value, ecc, quietZone]);

  const label = ariaLabel ?? `QR code for ${value}`;

  return (
    <figure className={["jp-qr", className].filter(Boolean).join(" ")}>
      <div className="jp-qr__frame">
        <svg
          className="jp-qr__svg"
          role="img"
          aria-label={label}
          data-qr-version={version}
          data-qr-ecc={ecc}
          viewBox={`0 0 ${viewSize} ${viewSize}`}
          width={size}
          height={size}
          shapeRendering="crispEdges"
        >
          <path d={path} fill="currentColor" />
        </svg>
      </div>
      {caption && <figcaption className="jp-qr__caption">{caption}</figcaption>}
    </figure>
  );
}
