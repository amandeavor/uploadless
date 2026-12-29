import { copyWithToast } from "@/lib/clipboard";
import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";

export default function CssClampGenerator() {
  const [minSize, setMinSize] = useState("16");
  const [maxSize, setMaxSize] = useState("48");
  const [minVw, setMinVw] = useState("360");
  const [maxVw, setMaxVw] = useState("1280");
  const [copied, setCopied] = useState(false);

  const clampCss = useMemo(() => {
    const a = Number(minSize);
    const b = Number(maxSize);
    const vwMin = Number(minVw);
    const vwMax = Number(maxVw);
    if (![a, b, vwMin, vwMax].every(Number.isFinite) || vwMax <= vwMin) return null;
    const slope = ((b - a) / (vwMax - vwMin)) * 100;
    const intercept = a - (slope * vwMin) / 100;
    return `clamp(${a}px, ${intercept.toFixed(2)}px + ${slope.toFixed(3)}vw, ${b}px)`;
  }, [minSize, maxSize, minVw, maxVw]);

  const copy = () => {
    if (!clampCss) return;
    void copyWithToast(`font-size: ${clampCss};`);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5 sm:grid-cols-4">
        {[
          { label: "Min size (px)", val: minSize, set: setMinSize },
          { label: "Max size (px)", val: maxSize, set: setMaxSize },
          { label: "Min viewport (px)", val: minVw, set: setMinVw },
          { label: "Max viewport (px)", val: maxVw, set: setMaxVw },
        ].map((f) => (
          <label key={f.label} className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
            {f.label}
            <input
              type="number"
              value={f.val}
              onChange={(e) => f.set(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 font-mono text-xs text-[var(--color-text-primary)] outline-none"
            />
          </label>
        ))}
      </div>

      {clampCss ? (
        <div className="space-y-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-3">
            <code className="break-all font-mono text-xs text-[var(--color-text-primary)]">
              font-size: {clampCss};
            </code>
            <button
              type="button"
              onClick={copy}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[var(--color-accent-brand)] px-3 py-1.5 text-xs font-medium text-white"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy CSS"}
            </button>
          </div>
          <div className="rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-5">
            <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
              Live fluid preview
            </p>
            <p className="font-serif font-medium leading-tight text-[var(--color-text-primary)]" style={{ fontSize: clampCss }}>
              Fluid typography that stays calm at every width.
            </p>
          </div>
        </div>
      ) : (
        <p className="text-xs text-red-400">Max viewport must be greater than min viewport.</p>
      )}
    </div>
  );
}
