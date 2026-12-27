import { useMemo, useState } from "react";
import { Check, Copy, Plus, Trash2 } from "lucide-react";

interface Stop {
  id: number;
  color: string;
  position: number;
}

export default function CssGradientGenerator() {
  const [type, setType] = useState<"linear" | "radial">("linear");
  const [angle, setAngle] = useState(135);
  const [stops, setStops] = useState<Stop[]>([
    { id: 1, color: "#d46a4a", position: 0 },
    { id: 2, color: "#2a2824", position: 100 },
  ]);
  const [copied, setCopied] = useState(false);

  const cssValue = useMemo(() => {
    const sorted = [...stops].sort((a, b) => a.position - b.position);
    const list = sorted.map((s) => `${s.color} ${s.position}%`).join(", ");
    return type === "linear"
      ? `linear-gradient(${angle}deg, ${list})`
      : `radial-gradient(circle, ${list})`;
  }, [type, angle, stops]);

  const fullCss = `background: ${cssValue};`;

  function updateStop(id: number, patch: Partial<Stop>) {
    setStops((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }

  function addStop() {
    if (stops.length >= 6) return;
    setStops((prev) => [
      ...prev,
      { id: Date.now(), color: "#6fb092", position: 50 },
    ]);
  }

  function removeStop(id: number) {
    if (stops.length <= 2) return;
    setStops((prev) => prev.filter((s) => s.id !== id));
  }

  function copyCss() {
    navigator.clipboard.writeText(fullCss).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  return (
    <div className="space-y-6">
      <div
        className="h-56 w-full rounded-2xl border border-[var(--color-border-primary)] transition-all"
        style={{ background: cssValue }}
        aria-label="Gradient live preview"
      />

      <div className="rounded-2xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5 space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-1">
            {(["linear", "radial"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  type === t
                    ? "bg-[var(--color-bg-card)] text-[var(--color-text-primary)]"
                    : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {type === "linear" ? (
            <label className="flex flex-1 min-w-[200px] items-center gap-3 text-xs text-[var(--color-text-secondary)]">
              <span className="shrink-0">Angle: {angle}°</span>
              <input
                type="range"
                min={0}
                max={360}
                value={angle}
                onChange={(e) => setAngle(Number(e.target.value))}
                className="w-full accent-[var(--color-accent-brand)]"
              />
            </label>
          ) : null}

          <button
            type="button"
            onClick={addStop}
            disabled={stops.length >= 6}
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" /> Add stop
          </button>
        </div>

        <div className="space-y-2.5">
          {stops.map((stop) => (
            <div
              key={stop.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3.5 py-2.5"
            >
              <input
                type="color"
                value={stop.color}
                onChange={(e) => updateStop(stop.id, { color: e.target.value })}
                aria-label="Stop color"
                className="h-8 w-10 cursor-pointer rounded border border-[var(--color-border-primary)] bg-transparent"
              />
              <input
                type="text"
                value={stop.color}
                onChange={(e) => updateStop(stop.id, { color: e.target.value })}
                className="w-24 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-2.5 py-1.5 font-mono text-xs text-[var(--color-text-primary)] outline-none"
              />
              <input
                type="range"
                min={0}
                max={100}
                value={stop.position}
                onChange={(e) => updateStop(stop.id, { position: Number(e.target.value) })}
                className="min-w-[120px] flex-1 accent-[var(--color-accent-brand)]"
              />
              <span className="w-10 text-right font-mono text-xs text-[var(--color-text-muted)]">
                {stop.position}%
              </span>
              <button
                type="button"
                onClick={() => removeStop(stop.id)}
                disabled={stops.length <= 2}
                aria-label="Remove stop"
                className="rounded-md p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] disabled:opacity-30"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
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
