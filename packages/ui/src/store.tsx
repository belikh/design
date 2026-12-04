import { tr, LANGS, type Lang } from "./i18n.ts";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

export type Theme = "auto" | "light" | "dark";
export type Density = "comfortable" | "compact";
export type Brand = string;
type Toast = { id: number; kind: "ok" | "warn" | "danger" | "info"; title: string; body?: string; undo?: () => void; /** How many identical toasts were folded into this one. */ count?: number };
type Ctx = {
  theme: Theme; setTheme: (t: Theme) => void;
  /** The theme actually shown: `theme`, or the OS preference when `theme` is "auto". */
  resolvedTheme: "light" | "dark";
  density: Density; setDensity: (d: Density) => void;
  contrast: "normal" | "high"; setContrast: (c: "normal" | "high") => void;
  /** Named colour theme (accent/onAccent). "default" uses the base tokens. */
  brand: Brand; setBrand: (b: Brand) => void;
  /** Opt-in brand-palette stroke gradient on single-stroke line art (data-line-gradient="on"). */
  lineGradient: boolean; setLineGradient: (on: boolean) => void;
  /** How inline edits commit: when focus leaves ("blur") or only with Save / Enter ("explicit"). Every Editable defaults to this. */
  editCommit: "blur" | "explicit"; setEditCommit: (m: "blur" | "explicit") => void;
  lang: Lang; setLang: (l: Lang) => void; t: (s: string) => string;
  toast: (t: Omit<Toast, "id">) => void;
};
const C = createContext<Ctx | null>(null);
/** Like usePrefs but returns null outside a provider (lets shared components degrade to defaults). */
export const usePrefsOptional = () => useContext(C);
export const usePrefs = () => { const c = useContext(C); if (!c) throw new Error("PrefsProvider missing"); return c; };

const osQuery = () => window.matchMedia("(prefers-color-scheme: dark)");
const subscribeOs = (cb: () => void) => { const m = osQuery(); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); };
const osDark = () => osQuery().matches;
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } };
const pick = <T extends string>(v: string | null, valid: readonly T[], fallback: T): T => (v && (valid as readonly string[]).includes(v) ? (v as T) : fallback);
const THEMES = ["auto", "light", "dark"] as const;
const DENSITIES = ["comfortable", "compact"] as const;
const COMMITS = ["blur", "explicit"] as const;
const CONTRASTS = ["normal", "high"] as const;
const LANG_CODES = LANGS.map((l) => l.code);

export function PrefsProvider({ children }: { children: ReactNode }) {
  const params = new URLSearchParams(location.search);
  const [theme, setThemeS] = useState<Theme>(() => pick(params.get("theme") ?? read("jp-theme"), THEMES, "auto"));
  const [density, setDensityS] = useState<Density>(() => pick(read("jp-density"), DENSITIES, "comfortable"));
  const [editCommit, setEditCommitS] = useState<"blur" | "explicit">(() => pick(read("jp-edit-commit"), COMMITS, "blur"));
  const [contrast, setContrastS] = useState<"normal" | "high">(() => pick(read("jp-contrast"), CONTRASTS, "normal"));
  const [brand, setBrandS] = useState<Brand>(() => params.get("brand") ?? read("jp-brand") ?? "default");
  const [lineGradient, setLineGradientS] = useState<boolean>(() => {
    const v = params.get("lineGradient") ?? read("jp-line-gradient");
    return v === "on" || v === "true";
  });
  const [lang, setLangS] = useState<Lang>(() => pick(params.get("lang") ?? read("jp-lang"), LANG_CODES, "en"));
  const osIsDark = useSyncExternalStore(subscribeOs, osDark, () => false);
  const resolvedTheme: "light" | "dark" = theme === "auto" ? (osIsDark ? "dark" : "light") : theme;
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const el = document.documentElement;
    if (theme === "auto") el.removeAttribute("data-theme"); else el.setAttribute("data-theme", theme);
    if (density === "compact") el.setAttribute("data-density", "compact"); else el.removeAttribute("data-density");
    if (contrast === "high") el.setAttribute("data-contrast", "high"); else el.removeAttribute("data-contrast");
    if (brand && brand !== "default") el.setAttribute("data-brand", brand); else el.removeAttribute("data-brand");
    if (lineGradient) el.setAttribute("data-line-gradient", "on"); else el.removeAttribute("data-line-gradient");
    const L = LANGS.find((x) => x.code === lang) ?? LANGS[0]; el.setAttribute("lang", L.code); el.setAttribute("dir", L.dir);
  }, [theme, density, contrast, brand, lineGradient, lang]);

  const setTheme = useCallback((t: Theme) => { setThemeS(t); write("jp-theme", t); }, []);
  const setDensity = useCallback((d: Density) => { setDensityS(d); write("jp-density", d); }, []);
  const setEditCommit = useCallback((m: "blur" | "explicit") => { setEditCommitS(m); write("jp-edit-commit", m); }, []);
  const setContrast = useCallback((c: "normal" | "high") => { setContrastS(c); write("jp-contrast", c); }, []);
  const setBrand = useCallback((b: Brand) => { setBrandS(b); write("jp-brand", b); }, []);
  const setLineGradient = useCallback((on: boolean) => { setLineGradientS(on); write("jp-line-gradient", on ? "on" : "off"); }, []);
  const setLang = useCallback((l: Lang) => { setLangS(l); write("jp-lang", l); }, []);
  const t = useCallback((x: string) => tr(lang, x), [lang]);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());
  useEffect(() => () => { timers.current.forEach(clearTimeout); timers.current.clear(); }, []);
  const dismiss = useCallback((id: number) => { clearTimeout(timers.current.get(id)); timers.current.delete(id); setToasts((x) => x.filter((y) => y.id !== id)); }, []);
  /** Identical toasts fold into one with a count; errors stay until dismissed; at most 5 are shown (oldest non-error goes first). */
  const toast = useCallback((t: Omit<Toast, "id">) => {
    const arm = (id: number) => { clearTimeout(timers.current.get(id)); if (t.kind !== "danger") timers.current.set(id, setTimeout(() => dismiss(id), t.undo ? 7000 : 4000)); };
    setToasts((x) => {
      const same = !t.undo ? x.find((y) => !y.undo && y.kind === t.kind && y.title === t.title && y.body === t.body) : undefined;
      if (same) { arm(same.id); return x.map((y) => (y.id === same.id ? { ...y, count: (y.count ?? 1) + 1 } : y)); }
      const id = Date.now() + Math.random(); arm(id); let next = [...x, { ...t, id }];
      while (next.length > 5) { const i = next.findIndex((y) => y.kind !== "danger"); const drop = next[i < 0 ? 0 : i]; clearTimeout(timers.current.get(drop.id)); next = next.filter((y) => y !== drop); }
      return next;
    });
  }, [dismiss]);
  const value = useMemo(() => ({ theme, setTheme, resolvedTheme, density, setDensity, editCommit, setEditCommit, contrast, setContrast, brand, setBrand, lineGradient, setLineGradient, lang, setLang, t, toast }), [theme, resolvedTheme, density, setTheme, setDensity, editCommit, setEditCommit, contrast, setContrast, brand, setBrand, lineGradient, setLineGradient, lang, setLang, t, toast]);

  return (
    <C.Provider value={value}>
      <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden", pointerEvents: "none" }}>
        <defs>
          <linearGradient id="jp-line-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--jp-brand-1, var(--jp-accent))" />
            <stop offset="35%" stopColor="var(--jp-brand-2, var(--jp-accent-2, var(--jp-accent)))" />
            <stop offset="70%" stopColor="var(--jp-brand-3, var(--jp-accent-3, var(--jp-accent)))" />
            <stop offset="100%" stopColor="var(--jp-brand-4, var(--jp-accent-4, var(--jp-accent-2, var(--jp-accent))))" />
          </linearGradient>
        </defs>
      </svg>
      {children}
      <div className="adm-toasts" role="region" aria-label="Notifications" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`adm-toast adm-toast--${t.kind}`} role="status">
            <div><strong>{t.title}</strong>{(t.count ?? 1) > 1 && <span className="adm-toast__count" aria-label={`${t.count} times`}> ×{t.count}</span>}{t.body && <p className="jp-muted">{t.body}</p>}</div>
            {t.undo && <button className="jp-btn jp-btn--ghost jp-btn--sm" onClick={() => { t.undo!(); dismiss(t.id); }}>Undo</button>}
            <button className="adm-x" aria-label="Dismiss" onClick={() => dismiss(t.id)}>×</button>
          </div>
        ))}
      </div>
    </C.Provider>
  );
}
