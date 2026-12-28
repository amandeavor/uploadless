import { useMemo, useState } from "react";

export default function GstCalculator() {
  const [amount, setAmount] = useState("1000");
  const [rate, setRate] = useState("18");
  const [mode, setMode] = useState<"exclusive" | "inclusive">("exclusive");

  const stats = useMemo(() => {
    const a = Number.parseFloat(amount);
    const r = Number.parseFloat(rate);
    if (!Number.isFinite(a) || !Number.isFinite(r) || a < 0 || r < 0) return null;
    if (mode === "exclusive") {
      const gst = a * (r / 100);
      return { base: a, gst, total: a + gst, half: gst / 2 };
    }
    const base = a / (1 + r / 100);
    const gst = a - base;
    return { base, gst, total: a, half: gst / 2 };
  }, [amount, rate, mode]);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5 space-y-4">
        <div className="inline-flex rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-1">
          {[
            { id: "exclusive" as const, label: "Add GST (Exclusive)" },
            { id: "inclusive" as const, label: "Remove GST (Inclusive)" },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                mode === m.id
                  ? "bg-[var(--color-bg-card)] text-[var(--color-text-primary)]"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="space-y-2 text-xs text-[var(--color-text-secondary)]">
            <span>{mode === "exclusive" ? "Net Amount" : "Total Amount (incl. GST)"}</span>
            <input
              type="number"
              min="0"
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none"
            />
          </label>
          <label className="space-y-2 text-xs text-[var(--color-text-secondary)]">
            <span>GST Rate (%)</span>
            <div className="flex flex-wrap gap-2">
              <input
                type="number"
                min="0"
                step="any"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                className="min-w-[84px] flex-1 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none"
              />
              {["5", "12", "18", "28"].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setRate(preset)}
                  className={`rounded-lg border px-2.5 text-xs font-mono ${
                    rate === preset
                      ? "border-[var(--color-accent-soft-border)] bg-[var(--color-accent-soft)] text-[var(--color-accent-brand)]"
                      : "border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] text-[var(--color-text-muted)]"
                  }`}
                >
                  {preset}%
                </button>
              ))}
            </div>
          </label>
        </div>
      </div>

      {stats ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">Base Amount</p>
            <p className="mt-1 font-mono text-xl font-bold text-[var(--color-text-primary)]">{stats.base.toFixed(2)}</p>
          </div>
          <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">Total GST</p>
            <p className="mt-1 font-mono text-xl font-bold text-[var(--color-accent-brand)]">{stats.gst.toFixed(2)}</p>
          </div>
          <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">CGST / SGST</p>
            <p className="mt-1 font-mono text-xl font-bold text-[var(--color-text-secondary)]">{stats.half.toFixed(2)}</p>
          </div>
          <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">Grand Total</p>
            <p className="mt-1 font-mono text-xl font-bold text-[var(--color-sage)]">{stats.total.toFixed(2)}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
