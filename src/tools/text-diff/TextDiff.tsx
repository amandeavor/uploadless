import { useMemo, useState } from "react";

interface DiffRow {
  line: number;
  kind: "same" | "added" | "removed";
  text: string;
}

export default function TextDiff() {
  const [original, setOriginal] = useState("Line one\nLine two\nLine three\nLine four");
  const [modified, setModified] = useState("Line one\nLine two (updated)\nLine three\nLine five");

  const rows = useMemo<DiffRow[]>(() => {
    const a = original.split(/\r?\n/);
    const b = modified.split(/\r?\n/);
    const max = Math.max(a.length, b.length);
    const out: DiffRow[] = [];

    for (let i = 0; i < max; i += 1) {
      if (a[i] === b[i]) {
        out.push({ line: i + 1, kind: "same", text: a[i] ?? "" });
      } else {
        if (i < a.length) out.push({ line: i + 1, kind: "removed", text: a[i] });
        if (i < b.length) out.push({ line: i + 1, kind: "added", text: b[i] });
      }
    }
    return out;
  }, [original, modified]);

  const counts = useMemo(
    () => ({
      added: rows.filter((r) => r.kind === "added").length,
      removed: rows.filter((r) => r.kind === "removed").length,
    }),
    [rows],
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="space-y-2">
          <label className="text-xs font-medium text-[var(--color-text-secondary)]">Original Text</label>
          <textarea
            value={original}
            onChange={(e) => setOriginal(e.target.value)}
            rows={10}
            className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-4 font-mono text-xs text-[var(--color-text-primary)] outline-none"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-medium text-[var(--color-text-secondary)]">Modified Text</label>
          <textarea
            value={modified}
            onChange={(e) => setModified(e.target.value)}
            rows={10}
            className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-4 font-mono text-xs text-[var(--color-text-primary)] outline-none"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)]">
        <div className="flex items-center gap-4 border-b border-[var(--color-border-primary)] px-4 py-2.5 font-mono text-xs">
          <span className="text-emerald-400">+{counts.added} added</span>
          <span className="text-red-400">−{counts.removed} removed</span>
        </div>
        <div className="divide-y divide-[var(--color-border-primary)]/50 font-mono text-xs">
          {rows.map((r, idx) => (
            <div
              key={`${r.kind}-${r.line}-${idx}`}
              className={`flex gap-3 px-4 py-1.5 ${
                r.kind === "added"
                  ? "bg-emerald-500/10 text-emerald-300"
                  : r.kind === "removed"
                    ? "bg-red-500/10 text-red-300"
                    : "text-[var(--color-text-secondary)]"
              }`}
            >
              <span className="w-7 shrink-0 text-right opacity-50">{r.line}</span>
              <span className="w-3 shrink-0 font-bold">
                {r.kind === "added" ? "+" : r.kind === "removed" ? "−" : " "}
              </span>
              <span className="break-all whitespace-pre-wrap">{r.text || " "}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
