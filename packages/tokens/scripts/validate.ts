// Release gate: the tokens must be structurally valid, WCAG-AA clean in both schemes
// (including all derived brand presets), colour-science accurate, and non-CSS targets valid.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_TOKENS, isTokens, type ColorSet } from "../src/tokens.ts";
import { checkContrast, isHex, isValidColor, mix, parseColor, rgbToHex } from "../src/contrast.ts";
import { OUTPUTS, ansiPalette, deriveBrandColors } from "../src/generate.ts";
import { generateGithubTheme } from "../src/github.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { version: string };
const errors: string[] = [];

// The Rust crate must be released in lockstep with the tokens.
const cargo = readFileSync(join(root, "..", "rust", "Cargo.toml"), "utf8");
const cargoVersion = /^version\s*=\s*"([^"]+)"/m.exec(cargo)?.[1];
if (cargoVersion !== pkg.version) errors.push(`version mismatch: packages/rust/Cargo.toml is ${cargoVersion}, package.json is ${pkg.version}`);

if (!isTokens(DEFAULT_TOKENS)) errors.push("jupiter.tokens.json is not a valid token set");
if (DEFAULT_TOKENS.version !== pkg.version) {
  errors.push(`version mismatch: jupiter.tokens.json is ${DEFAULT_TOKENS.version}, package.json is ${pkg.version}`);
}
for (const scheme of ["light", "dark"] as const) {
  for (const r of checkContrast(DEFAULT_TOKENS.color[scheme])) {
    if (!r.pass) errors.push(`contrast ${scheme}: ${r.fg} on ${r.bg} is ${r.ratio.toFixed(2)}, needs ${r.min}`);
  }
}

// Derived brand presets must pass full WCAG AA contrast in both light and dark modes.
const brands = Object.entries(DEFAULT_TOKENS.brand ?? {});
for (const [name, preset] of brands) {
  for (const scheme of ["light", "dark"] as const) {
    const resolved = {
      ...DEFAULT_TOKENS.color[scheme],
      ...deriveBrandColors(DEFAULT_TOKENS.color[scheme], preset[scheme], scheme, preset.palette),
    } as ColorSet;
    for (const r of checkContrast(resolved)) {
      if (!r.pass) errors.push(`brand ${name} (${scheme}): ${r.fg} on ${r.bg} is ${r.ratio.toFixed(2)}, needs ${r.min}`);
    }
  }
}

// Colour science unit assertions: Rust parity, chroma-preserving gamut mapping, OKLab mix, isValidColor.
const toHex = (c: string) => rgbToHex(parseColor(c).slice(0, 3) as [number, number, number]);
if (toHex(DEFAULT_TOKENS.color.light.bg) !== "#faf9f7") {
  errors.push(`Rust parity: LIGHT.bg resolved to ${toHex(DEFAULT_TOKENS.color.light.bg)}, expected #faf9f7`);
}
if (toHex(DEFAULT_TOKENS.color.light.accent) !== "#4b3fbf") {
  errors.push(`Rust parity: LIGHT.accent resolved to ${toHex(DEFAULT_TOKENS.color.light.accent)}, expected #4b3fbf`);
}

function rgbToOklch(r255: number, g255: number, b255: number): [number, number, number] {
  const lin = (c: number) => {
    const x = c / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  const r = lin(r255), g = lin(g255), b = lin(b255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
  const h = ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360;
  return [L, Math.hypot(a, bb), h];
}

for (const [sample, expectedHue] of [
  ["oklch(0.7 0.35 150)", 150],
  ["oklch(0.635 0.299 323.4)", 323.4],
] as const) {
  const [r, g, b] = parseColor(sample);
  const [, , actualHue] = rgbToOklch(r, g, b);
  const diff = Math.abs(((actualHue - expectedHue + 540) % 360) - 180);
  if (diff > 2.0) errors.push(`gamut map hue drift for ${sample}: got ${actualHue.toFixed(2)} deg (diff ${diff.toFixed(2)})`);
}

const greyMid = mix("#000000", "#ffffff", 0.5);
const [greyL] = rgbToOklch(...(parseColor(greyMid).slice(0, 3) as [number, number, number]));
if (greyMid === "#808080" || Math.abs(greyL - 0.5) > 0.03) {
  errors.push(`mix(#000000, #ffffff, 0.5) expected OKLab L~0.5, got ${greyMid} (L=${greyL.toFixed(3)})`);
}
const blueYellowMid = mix("#0000ff", "#ffff00", 0.5);
const [byL] = rgbToOklch(...(parseColor(blueYellowMid).slice(0, 3) as [number, number, number]));
if (blueYellowMid === "#808080" || byL < 0.65) {
  errors.push(`mix(#0000ff, #ffff00, 0.5) expected perceptual OKLab midpoint, got ${blueYellowMid} (L=${byL.toFixed(3)})`);
}

if (!isHex("#4b3fbf") || isHex("oklch(0.5 0.1 200)")) errors.push("isHex behaviour regressed");
for (const valid of ["#abc", "#4b3fbf", "#4b3fbf80", "oklch(0.982 0.003 84.6)", "rgb(0 0 0 / 0.12)"]) {
  if (!isValidColor(valid)) errors.push(`isValidColor rejected valid colour: ${valid}`);
}
for (const invalid of ["", "not-a-color", "#12345", "oklch()", "rgb(1, 2)"]) {
  if (isValidColor(invalid)) errors.push(`isValidColor accepted invalid colour: ${invalid}`);
}

// Non-CSS generators must emit valid target syntax with zero oklch(...) or CSS4 rgb(... / ...).
const nonCssIds = ["esphome", "slint", "gtk-light", "gtk-dark", "qml", "go", "rust", "email", "email-letter", "terminal", "xresources", "latex"];
for (const id of nonCssIds) {
  const out = OUTPUTS.find((o) => o.id === id);
  if (!out) { errors.push(`missing output generator: ${id}`); continue; }
  const text = out.build(DEFAULT_TOKENS);
  if (/oklch\(/i.test(text)) errors.push(`${id}: output contains raw oklch(...)`);
  if (/rgb\(\s*\d+\s+\d+\s+\d+\s*\//i.test(text)) errors.push(`${id}: output contains CSS4 rgb(... / ...)`);
  if (id === "esphome") {
    for (const m of text.matchAll(/hex:\s*"([^"]+)"/g)) {
      if (!/^[0-9A-F]{6}$/.test(m[1])) errors.push(`esphome: invalid hex literal "${m[1]}"`);
    }
  }
  if (id === "email" || id === "email-letter") {
    const title = /<title>([^<]+)<\/title>/.exec(text)?.[1] ?? "";
    if (title.includes("—")) errors.push(`${id}: title contains em-dash: "${title}"`);
  }
}

const ansi = ansiPalette(DEFAULT_TOKENS);
if (!/^#[0-9a-f]{6}$/i.test(ansi.colors[8].hex) || ansi.colors[8].hex.toLowerCase() === "#ffffff") {
  errors.push(`ansiPalette bright black invalid: ${ansi.colors[8].hex}`);
}
for (const c of [ansi.bg, ansi.fg, ansi.cursor, ...ansi.colors.map((x) => x.hex)]) {
  if (!/^#[0-9a-f]{6}$/i.test(c)) errors.push(`ansiPalette non-hex colour: ${c}`);
}

const gh = JSON.parse(generateGithubTheme(DEFAULT_TOKENS)) as { color: { dark: { accent: string } } };
if (gh.color.dark.accent !== DEFAULT_TOKENS.color.dark.accent) {
  errors.push(`generateGithubTheme altered dark.accent: ${gh.color.dark.accent}`);
}

if (errors.length) {
  console.error(errors.map((e) => `  x ${e}`).join("\n"));
  process.exit(1);
}
console.log(`tokens ${pkg.version}: valid, version in sync, contrast passes (light + dark + ${brands.length} brands), colour science & non-CSS targets ok`);
