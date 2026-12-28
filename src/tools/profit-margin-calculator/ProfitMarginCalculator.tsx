import { useMemo, useState } from "react";

export default function ProfitMarginCalculator() {
  const [cost, setCost] = useState("60");
  const [revenue, setRevenue] = useState("100");

  const stats = useMemo(() => {
    const c = Number.parseFloat(cost);
    const r = Number.parseFloat(revenue);
    if (!Number.isFinite(c) || !Number.isFinite(r) || c < 0 || r <= 0) return null;
    const profit = r - c;
    const margin = (profit / r) * 100;
    const markup = c > 0 ? (profit / c) * 100 : null;
    return { profit, margin, markup };
  }, [cost, revenue]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5 sm:grid-cols-2">
        <label className="space-y-2 text-xs text-[var(--color-text-secondary)]">
          <span>Cost Price</span>
          <input
            type="number"
            min="0"
            step="any"
            value={cost}
            onChange={(e) => setCost(e.target.value)}
            className="w-full rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none"
          />
        </label>
        <label className="space-y-2 text-xs text-[var(--color-text-secondary)]">
          <span>Selling Price / Revenue</span>
          <input
            type="number"
            min="0"
            step="any"
            value={revenue}
            onChange={(e) => setRevenue(e.target.value)}
            className="w-full rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none"
          />
        </label>
      </div>

      {stats ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">Gross Profit</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--color-text-primary)]">
              {stats.profit.toFixed(2)}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">Profit Margin</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--color-accent-brand)]">
              {stats.margin.toFixed(2)}%
            </p>
          </div>
          <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">Markup</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--color-sage)]">
              {stats.markup === null ? "∞" : `${stats.markup.toFixed(2)}%`}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
