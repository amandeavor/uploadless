import { useMemo, useState } from "react";

interface DiffEntry {
  path: string;
  kind: "added" | "removed" | "changed";
  before?: unknown;
  after?: unknown;
}

function diffValues(a: unknown, b: unknown, path: string, out: DiffEntry[]) {
  if (Object.is(a, b)) return;
  if (
    typeof a === "object" &&
    a !== null &&
    typeof b === "object" &&
    b !== null &&
    Array.isArray(a) === Array.isArray(b)
  ) {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const key of keys) {
      const nextPath = path ? `${path}.${key}` : key;
      const inA = Object.hasOwn(a, key);
      const inB = Object.hasOwn(b, key);
      const av = (a as Record<string, unknown>)[key];
      const bv = (b as Record<string, unknown>)[key];
      if (!inA && inB) out.push({ path: nextPath, kind: "added", after: bv });
      else if (inA && !inB) out.push({ path: nextPath, kind: "removed", before: av });
      else diffValues(av, bv, nextPath, out);
    }
    return;
  }
  out.push({ path: path || "(root)", kind: "changed", before: a, after: b });
}

export default function JsonDiff() {
  const [left, setLeft] = useState('{\n  "name": "Uploadless",\n  "version": 1,\n  "cloud": true\n}');
  const [right, setRight] = useState('{\n  "name": "Uploadless",\n  "version": 2,\n  "local": true\n}');

  const result = useMemo(() => {
    try {
      const a = JSON.parse(left);
      const b = JSON.parse(right);
      const diffs: DiffEntry[] = [];
      diffValues(a, b, "", diffs);
      return { diffs, error: null as string | null };
    } catch (err) {
      return {
        diffs: [] as DiffEntry[],
        error: err instanceof Error ? err.message : "Invalid JSON",
      };
    }
  }, [left, right]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="space-y-2">
          <label className="text-xs font-medium text-[var(--color-text-secondary)]">Original JSON</label>
          <textarea
            value={left}
            onChange={(e) => setLeft(e.target.value)}
            rows={10}
            className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-4 font-mono text-xs text-[var(--color-text-primary)] outline-none"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-medium text-[var(--color-text-secondary)]">Updated JSON</label>
          <textarea
            value={right}
            onChange={(e) => setRight(e.target.value)}
            rows={10}
            className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-4 font-mono text-xs text-[var(--color-text-primary)] outline-none"
          />
        </div>
      </div>

      {result.error ? (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-400">
          {result.error}
        </p>
      ) : (
        <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
          <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
            {result.diffs.length} difference{result.diffs.length === 1 ? "" : "s"}
          </p>
          {result.diffs.length === 0 ? (
            <p className="text-sm text-[var(--color-sage)]">Both JSON documents are identical.</p>
          ) : (
            <ul className="divide-y divide-[var(--color-border-primary)]">
              {result.diffs.map((d) => (
                <li key={`${d.kind}-${d.path}`} className="flex flex-wrap items-baseline justify-between gap-3 py-2.5 text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                        d.kind === "added"
                          ? "bg-emerald-500/15 text-emerald-400"
                          : d.kind === "removed"
                            ? "bg-red-500/15 text-red-400"
                            : "bg-amber-500/15 text-amber-400"
                      }`}
                    >
                      {d.kind}
                    </span>
                    <code className="font-mono font-semibold text-[var(--color-text-primary)]">{d.path}</code>
                  </div>
                  <code className="font-mono text-[var(--color-text-secondary)]">
                    {d.kind === "added"
                      ? JSON.stringify(d.after)
                      : d.kind === "removed"
                        ? JSON.stringify(d.before)
                        : `${JSON.stringify(d.before)} → ${JSON.stringify(d.after)}`}
                  </code>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
