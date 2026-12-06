// Colour-vision-deficiency and contrast check for the 8-colour categorical chart palette (light and dark).
// Reads --adm-c1..c8 from packages/ui/src/styles/base.css, resolves --jp-* tokens and color-mix(in oklch|oklab, ...),
// simulates protanopia, deuteranopia and tritanopia (Machado et al. 2009, severity 1.0), and enforces
// both ΔE >= 10 and WCAG >= 3:1 contrast against --jp-surface-raised for the first six series in both schemes.
import { readFileSync } from "node:fs";
import { contrastRatio, mix, parseColor, rgbToHex } from "@belikh/jupiter-tokens";

const tokens = JSON.parse(readFileSync(new URL("../../packages/tokens/jupiter.tokens.json", import.meta.url), "utf8"));
const baseCss = readFileSync(new URL("../../packages/ui/src/styles/base.css", import.meta.url), "utf8");
const rootBlock = /:root\s*\{([\s\S]*?)\n\}/.exec(baseCss)?.[1] ?? "";

const ROLE_BY_VAR = {
  "--jp-bg": "bg",
  "--jp-surface": "surface",
  "--jp-surface-raised": "surfaceRaised",
  "--jp-border": "border",
  "--jp-text": "text",
  "--jp-text-muted": "textMuted",
  "--jp-accent": "accent",
  "--jp-on-accent": "onAccent",
  "--jp-ok": "ok",
  "--jp-ok-bg": "okBg",
  "--jp-warn": "warn",
  "--jp-warn-bg": "warnBg",
  "--jp-danger": "danger",
  "--jp-danger-bg": "dangerBg",
  "--jp-info": "info",
  "--jp-info-bg": "infoBg",
};

const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gam = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
const rgb01 = (str) => parseColor(str).slice(0, 3).map((x) => x / 255);

const linearToOklab = ([r, g, b]) => {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
  ];
};

const oklchToLinear = (L, C, h) => {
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
};

const gamutMapOklchToRgb01 = (L, C, h) => {
  if (L <= 0) return [0, 0, 0];
  if (L >= 1) return [1, 1, 1];
  const inGamut = ([r, g, b]) => r >= -1e-6 && r <= 1 + 1e-6 && g >= -1e-6 && g <= 1 + 1e-6 && b >= -1e-6 && b <= 1 + 1e-6;
  let rgb = oklchToLinear(L, C, h);
  if (!inGamut(rgb) && C > 0) {
    let lo = 0, hi = C;
    for (let i = 0; i < 32; i++) {
      const mid = (lo + hi) * 0.5;
      if (inGamut(oklchToLinear(L, mid, h))) lo = mid;
      else hi = mid;
    }
    rgb = oklchToLinear(L, lo, h);
  }
  return rgb.map((x) => Math.min(1, Math.max(0, gam(Math.min(1, Math.max(0, x))))));
};

const toOklch = (color) => {
  const [L, a, b] = linearToOklab(rgb01(color).map(lin));
  return [L, Math.hypot(a, b), ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360];
};

const mixCssOklch = (colorA, colorB, t) => {
  const [La, Ca, ha] = toOklch(colorA);
  const [Lb, Cb, hb] = toOklch(colorB);
  let h = ha;
  if (Ca < 1e-4) h = hb;
  else if (Cb >= 1e-4) {
    let d = hb - ha;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    h = ha + d * t;
  }
  const rgb = gamutMapOklchToRgb01(La + (Lb - La) * t, Ca + (Cb - Ca) * t, h);
  return rgbToHex(rgb.map((x) => x * 255));
};

function resolveAtom(expr, schemeColors) {
  const s = expr.trim();
  if (s === "black") return "#000000";
  if (s === "white") return "#ffffff";
  const varMatch = /^var\((--jp-[a-z-]+)\)$/.exec(s);
  if (varMatch) {
    const role = ROLE_BY_VAR[varMatch[1]];
    if (!role) throw new Error(`Unknown CSS token ${varMatch[1]}`);
    return schemeColors[role];
  }
  return s;
}

function evalCssColor(expr, schemeColors) {
  const s = expr.trim();
  const cm = /^color-mix\(\s*in\s+(oklch|oklab)\s*,\s*(.+?)\s+([0-9.]+)%\s*,\s*(.+?)\s*\)$/i.exec(s);
  if (cm) {
    const [, space, rawA, pct, rawB] = cm;
    const t = 1 - Number(pct) / 100;
    const a = resolveAtom(rawA, schemeColors);
    const b = resolveAtom(rawB, schemeColors);
    return space.toLowerCase() === "oklch" ? mixCssOklch(a, b, t) : mix(a, b, t);
  }
  const atom = resolveAtom(s, schemeColors);
  return rgbToHex(parseColor(atom).slice(0, 3));
}

const rawSeries = [];
for (let i = 1; i <= 8; i++) {
  const m = new RegExp(`--adm-c${i}:\\s*([^;]+);`).exec(rootBlock);
  if (!m) throw new Error(`Missing --adm-c${i} in packages/ui/src/styles/base.css`);
  rawSeries.push(m[1].trim());
}

const MACHADO = {
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]],
};
const sim = (rgb, m) => {
  const l = rgb.map(lin);
  return m.map((row) => Math.min(1, Math.max(0, gam(row[0] * l[0] + row[1] * l[1] + row[2] * l[2]))));
};
const lab = (rgb) => {
  const [r, g, b] = rgb.map(lin);
  const x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047;
  const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
};
const dE = (a, b) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]));

let worstDe = 99;
let worstContrast = 99;
const contrastFails = [];

for (const scheme of ["light", "dark"]) {
  const c = tokens.color[scheme];
  const hexes = rawSeries.map((expr) => evalCssColor(expr, c));
  const pal = hexes.map(rgb01);
  if (pal.some((p) => p.some(Number.isNaN))) {
    throw new Error(`NaN encountered while resolving ${scheme} palette: ${hexes.join(", ")}`);
  }

  const ratios = hexes.slice(0, 6).map((h, i) => {
    const r = contrastRatio(h, c.surfaceRaised);
    worstContrast = Math.min(worstContrast, r);
    if (r < 3) contrastFails.push(`${scheme} c${i + 1} (${h} vs ${c.surfaceRaised}): ${r.toFixed(2)}:1 < 3.00:1`);
    return `c${i + 1}=${r.toFixed(2)}`;
  });
  console.log(`${scheme.padEnd(5)} contrast vs surfaceRaised (gate >= 3.0): ${ratios.join(" ")}`);

  for (const [mode, m] of [["normal", null], ...Object.entries(MACHADO)]) {
    const cols = pal.map((p) => (m ? sim(p, m) : p));
    let min = 99, pair = "", min6 = 99;
    for (let i = 0; i < cols.length; i++) {
      for (let j = i + 1; j < cols.length; j++) {
        const d = dE(cols[i], cols[j]);
        if (d < min) { min = d; pair = `c${i + 1} vs c${j + 1}`; }
        if (j < 6 && d < min6) min6 = d;
      }
    }
    worstDe = Math.min(worstDe, min6);
    console.log(`${scheme.padEnd(5)} ${mode.padEnd(7)} first six min ΔE ${min6.toFixed(1).padStart(5)} | all eight ${min.toFixed(1).padStart(5)} (${pair})`);
  }
}

console.log(`\nFirst six series, worst case across both schemes and all vision types: ΔE ${worstDe.toFixed(1)} (gate: >= 10), contrast ${worstContrast.toFixed(2)}:1 (gate: >= 3.0).`);
if (worstDe < 10) { console.error("Palette is not colour-vision safe"); process.exit(1); }
if (contrastFails.length) {
  console.error("Palette fails 3:1 non-text contrast vs surfaceRaised:\n  " + contrastFails.join("\n  "));
  process.exit(1);
}
