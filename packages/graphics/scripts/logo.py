# Outlines "jupiter.au" from the real SGI Alt woff2 files (apps/admin/public/fonts) into logo/*.svg,
# with the banded-planet mark, three flowing lines, and the canonical favicon.svg.
# Colours are loaded from packages/tokens/jupiter.tokens.json using the same gamut-mapped
# OKLCH -> sRGB chroma-bisection maths as packages/tokens/src/contrast.ts.
# Needs: pip install fonttools brotli.   Run: python3 packages/graphics/scripts/logo.py
import json
import math
import os
import re
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
FD = os.path.join(ROOT, "apps/admin/public/fonts") + "/"
TOKENS_PATH = os.path.join(ROOT, "packages/tokens/jupiter.tokens.json")
NUM_RE = re.compile(r"-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?")


def fmt(n):
    v = round(float(n), 2)
    if v == 0:
        return "0"
    return f"{v:.2f}".rstrip("0").rstrip(".")


def clamp01(x):
    return max(0.0, min(1.0, x))


def oklch_to_linear_srgb(L, C, h):
    hr = (h * math.pi) / 180.0
    a = C * math.cos(hr)
    b = C * math.sin(hr)
    l_ = L + 0.3963377774 * a + 0.2158037573 * b
    m_ = L - 0.1055613458 * a - 0.0638541728 * b
    s_ = L - 0.0894841775 * a - 1.2914855480 * b
    l = l_ * l_ * l_
    m = m_ * m_ * m_
    s = s_ * s_ * s_
    r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    bl = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    return (r, g, bl)


def in_srgb_gamut(rgb):
    return 0.0 <= rgb[0] <= 1.0 and 0.0 <= rgb[1] <= 1.0 and 0.0 <= rgb[2] <= 1.0


def oklch_to_rgb(L, C, h):
    if L <= 0.0:
        return (0, 0, 0)
    if L >= 1.0:
        return (255, 255, 255)
    rgb = oklch_to_linear_srgb(L, C, h)
    if not in_srgb_gamut(rgb) and C > 0.0:
        lo, hi = 0.0, C
        for _ in range(40):
            mid = 0.5 * (lo + hi)
            if in_srgb_gamut(oklch_to_linear_srgb(L, mid, h)):
                lo = mid
            else:
                hi = mid
        rgb = oklch_to_linear_srgb(L, lo, h)
    to_srgb = lambda x: 12.92 * x if x <= 0.0031308 else 1.055 * (x ** (1.0 / 2.4)) - 0.055
    return tuple(int(math.floor(clamp01(to_srgb(clamp01(c))) * 255.0 + 0.5)) for c in rgb)


def token_to_hex(value):
    v = value.strip().lower()
    if v.startswith("#"):
        h = v[1:]
        if len(h) == 3:
            h = "".join(c * 2 for c in h)
        return f"#{h[:6]}"
    m_rgb = re.match(r"^rgba?\(([^)]+)\)$", v)
    if m_rgb:
        parts = [p for p in re.split(r"[\s,/]+", m_rgb.group(1).strip()) if p]
        r, g, b = (int(math.floor(max(0.0, min(255.0, float(parts[i]))) + 0.5)) for i in range(3))
        return f"#{r:02x}{g:02x}{b:02x}"
    m_oklch = re.match(r"^oklch\(([^)]+)\)$", v)
    if m_oklch:
        parts = [p for p in re.split(r"[\s/]+", m_oklch.group(1).strip()) if p]
        L = float(parts[0])
        C = float(parts[1])
        h = float(parts[2]) if len(parts) > 2 else 0.0
        r, g, b = oklch_to_rgb(L, C, h)
        return f"#{r:02x}{g:02x}{b:02x}"
    raise ValueError(f"Unsupported token colour format: {value}")


def load_theme():
    with open(TOKENS_PATH, encoding="utf-8") as fh:
        tokens = json.load(fh)
    th = {}
    for mode in ("light", "dark"):
        c = tokens["color"][mode]
        th[mode] = {
            "ink": token_to_hex(c["text"]),
            "acc": token_to_hex(c["accent"]),
            "red": token_to_hex(c["danger"]),
            "bg": token_to_hex(c["bg"]),
        }
    return th


TH = load_theme()


def text_path(font, s, size, track=0):
    t = TTFont(FD + font + ".woff2")
    gs = t.getGlyphSet()
    cm = t.getBestCmap()
    sc = size / t["head"].unitsPerEm
    x = 0
    parts = []
    for ch in s:
        g = cm[ord(ch)]
        pen = SVGPathPen(gs)
        tp = TransformPen(pen, (sc, 0, 0, -sc, x, 0))
        gs[g].draw(tp)
        d = NUM_RE.sub(lambda m: fmt(m.group(0)), pen.getCommands())
        parts.append((ch, d))
        x += t["hmtx"][g][0] * sc + track
    return parts, x - track, t["OS/2"].sxHeight * sc


def planet(cx, cy, r, sw, T):
    return (
        f'<g fill="none" stroke="{T["ink"]}" stroke-width="{fmt(sw)}" stroke-linecap="round">'
        f'<circle cx="{fmt(cx)}" cy="{fmt(cy)}" r="{fmt(r)}"/>'
        f'<path d="M{fmt(cx - r * 0.93)} {fmt(cy - r * 0.3)}Q{fmt(cx - r * 0.4)} {fmt(cy - r * 0.5)} {fmt(cx)} {fmt(cy - r * 0.3)}T{fmt(cx + r * 0.93)} {fmt(cy - r * 0.3)}"/>'
        f'<path d="M{fmt(cx - r * 0.98)} {fmt(cy + r * 0.1)}Q{fmt(cx - r * 0.5)} {fmt(cy - 0.1 * r)} {fmt(cx)} {fmt(cy + r * 0.1)}T{fmt(cx + r * 0.98)} {fmt(cy + r * 0.1)}"/>'
        f'<path d="M{fmt(cx - r * 0.85)} {fmt(cy + r * 0.5)}Q{fmt(cx - r * 0.4)} {fmt(cy + r * 0.35)} {fmt(cx)} {fmt(cy + r * 0.5)}T{fmt(cx + r * 0.85)} {fmt(cy + r * 0.5)}"/>'
        f'<path stroke="{T["red"]}" d="M{fmt(cx + r * 0.28)} {fmt(cy + r * 0.3)}a{fmt(r * 0.2)} {fmt(r * 0.14)} 0 1 1 {fmt(r * 0.01)} {fmt(r * 0.01)}"/>'
        f"</g>"
    )


def logo(font, mode, size=150, track=2):
    T = TH[mode]
    parts, w, _ = text_path(font, "jupiter.au", size, track)
    base = 100
    tx = 160
    glyphs = "".join(f'<path d="{d}" fill="{T["acc"] if ch == "." else T["ink"]}"/>' for ch, d in parts)
    total = tx + w + 20
    lines = (
        f'<g fill="none" stroke-linecap="round" stroke-width="3">'
        f'<path stroke="{T["ink"]}" d="M10 150C150 138 260 162 420 148S650 138 {fmt(total - 10)} 150"/>'
        f'<path stroke="{T["acc"]}" d="M10 164C170 156 280 172 440 162S660 154 {fmt(total - 10)} 164"/>'
        f'<path stroke="{T["ink"]}" d="M60 178C200 172 300 186 460 177S640 170 {fmt(total - 60)} 178"/>'
        f"</g>"
    )
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -30 {fmt(total + 20)} 235" role="img" aria-label="jupiter.au">'
        f"<title>jupiter.au</title><!-- wordmark outlined from {font}.woff2 by logo.py -->"
        f'{planet(62, 60, 58, 4, T)}<g transform="translate({tx},{base})">{glyphs}</g>{lines}</svg>'
    )


def favicon():
    L = TH["light"]
    D = TH["dark"]
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" role="img" aria-label="jupiter.au">'
        "<title>jupiter.au</title>"
        f'<style>g{{stroke:{L["ink"]}}}.spot{{stroke:{L["red"]}}}@media (prefers-color-scheme:dark){{g{{stroke:{D["ink"]}}}.spot{{stroke:{D["red"]}}}}}</style>'
        '<g fill="none" stroke-width="6" stroke-linecap="round">'
        '<circle cx="64" cy="64" r="54"/>'
        '<path d="M16.58 41Q42 31 64 41T111.42 41"/>'
        '<path d="M11.65 60Q37 50 64 60T116.35 60"/>'
        '<path d="M20.54 94Q42 86 64 94T107.46 94"/>'
        '<ellipse class="spot" cx="85" cy="81" rx="13" ry="9"/>'
        "</g></svg>\n"
    )


if __name__ == "__main__":
    out = os.path.join(os.path.dirname(__file__), "..", "logo")
    os.makedirs(out, exist_ok=True)
    for font, name in [("sgi-alt-700", "jupiter-logo")]:
        for m in ["light", "dark"]:
            with open(os.path.join(out, f"{name}-{m}.svg"), "w", encoding="utf-8") as fh:
                fh.write(logo(font, m))
    with open(os.path.join(out, "favicon.svg"), "w", encoding="utf-8") as fh:
        fh.write(favicon())
    print("wrote", sorted(os.listdir(out)), "light=", TH["light"], "dark=", TH["dark"])
