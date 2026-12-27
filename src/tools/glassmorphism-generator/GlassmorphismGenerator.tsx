import { useState } from "react";
import { Check, Copy } from "lucide-react";

function hexToRgb(hex: string): string {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const num = Number.parseInt(full, 16);
  if (!Number.isFinite(num)) return "255, 255, 255";
  return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
}

export default function GlassmorphismGenerator() {
  const [blur, setBlur] = useState(14);
  const [opacity, setOpacity] = useState(0.16);
  const [borderOpacity, setBorderOpacity] = useState(0.24);
  const [radius, setRadius] = useState(18);
  const [tint, setTint] = useState("#f5f2eb");
  const [copied, setCopied] = useState(false);

  const rgb = hexToRgb(tint);
  const css = [
    `background: rgba(${rgb}, ${opacity});`,
    `backdrop-filter: blur(${blur}px);`,
    `-webkit-backdrop-filter: blur(${blur}px);`,
    `border-radius: ${radius}px;`,
    `border: 1px solid rgba(${rgb}, ${borderOpacity});`,
  ].join("\n");

  function copyCss() {
    navigator.clipboard.writeText(css).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  return (
    <div className="space-y-6">
      <div
        className="flex h-64 items-center justify-center rounded-2xl border border-[var(--color-border-primary)] p-8"
        style={{
          background:
            "radial-gradient(circle at 22% 25%, #d46a4a 0%, transparent 45%), radial-gradient(circle at 78% 75%, #6fb092 0%, transparent 48%), #181715",
        }}
      >
        <div
          className="flex h-36 w-full max-w-xs flex-col justify-between p-5 text-[#f4f1ea]"
          style={{
            background: `rgba(${rgb}, ${opacity})`,
            backdropFilter: `blur(${blur}px)`,
            WebkitBackdropFilter: `blur(${blur}px)`,
            borderRadius: `${radius}px`,
            border: `1px solid rgba(${rgb}, ${borderOpacity})`,
          }}
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] opacity-80">
            Glass Surface
          </span>
          <span className="home-section-serif text-xl font-medium">
            Frosted preview card
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5 sm:grid-cols-2">
        {[
          { label: "Backdrop Blur", val: blur, set: setBlur, min: 0, max: 32, step: 1, fmt: `${blur}px` },
          { label: "Surface Opacity", val: opacity, set: setOpacity, min: 0, max: 0.7, step: 0.01, fmt: `${Math.round(opacity * 100)}%` },
          { label: "Border Opacity", val: borderOpacity, set: setBorderOpacity, min: 0, max: 0.8, step: 0.01, fmt: `${Math.round(borderOpacity * 100)}%` },
          { label: "Corner Radius", val: radius, set: setRadius, min: 0, max: 36, step: 1, fmt: `${radius}px` },
        ].map((ctrl) => (
          <label key={ctrl.label} className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
            <div className="flex justify-between">
              <span>{ctrl.label}</span>
              <span className="font-mono text-[var(--color-text-primary)]">{ctrl.fmt}</span>
            </div>
            <input
              type="range"
              min={ctrl.min}
              max={ctrl.max}
              step={ctrl.step}
              value={ctrl.val}
              onChange={(e) => ctrl.set(Number(e.target.value))}
              className="w-full accent-[var(--color-accent-brand)]"
            />
          </label>
        ))}

        <label className="flex items-center gap-3 text-xs text-[var(--color-text-secondary)]">
          <input
            type="color"
            value={tint}
            onChange={(e) => setTint(e.target.value)}
            className="h-8 w-10 cursor-pointer rounded border border-[var(--color-border-primary)] bg-transparent"
          />
          <span>Tint color: <code className="font-mono text-[var(--color-text-primary)]">{tint}</code></span>
        </label>
      </div>

      <div className="relative rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4">
        <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-[var(--color-text-primary)]">
          {css}
        </pre>
        <button
          type="button"
          onClick={copyCss}
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-accent-brand)] px-3.5 py-2 text-xs font-semibold text-[#fcfaf6] hover:bg-[var(--color-accent-brand-hover)]"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy CSS"}
        </button>
      </div>
    </div>
  );
}
