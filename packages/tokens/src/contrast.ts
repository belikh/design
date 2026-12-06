import type { ColorRole, ColorSet } from "./tokens.ts";

type RGBA = [number, number, number, number]; // 0-255, alpha 0-1

function clamp01(x: number) { return Math.max(0, Math.min(1, x)); }

export function hexToRgb(hex: string): [number, number, number] {
  const [r, g, b] = parseColor(hex);
  return [r, g, b];
}

export function rgbToHex([r, g, b]: [number, number, number]): string {
  const c = (x: number) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

function linearize(c: number): number {
  const x = c / 255;
  return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
}

function srgbToLinear(c: number): number {
  const x = c / 255;
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
}

function linearToSrgb(x: number): number {
  return x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
}

function oklchToLinearSrgb(L: number, C: number, h: number): [number, number, number] {
  const hr = (h * Math.PI) / 180;
  const a = C * Math.cos(hr);
  const b = C * Math.sin(hr);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  return [
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
  ];
}

function linearSrgbToOklab(r: number, g: number, b: number): [number, number, number] {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
  ];
}

function inGamut([r, g, b]: [number, number, number]): boolean {
  const eps = 1e-6;
  return r >= -eps && r <= 1 + eps && g >= -eps && g <= 1 + eps && b >= -eps && b <= 1 + eps;
}

function oklchToRgb(L: number, C: number, h: number): [number, number, number] {
  if (L <= 0) return [0, 0, 0];
  if (L >= 1) return [255, 255, 255];
  const chroma = Math.max(0, C);
  let rgb = oklchToLinearSrgb(L, chroma, h);
  if (!inGamut(rgb) && chroma > 0) {
    // Bisect chroma toward 0 at fixed lightness and hue so out-of-gamut colours stay true to hue.
    let lo = 0;
    let hi = chroma;
    for (let i = 0; i < 32; i++) {
      const mid = (lo + hi) * 0.5;
      if (inGamut(oklchToLinearSrgb(L, mid, h))) lo = mid;
      else hi = mid;
    }
    rgb = oklchToLinearSrgb(L, lo, h);
  }
  return [
    Math.round(clamp01(linearToSrgb(clamp01(rgb[0]))) * 255),
    Math.round(clamp01(linearToSrgb(clamp01(rgb[1]))) * 255),
    Math.round(clamp01(linearToSrgb(clamp01(rgb[2]))) * 255),
  ];
}

export function parseColor(input: string): RGBA {
  const v = input.trim().toLowerCase();
  if (v.startsWith("#")) {
    let h = v.slice(1);
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    if (h.length === 8) {
      const n = parseInt(h.slice(0, 6), 16);
      const a = parseInt(h.slice(6, 8), 16) / 255;
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255, a];
    }
    const n = parseInt(h.slice(0, 6), 16);
    if (Number.isNaN(n)) return [0, 0, 0, 1];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
  }
  const rgb = v.match(/^rgba?\(([^)]+)\)$/);
  if (rgb) {
    const parts = rgb[1].split(/[\s,/]+/).filter(Boolean);
    const ch = (s: string) => (s.endsWith("%") ? (parseFloat(s) / 100) * 255 : parseFloat(s));
    const r = ch(parts[0]);
    const g = ch(parts[1]);
    const b = ch(parts[2]);
    const a = parts[3] !== undefined ? (parts[3].endsWith("%") ? parseFloat(parts[3]) / 100 : parseFloat(parts[3])) : 1;
    return [r, g, b, Number.isNaN(a) ? 1 : a];
  }
  const oklch = v.match(/^oklch\(([^)]+)\)$/);
  if (oklch) {
    const parts = oklch[1].split(/[\s/]+/).filter(Boolean);
    const L = parts[0]?.endsWith("%") ? parseFloat(parts[0]) / 100 : parseFloat(parts[0]);
    const C = parts[1]?.endsWith("%") ? (parseFloat(parts[1]) / 100) * 0.4 : parseFloat(parts[1]);
    const h = parseFloat(parts[2]);
    const a = parts[3] !== undefined ? (parts[3].endsWith("%") ? parseFloat(parts[3]) / 100 : parseFloat(parts[3])) : 1;
    if (Number.isNaN(L) || Number.isNaN(C)) return [0, 0, 0, 1];
    const [r, g, b] = oklchToRgb(L, C, Number.isNaN(h) ? 0 : h);
    return [r, g, b, Number.isNaN(a) ? 1 : a];
  }
  return [0, 0, 0, 1];
}

function composite(fg: RGBA, bg: RGBA): [number, number, number] {
  const a = fg[3] + bg[3] * (1 - fg[3]);
  if (a <= 0) return [0, 0, 0];
  return [
    (fg[0] * fg[3] + bg[0] * bg[3] * (1 - fg[3])) / a,
    (fg[1] * fg[3] + bg[1] * bg[3] * (1 - fg[3])) / a,
    (fg[2] * fg[3] + bg[2] * bg[3] * (1 - fg[3])) / a,
  ];
}

/** Perceptual mix in OKLab: t=0 → a, t=1 → b. Returns gamut-mapped hex. */
export function mix(a: string, b: string, t: number): string {
  const A = parseColor(a);
  const B = parseColor(b);
  const [La, aa, ba] = linearSrgbToOklab(srgbToLinear(A[0]), srgbToLinear(A[1]), srgbToLinear(A[2]));
  const [Lb, ab, bb] = linearSrgbToOklab(srgbToLinear(B[0]), srgbToLinear(B[1]), srgbToLinear(B[2]));
  const L = La + (Lb - La) * t;
  const A_ = aa + (ab - aa) * t;
  const B_ = ba + (bb - ba) * t;
  const C = Math.hypot(A_, B_);
  const h = (Math.atan2(B_, A_) * 180) / Math.PI;
  return rgbToHex(oklchToRgb(L, C, Number.isNaN(h) ? 0 : h));
}

export function luminance(color: string): number {
  const [r, g, b] = parseColor(color);
  const rl = linearize(r), gl = linearize(g), bl = linearize(b);
  return 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;
}

export function contrastRatio(a: string, b: string): number {
  const A = parseColor(a);
  const B = parseColor(b);
  const fg = A[3] < 1 ? composite(A, B) : [A[0], A[1], A[2]] as [number, number, number];
  const bg = [B[0], B[1], B[2]] as [number, number, number];
  const lum = ([r, g, bl]: [number, number, number]) => 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(bl);
  const la = lum(fg);
  const lb = lum(bg);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export function isHex(v: string): boolean {
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v.trim());
}

export function isValidColor(v: string): boolean {
  const s = v.trim();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(s)) return true;
  const oklch = s.match(/^oklch\(\s*([^\s/)]+)\s+([^\s/)]+)\s+([^\s/)]+?)(?:\s*\/\s*([^\s)]+))?\s*\)$/i);
  if (oklch) {
    const parseUnit = (raw: string, pctScale = 1) => {
      if (raw.endsWith("%")) {
        const n = Number(raw.slice(0, -1));
        return Number.isFinite(n) ? (n / 100) * pctScale : NaN;
      }
      const n = Number(raw);
      return Number.isFinite(n) ? n : NaN;
    };
    const L = parseUnit(oklch[1]);
    const C = parseUnit(oklch[2], 0.4);
    const hRaw = oklch[3].replace(/deg$/i, "");
    const h = Number(hRaw);
    const a = oklch[4] !== undefined ? parseUnit(oklch[4]) : 1;
    return Number.isFinite(L) && L >= 0 && L <= 1 && Number.isFinite(C) && C >= 0 && Number.isFinite(h) && Number.isFinite(a) && a >= 0 && a <= 1;
  }
  const rgb = s.match(/^rgba?\(([^)]+)\)$/i);
  if (rgb) {
    const body = rgb[1].trim();
    const parts = body.includes(",") ? body.split(",").map((x) => x.trim()) : body.split(/[\s/]+/).filter(Boolean);
    if (parts.length !== 3 && parts.length !== 4) return false;
    const ch = (raw: string) => {
      if (raw.endsWith("%")) {
        const n = Number(raw.slice(0, -1));
        return Number.isFinite(n) && n >= 0 && n <= 100;
      }
      const n = Number(raw);
      return Number.isFinite(n) && n >= 0 && n <= 255;
    };
    if (!ch(parts[0]) || !ch(parts[1]) || !ch(parts[2])) return false;
    if (parts[3] !== undefined) {
      const raw = parts[3];
      const a = raw.endsWith("%") ? Number(raw.slice(0, -1)) / 100 : Number(raw);
      if (!Number.isFinite(a) || a < 0 || a > 1) return false;
    }
    return true;
  }
  return false;
}

export interface ContrastPair {
  fg: ColorRole;
  bg: ColorRole;
  /** AA threshold: 4.5 for text, 3 for non-text UI (borders/focus rings). */
  min: number;
  kind: "text" | "ui";
}

const STATUS = ["ok", "warn", "danger", "info"] as const;

export const CONTRAST_PAIRS: ContrastPair[] = [
  ...(["text", "textMuted", "accent"] as const).flatMap((fg) =>
    (["bg", "surface", "surfaceRaised"] as const).map((bg) => ({ fg, bg, min: 4.5, kind: "text" as const })),
  ),
  { fg: "onAccent", bg: "accent", min: 4.5, kind: "text" },
  ...STATUS.flatMap((s) => [
    { fg: s, bg: `${s}Bg` as ColorRole, min: 4.5, kind: "text" as const },
    { fg: s, bg: "surface" as ColorRole, min: 4.5, kind: "text" as const },
    { fg: "text" as ColorRole, bg: `${s}Bg` as ColorRole, min: 4.5, kind: "text" as const },
  ]),
  { fg: "border", bg: "bg", min: 1.2, kind: "ui" },
];

export interface ContrastResult extends ContrastPair {
  ratio: number;
  pass: boolean;
}

export function checkContrast(c: ColorSet): ContrastResult[] {
  return CONTRAST_PAIRS.map((p) => {
    const ratio = contrastRatio(c[p.fg], c[p.bg]);
    return { ...p, ratio, pass: ratio >= p.min };
  });
}
