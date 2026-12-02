import { describe, expect, it } from "vitest";
import manifest from "./components.manifest.json";

const files = import.meta.glob("./*.{ts,tsx}", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const MATURITY = new Set(["stable", "beta", "experimental", "demo"]);
describe("component manifest", () => {
  it("lists only components that still exist in the named file", () => {
    for (const c of manifest.components) {
      const text = files[`./${c.file}`]; expect(text, `${c.file} missing`).toBeTruthy();
      expect(new RegExp(`export (function|const|class|type|interface) ${c.name}\\b|export \\{[^}]*\\b${c.name}\\b`).test(text), `${c.name} not exported from ${c.file}`).toBe(true);
      expect(c.when.length, `${c.name} needs a "when"`).toBeGreaterThan(5);
    }
  });
  it("has no duplicate names", () => { const n = manifest.components.map((c) => c.name); expect(new Set(n).size).toBe(n.length); });
  it("declares v2 maturity metadata", () => {
    expect(manifest.schemaVersion).toBeGreaterThanOrEqual(2);
    for (const c of manifest.components) {
      expect(MATURITY.has(c.status), `${c.name} has invalid status ${c.status}`).toBe(true);
      expect(typeof c.package, `${c.name} package`).toBe("string");
      expect(typeof c.since, `${c.name} since`).toBe("string");
      expect(typeof c.a11y, `${c.name} a11y`).toBe("string");
      expect(Array.isArray(c.tests), `${c.name} tests`).toBe(true);
    }
  });
  it("has typed v2 catalog fields when present", () => {
    const names = new Set(manifest.components.map((c) => c.name));
    for (const c of manifest.components) {
      if (c.description !== undefined) expect(typeof c.description, `${c.name} description`).toBe("string");
      if (c.import !== undefined) expect(typeof c.import, `${c.name} import`).toBe("string");
      if (c.examples !== undefined) expect(Array.isArray(c.examples) && c.examples.every((e: unknown) => typeof e === "string"), `${c.name} examples`).toBe(true);
      if (c.states !== undefined) expect(Array.isArray(c.states) && c.states.every((s: unknown) => typeof s === "string"), `${c.name} states`).toBe(true);
      if (c.platforms !== undefined) expect(Array.isArray(c.platforms) && c.platforms.every((p: unknown) => typeof p === "string"), `${c.name} platforms`).toBe(true);
      if (c.related !== undefined) {
        expect(Array.isArray(c.related) && c.related.every((r: unknown) => typeof r === "string"), `${c.name} related`).toBe(true);
        for (const r of c.related as string[]) expect(names.has(r), `${c.name} related unknown ${r}`).toBe(true);
      }
      if (c.deprecation !== undefined) {
        expect(c.deprecation === null || (typeof c.deprecation === "object" && !Array.isArray(c.deprecation)), `${c.name} deprecation`).toBe(true);
      }
    }
  });
  it("has deep v2 catalog fields", () => {
    for (const c of manifest.components as any[]) {
      expect(Array.isArray(c.whenNotToUse) && c.whenNotToUse.every((s: unknown) => typeof s === "string"), `${c.name} whenNotToUse`).toBe(true);
      expect(Array.isArray(c.composition) && c.composition.every((s: unknown) => typeof s === "string"), `${c.name} composition`).toBe(true);
      expect(Array.isArray(c.a11yNotes) && c.a11yNotes.every((s: unknown) => typeof s === "string"), `${c.name} a11yNotes`).toBe(true);
      expect(c.migration === null || (typeof c.migration === "object" && !Array.isArray(c.migration)), `${c.name} migration`).toBe(true);
      if (c.migration && typeof c.migration === "object") {
        if (c.migration.from !== undefined) expect(typeof c.migration.from, `${c.name} migration.from`).toBe("string");
        if (c.migration.note !== undefined) expect(typeof c.migration.note, `${c.name} migration.note`).toBe("string");
      }
    }
  });
});
