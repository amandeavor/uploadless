import { useMemo, useState } from "react";

export default function BreakEvenCalculator() {
  const [fixedCosts, setFixedCosts] = useState("15000");
  const [unitPrice, setUnitPrice] = useState("50");
  const [variableCost, setVariableCost] = useState("20");

  const stats = useMemo(() => {
    const f = Number(fixedCosts);
    const p = Number(unitPrice);
    const v = Number(variableCost);
    if (![f, p, v].every(Number.isFinite) || f < 0 || p <= v) return null;
    const margin = p - v;
    const units = Math.ceil(f / margin);
    const revenue = units * p;
    const marginRatio = p > 0 ? (margin / p) * 100 : 0;
    return { margin, units, revenue, marginRatio };
  }, [fixedCosts, unitPrice, variableCost]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5 sm:grid-cols-3">
        {[
          { label: "Fixed Costs (monthly)", val: fixedCosts, set: setFixedCosts },
          { label: "Selling Price / Unit", val: unitPrice, set: setUnitPrice },
          { label: "Variable Cost / Unit", val: variableCost, set: setVariableCost },
        ].map((field) => (
          <label key={field.label} className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
            {field.label}
            <input
              type="number"
              min="0"
              value={field.val}
              onChange={(e) => field.set(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 font-mono text-sm text-[var(--color-text-primary)] outline-none"
            />
          </label>
        ))}
      </div>

      {stats ? (
        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-border-primary)] sm:grid-cols-3">
          <div className="bg-[var(--color-bg-card)] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
              Break-Even Units
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--color-accent-brand)]">
              {stats.units.toLocaleString()}
            </p>
          </div>
          <div className="bg-[var(--color-bg-card)] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
              Break-Even Revenue
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--color-text-primary)]">
              {stats.revenue.toLocaleString()}
            </p>
          </div>
          <div className="bg-[var(--color-bg-card)] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
              Contribution Margin
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--color-sage)]">
              {stats.margin.toFixed(2)} ({stats.marginRatio.toFixed(1)}%)
            </p>
          </div>
        </div>
      ) : (
        <p className="text-xs text-red-400">Selling price per unit must exceed variable cost per unit.</p>
      )}
    </div>
  );
}
