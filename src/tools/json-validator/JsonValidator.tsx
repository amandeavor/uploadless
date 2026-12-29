import { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";

function measureJson(value: unknown): { keys: number; depth: number } {
  if (value === null || typeof value !== "object") return { keys: 0, depth: 0 };
  if (Array.isArray(value)) {
    let keys = 0;
    let maxDepth = 0;
    for (const item of value) {
      const m = measureJson(item);
      keys += m.keys;
      maxDepth = Math.max(maxDepth, m.depth);
    }
    return { keys, depth: maxDepth + 1 };
  }
  const entries = Object.entries(value as Record<string, unknown>);
  let keys = entries.length;
  let maxDepth = 0;
  for (const [, v] of entries) {
    const m = measureJson(v);
    keys += m.keys;
    maxDepth = Math.max(maxDepth, m.depth);
  }
  return { keys, depth: maxDepth + 1 };
}

export default function JsonValidator() {
  const [input, setInput] = useState('{\n  "name": "Uploadless",\n  "tools": 120,\n  "offline": true\n}');

  const result = useMemo(() => {
    if (!input.trim()) return { status: "empty" as const };
    try {
      const parsed: unknown = JSON.parse(input);
      const stats = measureJson(parsed);
      return {
        status: "valid" as const,
        type: Array.isArray(parsed) ? "Array" : typeof parsed,
        bytes: new TextEncoder().encode(input).length,
        keys: stats.keys,
        depth: stats.depth,
      };
    } catch (err) {
      return {
        status: "invalid" as const,
        error: err instanceof Error ? err.message : "Invalid JSON syntax.",
      };
    }
  }, [input]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setInput('{\n  "name": "Uploadless",\n  "tools": 120,\n  "offline": true\n}')}
          className="rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
        >
          Load sample
        </button>
        <button
          type="button"
          onClick={() => setInput("")}
          className="rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
        >
          Clear
        </button>
      </div>
      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        rows={10}
        aria-label="JSON input to validate"
        placeholder="Paste JSON here to validate..."
        className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-4 font-mono text-xs leading-relaxed text-[var(--color-text-primary)] outline-none"
      />

      {result.status === "valid" ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-sage)]/40 bg-[var(--color-bg-card)] px-4 py-3 text-xs">
          <span className="inline-flex items-center gap-2 font-semibold text-[var(--color-sage)]">
            <CheckCircle2 className="h-4 w-4" />
            Valid JSON ({result.type})
          </span>
          <div className="flex flex-wrap gap-4 font-mono text-[var(--color-text-secondary)]">
            <span>{result.bytes} B</span>
            <span>{result.keys} keys</span>
            <span>depth {result.depth}</span>
          </div>
        </div>
      ) : result.status === "invalid" ? (
        <div className="flex items-start gap-2 rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-xs text-red-400">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="font-mono">{result.error}</span>
        </div>
      ) : null}
    </div>
  );
}
