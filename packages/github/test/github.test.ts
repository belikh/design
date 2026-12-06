import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { generateGithubTheme } from "../../tokens/src/github.ts";
import { OUTPUTS } from "../../tokens/src/generate.ts";
import { DEFAULT_TOKENS } from "../../tokens/src/tokens.ts";
import { SCHEMES, STATUSES, renderBadge, renderBanner, renderDivider, renderShare, renderSocial, renderTile, paletteMarkdown, wrap } from "../src/render.mjs";
import { build, builtinAssets } from "../src/make.mjs";
import type { GithubTheme } from "../src/render.mjs";

const theme = JSON.parse(generateGithubTheme(DEFAULT_TOKENS)) as GithubTheme;
const all = () => SCHEMES.flatMap((s) => [renderBanner(theme, s, { logo: true }), renderBanner(theme, s), renderDivider(theme, s), renderTile(theme, s), renderSocial(theme, s, { logo: true }), renderShare(theme, s, { title: "A page", subtitle: "What it says", eyebrow: "Note", footer: "example.com" }), ...STATUSES.map((st) => renderBadge(theme, s, { status: st }))]);

function assertValidSvg(svg: string) {
  assert.match(svg, /^<svg [^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.doesNotMatch(svg, /NaN|undefined|Infinity|\[object/);
  const stack: string[] = [];
  for (const m of svg.replace(/<!--[\s\S]*?-->/g, "").matchAll(/<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g)) {
    if (m[4]) continue;
    if (m[1]) assert.equal(stack.pop(), m[2]); else stack.push(m[2]);
  }
  assert.equal(stack.length, 0);
}

test("the github output is registered and is the theme slice", () => {
  const o = OUTPUTS.find((x) => x.id === "github");
  assert.ok(o); assert.equal(o.build(DEFAULT_TOKENS), generateGithubTheme(DEFAULT_TOKENS));
  assert.equal(theme.color.dark.accent, DEFAULT_TOKENS.color.dark.accent);
});

test("committed theme.json and assets are in sync with the tokens", () => {
  assert.equal(readFileSync(new URL("../src/theme.json", import.meta.url), "utf8"), generateGithubTheme(DEFAULT_TOKENS), "run npm run build");
  for (const f of builtinAssets(theme)) assert.equal(readFileSync(new URL(`../assets/${f.name}`, import.meta.url), "utf8"), f.svg, `${f.name} is stale: npm run build -w @belikh/jupiter-github`);
});

test("every SVG is well formed, self-contained and small enough", () => {
  for (const svg of all()) {
    assertValidSvg(svg);
    assert.doesNotMatch(svg, /<script|<foreignObject|<image|\shref=|url\(\s*["']?https?:|@import/i);
    assert.ok(svg.length < 60_000, `${svg.length} bytes`);
    assert.match(svg, /<title/);
  }
  for (const svg of [renderBanner(theme, "dark"), renderSocial(theme, "dark")]) assert.match(svg, /prefers-reduced-motion:reduce/);
});

test("colours come from the tokens, per scheme", () => {
  for (const s of SCHEMES) {
    const c = theme.color[s];
    const banner = renderBanner(theme, s); const tile = renderTile(theme, s, { status: "danger" }); const badge = renderBadge(theme, s, { status: "warn" });
    for (const hex of [c.bg, c.border, c.text, c.accent]) assert.ok(banner.includes(hex), `banner ${s} lacks ${hex}`);
    assert.ok(tile.includes(c.danger)); assert.ok(badge.includes(c.warnBg) && badge.includes(c.warn));
  }
});

test("one token change reaches every asset", () => {
  const t = structuredClone(DEFAULT_TOKENS);
  t.color.light.text = "#102030"; t.color.light.accent = "#123456"; t.color.light.danger = "#aa2233"; t.radius.md = 11;
  const th = JSON.parse(generateGithubTheme(t)) as GithubTheme;
  assert.ok(renderBanner(th, "light").includes("#123456")); assert.ok(renderBanner(th, "light").includes('rx="11"'));
  assert.ok(!renderBanner(theme, "light").includes("#123456"));
  assert.ok(renderBadge(th, "light", { status: "accent" }).includes("#123456"));
  for (const svg of [renderBanner(th, "light", { logo: true }), renderSocial(th, "light", { logo: true }), renderShare(th, "light", { title: "Logo test" })]) {
    assertValidSvg(svg);
    assert.ok(svg.includes('fill="#102030"') && svg.includes('fill="#123456"') && svg.includes('stroke="#aa2233"'), "custom theme colours should reach the embedded logo");
    assert.ok(!svg.includes("#16171d") && !svg.includes("#4b3fbf") && !svg.includes("#b42323"), "default logo hexes should not remain on a custom theme");
  }
  const tile = renderTile(th, "light", { status: "ok" });
  assertValidSvg(tile);
  assert.match(tile, /<clipPath id="c"><rect width="280" height="104" rx="11"\/><\/clipPath>/);
  assert.match(tile, /<rect x="0" y="0" width="4" height="104" fill="[^"]+" clip-path="url\(#c\)"\/>/);
});

test("text is XML-escaped and badges size to their text", () => {
  const svg = renderBanner(theme, "light", { title: `A & B <script>"x"`, subtitle: "1 < 2" });
  assertValidSvg(svg); assert.doesNotMatch(svg, /<script>/); assert.match(svg, /A &amp; B &lt;script&gt;&quot;x&quot;/);
  const w = (v: string) => Number(/width="(\d+)"/.exec(renderBadge(theme, "light", { label: "a", value: v }))![1]);
  assert.ok(w("passing") > w("ok"));
  assert.throws(() => renderBadge(theme, "light", { status: "nope" as never }));
  assert.throws(() => renderBanner(theme, "sepia" as never));
});

test("CLI: placeholders replaced, badge/tile flags, palette", () => {
  const files = build(theme, { badge: ["build|passing|ok"], tile: [], title: "Hello", only: "banner,badge", scheme: "dark" });
  assert.deepEqual(files.map((f) => f.name), ["banner-dark.svg", "badge-build-dark.svg"]);
  assert.ok(files[0].svg.includes(">Hello<"));
  const r = spawnSync("node", [new URL("../src/make.mjs", import.meta.url).pathname, "--palette"], { encoding: "utf8" });
  assert.equal(r.status, 0); assert.ok(r.stdout.includes(`\`${theme.color.light.accent}\``)); assert.equal(r.stdout, paletteMarkdown(theme));
  assert.equal(spawnSync("node", [new URL("../src/make.mjs", import.meta.url).pathname, "--badge", "x|y|bogus", "--out", "/nonexistent-dir-jp"], { encoding: "utf8" }).status, 1);
});

test("share card: wraps the title, takes one graphic, and stays a still image", () => {
  assert.deepEqual(wrap("one two three four", 9, 3), ["one two", "three", "four"]);
  assert.deepEqual(wrap("one two three four five six", 9, 2), ["one two", "three…"]);
  assert.deepEqual(wrap("abcdefghijkl", 5, 3), ["abcde", "fghij", "kl"]);
  const long = "A title long enough that it cannot sit on one line of the card at any size the card allows";
  const svg = renderShare(theme, "light", { title: long, subtitle: "1 < 2", eyebrow: "note", footer: "example.com" });
  assertValidSvg(svg); assert.match(svg, /width="1200" height="630"/); assert.match(svg, />NOTE</); assert.match(svg, /1 &lt; 2/);
  assert.equal((svg.match(/class="t h"/g) ?? []).length, 3);
  assert.doesNotMatch(svg, /animation|@keyframes/);
  const spot = readFileSync(new URL("../graphics/spot/box-light.svg", import.meta.url), "utf8");
  const withArt = renderShare(theme, "light", { title: "Box", art: spot });
  assertValidSvg(withArt); assert.match(withArt, /viewBox="0 0 240 240" color=/);
  assert.throws(() => renderShare(theme, "light", { title: "x", art: "<svg viewBox=\"0 0 1 1\"><script>1</script></svg>" }));
  assert.throws(() => renderShare(theme, "light", { title: "x", art: "not svg" }));
  const files = build(theme, { cards: [{ name: "Notes/one", title: "One" }], scheme: "light" });
  assert.deepEqual(files.map((f) => f.name), ["notes-one-light.svg"]);
  assert.throws(() => build(theme, { cards: [{ title: "no name" }] as never }));
});

test("templates reference only assets the kit can produce", () => {
  for (const f of ["README.rst", "profile-README.rst", "org-profile-README.rst"]) {
    const md = readFileSync(new URL(`../templates/${f}`, import.meta.url), "utf8");
    assert.match(md, /<picture>[\s\S]*prefers-color-scheme: dark/); assert.match(md, /\.\. raw:: html/);
    for (const m of md.matchAll(/(?:banner|divider|tile|badge)-[a-z]+-(?:light|dark)\.svg|(?:banner|divider)-(?:light|dark)\.svg/g)) {
      if (/badge-(build|version)-/.test(m[0])) continue; // generated on demand with --badge
      assert.ok(existsSync(new URL(`../assets/${m[0]}`, import.meta.url)), `${f} uses missing ${m[0]}`);
    }
  }
});

test("README graphics are baked from the graphics package for both schemes", () => {
  const r = spawnSync("node", [new URL("../scripts/readme-graphics.mjs", import.meta.url).pathname, "--check"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /in sync/);
  const svg = readFileSync(new URL("../graphics/icon/bolt-dark.svg", import.meta.url), "utf8");
  assert.ok(!svg.includes("currentColor")); assert.ok(svg.includes(theme.color.dark.text));
});
