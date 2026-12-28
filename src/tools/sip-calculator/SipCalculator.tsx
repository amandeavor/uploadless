import { useMemo, useState } from "react";

function fmt(value: number): string {
  return value.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

export default function SipCalculator() {
  const [monthly, setMonthly] = useState("10000");
  const [rate, setRate] = useState("12");
  const [years, setYears] = useState("10");

  const stats = useMemo(() => {
    const p = Number.parseFloat(monthly);
    const r = Number.parseFloat(rate);
    const y = Number.parseFloat(years);
    if (!Number.isFinite(p) || !Number.isFinite(r) || !Number.isFinite(y) || p <= 0 || r < 0 || y <= 0) {
      return null;
    }
    const n = Math.round(y * 12);
    const i = r / 100 / 12;
    const invested = p * n;
    const futureValue = i === 0 ? invested : p * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
    if (!Number.isFinite(futureValue) || !Number.isFinite(invested)) {
      return null;
    }
    return { invested, futureValue, returns: futureValue - invested };
  }, [monthly, rate, years]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5 sm:grid-cols-3">
        <label className="space-y-2 text-xs text-[var(--color-text-secondary)]">
          <span>Monthly Investment</span>
          <input
            type="number"
            min="0"
            value={monthly}
            onChange={(e) => setMonthly(e.target.value)}
            className="w-full rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none"
          />
        </label>
        <label className="space-y-2 text-xs text-[var(--color-text-secondary)]">
          <span>Expected Return (% / yr)</span>
          <input
            type="number"
            min="0"
            step="0.1"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="w-full rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none"
          />
        </label>
        <label className="space-y-2 text-xs text-[var(--color-text-secondary)]">
          <span>Duration (Years)</span>
          <input
            type="number"
            min="1"
            step="1"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            className="w-full rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none"
          />
        </label>
      </div>

      {stats ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">Invested Amount</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--color-text-primary)]">{fmt(stats.invested)}</p>
          </div>
          <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">Est. Returns</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--color-sage)]">{fmt(stats.returns)}</p>
          </div>
          <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">Total Value</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--color-accent-brand)]">{fmt(stats.futureValue)}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
