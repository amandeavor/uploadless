import { useState } from "react";
import { Check, Copy } from "lucide-react";

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const num = Number.parseInt(full, 16);
  if (!Number.isFinite(num)) return `rgba(0, 0, 0, ${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default function BoxShadowGenerator() {
  const [x, setX] = useState(0);
  const [y, setY] = useState(16);
  const [blur, setBlur] = useState(36);
  const [spread, setSpread] = useState(-8);
  const [opacity, setOpacity] = useState(0.35);
  const [color, setColor] = useState("#000000");
  const [inset, setInset] = useState(false);
  const [copied, setCopied] = useState(false);

  const shadowValue = `${inset ? "inset " : ""}${x}px ${y}px ${blur}px ${spread}px ${hexToRgba(color, opacity)}`;
  const fullCss = `box-shadow: ${shadowValue};`;

  function copyCss() {
    navigator.clipboard.writeText(fullCss).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex h-60 items-center justify-center rounded-2xl border border-[var(--color-border-primary)] bg-[var(--color-bg-secondary)]">
        <div
          className="flex h-28 w-44 items-center justify-center rounded-2xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] text-sm font-semibold text-[var(--color-text-primary)]"
          style={{ boxShadow: shadowValue }}
        >
          Preview
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5 sm:grid-cols-2">
        {[
          { label: "Horizontal (X)", val: x, set: setX, min: -60, max: 60, unit: "px" },
          { label: "Vertical (Y)", val: y, set: setY, min: -60, max: 60, unit: "px" },
          { label: "Blur Radius", val: blur, set: setBlur, min: 0, max: 120, unit: "px" },
          { label: "Spread Radius", val: spread, set: setSpread, min: -40, max: 40, unit: "px" },
        ].map((ctrl) => (
          <label key={ctrl.label} className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
            <div className="flex justify-between">
              <span>{ctrl.label}</span>
              <span className="font-mono text-[var(--color-text-primary)]">{ctrl.val}{ctrl.unit}</span>
            </div>
            <input
              type="range"
              min={ctrl.min}
              max={ctrl.max}
              value={ctrl.val}
              onChange={(e) => ctrl.set(Number(e.target.value))}
              className="w-full accent-[var(--color-accent-brand)]"
            />
          </label>
        ))}

        <label className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
          <div className="flex justify-between">
            <span>Opacity</span>
            <span className="font-mono text-[var(--color-text-primary)]">{Math.round(opacity * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={opacity}
            onChange={(e) => setOpacity(Number(e.target.value))}
            className="w-full accent-[var(--color-accent-brand)]"
          />
        </label>

        <div className="flex items-center justify-between gap-4">
          <label className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="h-8 w-10 cursor-pointer rounded border border-[var(--color-border-primary)] bg-transparent"
            />
            <span className="font-mono text-[var(--color-text-primary)]">{color}</span>
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--color-text-secondary)]">
            <input
              type="checkbox"
              checked={inset}
              onChange={(e) => setInset(e.target.checked)}
              className="accent-[var(--color-accent-brand)]"
            />
            Inset
          </label>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-4 py-3.5">
        <code className="overflow-x-auto whitespace-nowrap font-mono text-xs text-[var(--color-text-primary)]">
          {fullCss}
        </code>
        <button
          type="button"
          onClick={copyCss}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[var(--color-accent-brand)] px-3.5 py-2 text-xs font-semibold text-[#fcfaf6] hover:bg-[var(--color-accent-brand-hover)]"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy CSS"}
        </button>
      </div>
    </div>
  );
}
