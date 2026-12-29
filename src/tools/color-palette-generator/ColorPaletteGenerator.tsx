import { copyWithToast } from "@/lib/clipboard";
import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";

type Harmony = "analogous" | "complementary" | "triadic" | "split" | "monochromatic";

function hexToHsl(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
    }
    h *= 60;
  }
  return [h, s * 100, l * 100];
}

function hslToHex(h: number, s: number, l: number): string {
  const hh = ((h % 360) + 360) % 360;
  const ss = Math.max(0, Math.min(100, s)) / 100;
  const ll = Math.max(0, Math.min(100, l)) / 100;
  const a = ss * Math.min(ll, 1 - ll);
  const f = (n: number) => {
    const k = (n + hh / 30) % 12;
    const color = ll - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

export default function ColorPaletteGenerator() {
  const [baseHex, setBaseHex] = useState("#b64e32");
  const [harmony, setHarmony] = useState<Harmony>("analogous");
  const [copied, setCopied] = useState<string | null>(null);

  const swatches = useMemo(() => {
    const valid = /^#[0-9a-fA-F]{6}$/.test(baseHex) ? baseHex : "#b64e32";
    const [h, s, l] = hexToHsl(valid);
    switch (harmony) {
      case "complementary":
        return [
          { label: "Dark", hex: hslToHex(h, s, Math.max(12, l - 22)) },
          { label: "Base", hex: valid },
          { label: "Tint", hex: hslToHex(h, Math.max(15, s - 15), Math.min(90, l + 24)) },
          { label: "Complement", hex: hslToHex(h + 180, s, l) },
          { label: "Comp Soft", hex: hslToHex(h + 180, Math.max(15, s - 15), Math.min(88, l + 22)) },
        ];
      case "triadic":
        return [
          { label: "Base", hex: valid },
          { label: "Base Soft", hex: hslToHex(h, Math.max(15, s - 12), Math.min(88, l + 22)) },
          { label: "Triad A", hex: hslToHex(h + 120, s, l) },
          { label: "Triad B", hex: hslToHex(h + 240, s, l) },
          { label: "Anchor", hex: hslToHex(h, Math.max(10, s - 28), 16) },
        ];
      case "split":
        return [
          { label: "Base", hex: valid },
          { label: "Split -30°", hex: hslToHex(h + 150, s, l) },
          { label: "Split +30°", hex: hslToHex(h + 210, s, l) },
          { label: "Warm Paper", hex: hslToHex(h, Math.min(20, s), 94) },
          { label: "Ink", hex: hslToHex(h, Math.min(18, s), 12) },
        ];
      case "monochromatic":
        return [18, 34, 50, 68, 86].map((lum, i) => ({
          label: `Tone ${i + 1}`,
          hex: hslToHex(h, s, lum),
        }));
      default:
        return [-40, -20, 0, 20, 40].map((offset, i) => ({
          label: offset === 0 ? "Base" : `Step ${i + 1}`,
          hex: hslToHex(h + offset, s, l),
        }));
    }
  }, [baseHex, harmony]);

  const cssExport = useMemo(
    () => `:root {\n${swatches.map((s, i) => `  --palette-${i + 1}: ${s.hex}; /* ${s.label} */`).join("\n")}\n}`,
    [swatches],
  );

  const copyText = (text: string, id: string) => {
    void copyWithToast(text);
    setCopied(id);
    window.setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-3 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-3 py-2 text-xs text-[var(--color-text-secondary)]">
          Base Color
          <input
            type="color"
            value={/^#[0-9a-fA-F]{6}$/.test(baseHex) ? baseHex : "#b64e32"}
            onChange={(e) => setBaseHex(e.target.value)}
            className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent"
          />
          <input
            type="text"
            value={baseHex}
            onChange={(e) => setBaseHex(e.target.value)}
            className="w-20 bg-transparent font-mono text-xs text-[var(--color-text-primary)] outline-none"
          />
        </label>

        <div className="flex flex-wrap gap-1.5">
          {(["analogous", "complementary", "triadic", "split", "monochromatic"] as Harmony[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setHarmony(mode)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                harmony === mode
                  ? "bg-[var(--color-accent-brand)] text-white"
                  : "border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {swatches.map((swatch) => (
          <button
            key={`${swatch.label}-${swatch.hex}`}
            type="button"
            onClick={() => copyText(swatch.hex, swatch.hex)}
            className="group overflow-hidden rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] text-left transition-transform hover:-translate-y-0.5"
          >
            <div className="h-28 w-full" style={{ backgroundColor: swatch.hex }} />
            <div className="flex items-center justify-between px-3 py-2.5">
              <div>
                <p className="text-[11px] font-medium text-[var(--color-text-secondary)]">{swatch.label}</p>
                <p className="font-mono text-xs font-semibold text-[var(--color-text-primary)]">{swatch.hex.toUpperCase()}</p>
              </div>
              {copied === swatch.hex ? (
                <Check className="h-3.5 w-3.5 text-[var(--color-sage)]" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-[var(--color-text-muted)] opacity-0 transition-opacity group-hover:opacity-100" />
              )}
            </div>
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4">
        <div className="mb-2 flex items-center justify-between">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-brand)]">
            CSS Variables
          </p>
          <button
            type="button"
            onClick={() => copyText(cssExport, "css")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-primary)] px-2.5 py-1 text-xs text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
          >
            {copied === "css" ? <Check className="h-3.5 w-3.5 text-[var(--color-sage)]" /> : <Copy className="h-3.5 w-3.5" />}
            {copied === "css" ? "Copied" : "Copy CSS"}
          </button>
        </div>
        <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-[var(--color-text-primary)]">
          {cssExport}
        </pre>
      </div>
    </div>
  );
}
