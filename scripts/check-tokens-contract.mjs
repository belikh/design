#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tokensPath = join(root, "packages/tokens/jupiter.tokens.json");
const bad = [];

if (!existsSync(tokensPath)) {
  console.error(`Token contract check failed:\n  missing file: ${tokensPath}`);
  process.exit(1);
}

let tokens;
try {
  tokens = JSON.parse(readFileSync(tokensPath, "utf8"));
} catch (e) {
  console.error(`Token contract check failed:\n  invalid JSON: ${tokensPath}\n  ${e.message}`);
  process.exit(1);
}

if (!tokens || typeof tokens !== "object" || Array.isArray(tokens)) {
  console.error("Token contract check failed:\n  tokens root must be an object");
  process.exit(1);
}

const requiredGroups = [
  "color",
  "font",
  "type",
  "space",
  "radius",
  "motion",
  "layout",
  "control",
  "kiosk",
  "brand",
  "elevation",
  "z",
  "chrome",
  "density",
  "device",
];
for (const g of requiredGroups) {
  if (!(g in tokens)) bad.push(`missing top-level group: ${g}`);
}

const requiredRoles = [
  "bg",
  "surface",
  "surfaceRaised",
  "border",
  "text",
  "textMuted",
  "accent",
  "onAccent",
  "ok",
  "okBg",
  "warn",
  "warnBg",
  "danger",
  "dangerBg",
  "info",
  "infoBg",
];

const color = tokens.color;
if (!color || typeof color !== "object" || Array.isArray(color)) {
  bad.push("color must be an object");
} else {
  for (const scheme of ["light", "dark"]) {
    const set = color[scheme];
    if (!set || typeof set !== "object" || Array.isArray(set)) {
      bad.push(`color.${scheme} must be an object`);
      continue;
    }
    for (const role of requiredRoles) {
      if (!(role in set)) bad.push(`color.${scheme} missing role: ${role}`);
      else if (typeof set[role] !== "string" || !set[role].trim()) bad.push(`color.${scheme}.${role} must be a non-empty string`);
    }
  }
}

const brand = tokens.brand;
if (!brand || typeof brand !== "object" || Array.isArray(brand)) {
  bad.push("brand must be an object");
} else {
  const entries = Object.entries(brand);
  if (entries.length === 0) bad.push("brand must contain at least one preset");
  for (const [id, preset] of entries) {
    if (!preset || typeof preset !== "object" || Array.isArray(preset)) {
      bad.push(`brand.${id} must be an object`);
      continue;
    }
    if (typeof preset.label !== "string" || !preset.label.trim()) bad.push(`brand.${id}.label must be a non-empty string`);
    if (!Array.isArray(preset.palette) || preset.palette.length === 0) bad.push(`brand.${id}.palette must be a non-empty array`);
    else if (preset.palette.some((c) => typeof c !== "string" || !c.trim())) bad.push(`brand.${id}.palette must contain non-empty strings`);
    for (const scheme of ["light", "dark"]) {
      const s = preset[scheme];
      if (!s || typeof s !== "object" || Array.isArray(s)) {
        bad.push(`brand.${id}.${scheme} must be an object`);
        continue;
      }
      for (const role of ["accent", "onAccent"]) {
        if (!(role in s)) bad.push(`brand.${id}.${scheme} missing ${role}`);
        else if (typeof s[role] !== "string" || !s[role].trim()) bad.push(`brand.${id}.${scheme}.${role} must be a non-empty string`);
      }
    }
  }
}

if (bad.length) {
  console.error(`Token contract check failed:\n  ${bad.join("\n  ")}`);
  process.exit(1);
}

const brandCount = Object.keys(tokens.brand || {}).length;
console.log(`Token contract ok (${requiredGroups.length} groups, ${requiredRoles.length} roles/scheme, ${brandCount} brand presets).`);
