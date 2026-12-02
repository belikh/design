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

function oklchToRgb(L: number, C: number, h: number): [number, number, number] {
  const hr = (h * Math.PI) / 180;
  const a = C * Math.cos(hr);
  const b = C * Math.sin(hr);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  let r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  let g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  let bl = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;
  const toSrgb = (x: number) => x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
  return [Math.round(clamp01(toSrgb(r)) * 255), Math.round(clamp01(toSrgb(g)) * 255), Math.round(clamp01(toSrgb(bl)) * 255)];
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
    const r = parseFloat(parts[0]);
    const g = parseFloat(parts[1]);
    const b = parseFloat(parts[2]);
    const a = parts[3] !== undefined ? parseFloat(parts[3]) : 1;
    return [r, g, b, Number.isNaN(a) ? 1 : a];
  }
  const oklch = v.match(/^oklch\(([^)]+)\)$/);
  if (oklch) {
    const parts = oklch[1].split(/[\s/]+/).filter(Boolean);
    const L = parseFloat(parts[0]);
    const C = parseFloat(parts[1]);
    const h = parseFloat(parts[2]);
    const a = parts[3] !== undefined ? parseFloat(parts[3]) : 1;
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

/** Linear mix in sRGB: t=0 → a, t=1 → b. Returns hex for compatibility. */
export function mix(a: string, b: string, t: number): string {
  const A = parseColor(a);
  const B = parseColor(b);
  return rgbToHex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]);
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
