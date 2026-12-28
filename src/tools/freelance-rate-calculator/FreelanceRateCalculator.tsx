import { useMemo, useState } from "react";

export default function FreelanceRateCalculator() {
  const [income, setIncome] = useState("60000");
  const [expenses, setExpenses] = useState("6000");
  const [billableHours, setBillableHours] = useState("25");
  const [weeksOff, setWeeksOff] = useState("4");

  const stats = useMemo(() => {
    const inc = Number(income);
    const exp = Number(expenses);
    const hrs = Number(billableHours);
    const off = Number(weeksOff);
    if (![inc, exp, hrs, off].every(Number.isFinite) || hrs <= 0 || off >= 52 || off < 0) {
      return null;
    }
    const totalHours = (52 - off) * hrs;
    const hourly = (inc + exp) / totalHours;
    return {
      totalHours,
      hourly,
      daily: hourly * 8,
      monthly: (inc + exp) / 12,
    };
  }, [income, expenses, billableHours, weeksOff]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Target Annual Income", val: income, set: setIncome },
          { label: "Annual Expenses", val: expenses, set: setExpenses },
          { label: "Billable Hrs / Week", val: billableHours, set: setBillableHours },
          { label: "Weeks Off / Year", val: weeksOff, set: setWeeksOff },
        ].map((f) => (
          <label key={f.label} className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
            {f.label}
            <input
              type="number"
              min="0"
              value={f.val}
              onChange={(e) => f.set(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 font-mono text-sm text-[var(--color-text-primary)] outline-none"
            />
          </label>
        ))}
      </div>

      {stats ? (
        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-border-primary)] sm:grid-cols-3">
          <div className="bg-[var(--color-bg-card)] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
              Hourly Rate
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--color-accent-brand)]">
              {stats.hourly.toFixed(2)}
            </p>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              {stats.totalHours.toLocaleString()} billable hrs / yr
            </p>
          </div>
          <div className="bg-[var(--color-bg-card)] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
              Day Rate (8h)
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--color-text-primary)]">
              {stats.daily.toFixed(2)}
            </p>
          </div>
          <div className="bg-[var(--color-bg-card)] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
              Monthly Revenue Target
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--color-sage)]">
              {stats.monthly.toFixed(0)}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
