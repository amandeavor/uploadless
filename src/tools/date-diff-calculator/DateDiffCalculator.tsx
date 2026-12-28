import { useMemo, useState } from "react";

export default function DateDiffCalculator() {
  const [start, setStart] = useState("2026-01-01");
  const [end, setEnd] = useState("2026-12-31");

  const stats = useMemo(() => {
    const a = new Date(`${start}T00:00:00`);
    const b = new Date(`${end}T00:00:00`);
    if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return null;
    const ms = Math.abs(b.getTime() - a.getTime());
    const days = Math.round(ms / 86_400_000);
    const weeks = days / 7;
    const hours = days * 24;

    let weekdays = 0;
    const cur = new Date(Math.min(a.getTime(), b.getTime()));
    const target = Math.max(a.getTime(), b.getTime());
    while (cur.getTime() < target && weekdays < 40_000) {
      const dow = cur.getDay();
      if (dow !== 0 && dow !== 6) weekdays++;
      cur.setDate(cur.getDate() + 1);
    }

    return {
      days,
      weeks: weeks.toFixed(1),
      months: (days / 30.4375).toFixed(1),
      hours: hours.toLocaleString(),
      weekdays,
    };
  }, [start, end]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5 sm:grid-cols-2">
        <label className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
          Start Date
          <input
            type="date"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="h-10 w-full rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 font-mono text-xs text-[var(--color-text-primary)] outline-none"
          />
        </label>
        <label className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
          End Date
          <input
            type="date"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            className="h-10 w-full rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 font-mono text-xs text-[var(--color-text-primary)] outline-none"
          />
        </label>
      </div>

      {stats ? (
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-border-primary)] sm:grid-cols-4">
          {[
            { label: "Total Days", value: stats.days.toLocaleString() },
            { label: "Business Days", value: stats.weekdays.toLocaleString() },
            { label: "Weeks / Months", value: `${stats.weeks}w · ${stats.months}m` },
            { label: "Total Hours", value: stats.hours },
          ].map((item) => (
            <div key={item.label} className="bg-[var(--color-bg-card)] p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                {item.label}
              </p>
              <p className="mt-1 font-mono text-xl font-bold text-[var(--color-text-primary)]">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
