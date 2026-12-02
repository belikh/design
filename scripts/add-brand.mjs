#!/usr/bin/env node
// Add or update a data-brand preset in packages/tokens/jupiter.tokens.json.
// Usage:
//   node scripts/add-brand.mjs --slug ocean --label "Ocean" --colors "#1e3d59,#f5f0e1,#ff6e40,#ffc13b"
//   node scripts/add-brand.mjs --slug ocean --label "Ocean" --colors "#1e3d59,#ff6e40" --accent 1
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tokensPath = join(root, "packages/tokens/jupiter.tokens.json");
const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const slug = flag("--slug");
const label = flag("--label");
const colorsRaw = flag("--colors");
const accentIdx = Number(flag("--accent", "0"));
if (!slug || !label || !colorsRaw) {
  console.error("Usage: node scripts/add-brand.mjs --slug <slug> --label <Label> --colors <#hex,#hex,...> [--accent <index>]");
  process.exit(1);
}
if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) { console.error("slug must be lowercase letters/numbers/hyphens"); process.exit(1); }

function srgbToLinear(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }
function linearToSrgb(x) { x = Math.max(0, Math.min(1, x)); return x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055; }
function hexToRgb(h) {
  h = h.trim().replace(/^#/, "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (h.length === 8) h = h.slice(0, 6);
  if (!/^[0-9a-fA-F]{6}$/.test(h)) throw new Error(`bad hex: ${h}`);
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function rgbToOklch(r, g, b) {
  const rl = srgbToLinear(r), gl = srgbToLinear(g), bl = srgbToLinear(b);
  const l = 0.4122214708 * rl + 0.5363325363 * gl + 0.0514459929 * bl;
  const m = 0.2119034982 * rl + 0.6806995451 * gl + 0.1073969566 * bl;
  const s = 0.0883024619 * rl + 0.2817188376 * gl + 0.6299787005 * bl;
  const cbrt = (x) => x >= 0 ? Math.cbrt(x) : -Math.cbrt(-x);
  const l_ = cbrt(l), m_ = cbrt(m), s_ = cbrt(s);
  const L = 0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_;
  const A = 1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_;
  const B = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_;
  const C = Math.sqrt(A * A + B * B);
  const H = (Math.atan2(B, A) * 180 / Math.PI + 360) % 360;
  return [L, C, H];
}
function oklchToRgb(L, C, h) {
  const hr = h * Math.PI / 180;
  const a = C * Math.cos(hr), b = C * Math.sin(hr);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
  const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
  const r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bl = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;
  return [Math.round(Math.max(0, Math.min(1, linearToSrgb(r))) * 255), Math.round(Math.max(0, Math.min(1, linearToSrgb(g))) * 255), Math.round(Math.max(0, Math.min(1, linearToSrgb(bl))) * 255)];
}
function relLum([r, g, b]) { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; const R = f(r), G = f(g), B = f(b); return 0.2126 * R + 0.7152 * G + 0.0722 * B; }
function contrast(a, b) { const [l1, l2] = [relLum(a), relLum(b)].sort((x, y) => y - x); return (l1 + 0.05) / (l2 + 0.05); }
function fmt(L, C, h) { return `oklch(${L.toFixed(3)} ${C.toFixed(3)} ${h.toFixed(1)})`; }
function onAccent(L, C, h) {
  const rgb = oklchToRgb(L, C, h);
  const white = [255, 255, 255], dark = [14, 16, 22];
  const cw = contrast(rgb, white), cd = contrast(rgb, dark);
  if (cw >= 4.5) return "oklch(0.991 0.003 90.0)";
  if (cd >= 4.5) return "oklch(0.174 0.013 270.6)";
  return cw >= cd ? "oklch(0.991 0.003 90.0)" : "oklch(0.174 0.013 270.6)";
}
function darkVariant(L, C, h) { const L2 = Math.max(L, 0.72); const C2 = L2 > 0.75 ? C * 0.85 : C; return [L2, C2, h]; }

const hexes = colorsRaw.split(/[\s,]+/).filter(Boolean);
if (!hexes.length) { console.error("no colours"); process.exit(1); }
const palette = hexes.map((hx) => { const [r, g, b] = hexToRgb(hx); const [L, C, H] = rgbToOklch(r, g, b); return fmt(L, C, H); });
const accent = hexes[Math.min(Math.max(accentIdx, 0), hexes.length - 1)];
const [ar, ag, ab] = hexToRgb(accent);
const [L, C, H] = rgbToOklch(ar, ag, ab);
const [dL, dC, dH] = darkVariant(L, C, H);

const t = JSON.parse(readFileSync(tokensPath, "utf8"));
t.brand = t.brand ?? {};
t.brand[slug] = {
  label,
  palette,
  light: { accent: fmt(L, C, H), onAccent: onAccent(L, C, H) },
  dark: { accent: fmt(dL, dC, dH), onAccent: onAccent(dL, dC, dH) },
};
writeFileSync(tokensPath, JSON.stringify(t, null, 2) + "\n");
console.log(`Added brand ${slug} (${label}) with ${palette.length} palette colours`);
