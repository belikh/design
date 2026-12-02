import tokens from "@belikh/jupiter-tokens/tokens.json";
import "./styles/prefs.css";

export type BrandOption = { slug: string; label: string; palette: string[] };

const BRAND_ENTRIES = Object.entries((tokens as { brand: Record<string, { label: string; palette: string[] }> }).brand);

export const BRANDS: BrandOption[] = BRAND_ENTRIES.map(([slug, b]) => ({ slug, label: b.label, palette: b.palette }));

/** Pick a colour theme (data-brand). "default" keeps the base accent. */
export function BrandPicker({ value, onChange, brands = BRANDS }: { value: string; onChange: (brand: string) => void; brands?: BrandOption[] }) {
  return (
    <div className="adm-brandpick" role="radiogroup" aria-label="Colour theme">
      <button type="button" className="adm-brandpick__btn" aria-pressed={value === "default"} onClick={() => onChange("default")}>
        <span className="adm-brandpick__swatches" aria-hidden="true">
          <span className="adm-brandpick__swatch adm-brandpick__swatch--default" />
        </span>
        <span className="adm-brandpick__label">Default</span>
      </button>
      {brands.map((b) => (
        <button key={b.slug} type="button" className="adm-brandpick__btn" aria-pressed={value === b.slug} onClick={() => onChange(b.slug)}>
          <span className="adm-brandpick__swatches" data-brand={b.slug} aria-hidden="true">
            {b.palette.map((_, i) => <span key={i} className="adm-brandpick__swatch" style={{ background: `var(--jp-brand-${i + 1})` }} />)}
          </span>
          <span className="adm-brandpick__label">{b.label}</span>
        </button>
      ))}
    </div>
  );
}
