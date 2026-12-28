import { useMemo, useState } from "react";

export default function RoiCalculator() {
  const [initial, setInitial] = useState("10000");
  const [finalVal, setFinalVal] = useState("17500");
  const [years, setYears] = useState("3");

  const stats = useMemo(() => {
    const start = Number.parseFloat(initial);
    const end = Number.parseFloat(finalVal);
    const y = Number.parseFloat(years);
    if (!Number.isFinite(start) || !Number.isFinite(end) || !Number.isFinite(y) || start <= 0 || y <= 0) {
      return null;
    }
    const net = end - start;
    const roi = (net / start) * 100;
    const cagr = end >= 0 ? (Math.pow(end / start, 1 / y) - 1) * 100 : null;
    return { net, roi, cagr };
  }, [initial, finalVal, years]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5 sm:grid-cols-3">
        <label className="space-y-2 text-xs text-[var(--color-text-secondary)]">
          <span>Initial Investment</span>
          <input
            type="number"
            min="0"
            step="any"
            value={initial}
            onChange={(e) => setInitial(e.target.value)}
            className="w-full rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none"
          />
        </label>
        <label className="space-y-2 text-xs text-[var(--color-text-secondary)]">
          <span>Final Value</span>
          <input
            type="number"
            step="any"
            value={finalVal}
            onChange={(e) => setFinalVal(e.target.value)}
            className="w-full rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none"
          />
        </label>
        <label className="space-y-2 text-xs text-[var(--color-text-secondary)]">
          <span>Time Period (Years)</span>
          <input
            type="number"
            min="0.1"
            step="any"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            className="w-full rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none"
          />
        </label>
      </div>

      {stats ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">Net Gain / Loss</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--color-text-primary)]">
              {stats.net >= 0 ? "+" : ""}{stats.net.toFixed(2)}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">Total ROI</p>
            <p className={`mt-1 font-mono text-2xl font-bold ${stats.roi >= 0 ? "text-[var(--color-sage)]" : "text-red-400"}`}>
              {stats.roi >= 0 ? "+" : ""}{stats.roi.toFixed(2)}%
            </p>
          </div>
          <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">Annualized CAGR</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--color-accent-brand)]">
              {stats.cagr === null ? "—" : `${stats.cagr.toFixed(2)}%`}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
