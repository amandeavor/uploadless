import { useMemo, useState } from "react";

const FIELD_NAMES = ["Minute", "Hour", "Day of Month", "Month", "Day of Week"] as const;

function describeField(field: string, name: string): string {
  if (field === "*") return `every ${name.toLowerCase()}`;
  if (field.startsWith("*/")) return `every ${field.slice(2)} ${name.toLowerCase()}s`;
  if (field.includes(",")) return `at ${name.toLowerCase()} ${field}`;
  if (field.includes("-")) return `${name.toLowerCase()} ${field}`;
  return `at ${name.toLowerCase()} ${field}`;
}

export default function CronExplainer() {
  const [expr, setExpr] = useState("0 9 * * 1-5");

  const parsed = useMemo(() => {
    const parts = expr.trim().split(/\s+/);
    if (parts.length !== 5) {
      return { error: "Standard cron expressions have exactly 5 fields: minute hour day month weekday." };
    }
    return {
      error: null,
      fields: FIELD_NAMES.map((name, i) => ({
        name,
        raw: parts[i],
        meaning: describeField(parts[i], name),
      })),
    };
  }, [expr]);

  const presets = [
    { label: "Every minute", val: "* * * * *" },
    { label: "Every 15 min", val: "*/15 * * * *" },
    { label: "Weekdays 9 AM", val: "0 9 * * 1-5" },
    { label: "Daily midnight", val: "0 0 * * *" },
    { label: "Monthly 1st", val: "0 0 1 * *" },
  ];

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5 space-y-4">
        <label className="block space-y-2 text-xs text-[var(--color-text-secondary)]">
          <span>Cron Expression (5 fields)</span>
          <input
            type="text"
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            className="w-full rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-3 font-mono text-base font-semibold tracking-wider text-[var(--color-text-primary)] outline-none"
          />
        </label>

        <div className="flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p.val}
              type="button"
              onClick={() => setExpr(p.val)}
              className="rounded-full border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 py-1 text-[11px] font-medium text-[var(--color-text-secondary)] hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-primary)]"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {parsed.error ? (
        <p className="text-xs text-red-400">{parsed.error}</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
          {(parsed.fields ?? []).map((f) => (
            <div
              key={f.name}
              className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                {f.name}
              </p>
              <p className="mt-1 font-mono text-xl font-bold text-[var(--color-accent-brand)]">
                {f.raw}
              </p>
              <p className="mt-2 text-xs text-[var(--color-text-secondary)]">{f.meaning}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
