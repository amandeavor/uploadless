import { useMemo, useState } from "react";

const STOP_WORDS = new Set([
  "the", "and", "for", "that", "this", "with", "from", "your", "are", "was", "were", "have",
  "has", "had", "not", "but", "you", "all", "can", "will", "just", "into", "over", "also",
]);

export default function WordFrequency() {
  const [text, setText] = useState(
    "Uploadless runs private browser tools directly on your device. Your files never leave your browser, so private work stays private and fast.",
  );
  const [excludeStop, setExcludeStop] = useState(true);

  const analysis = useMemo(() => {
    const words = text.toLowerCase().match(/[a-z0-9']+/g) ?? [];
    const total = words.length;
    const map = new Map<string, number>();
    for (const w of words) {
      if (excludeStop && (STOP_WORDS.has(w) || w.length < 2)) continue;
      map.set(w, (map.get(w) ?? 0) + 1);
    }
    const ranked = Array.from(map.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 20)
      .map(([word, count]) => ({
        word,
        count,
        density: total > 0 ? (count / total) * 100 : 0,
      }));
    return { total, unique: map.size, readMin: Math.max(1, Math.ceil(total / 200)), ranked };
  }, [text, excludeStop]);

  return (
    <div className="space-y-5">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={6}
        placeholder="Paste text to analyze word frequency..."
        className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-4 text-sm text-[var(--color-text-primary)] outline-none"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-4 py-3 text-xs">
        <div className="flex flex-wrap gap-5 text-[var(--color-text-secondary)]">
          <span>Words: <strong className="font-mono text-[var(--color-text-primary)]">{analysis.total}</strong></span>
          <span>Unique: <strong className="font-mono text-[var(--color-text-primary)]">{analysis.unique}</strong></span>
          <span>Est. read: <strong className="font-mono text-[var(--color-text-primary)]">{analysis.readMin} min</strong></span>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-[var(--color-text-secondary)]">
          <input type="checkbox" checked={excludeStop} onChange={(e) => setExcludeStop(e.target.checked)} />
          Filter common stop words
        </label>
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--color-border-primary)]">
        <table className="w-full text-left text-xs">
          <thead className="bg-[var(--color-bg-card)] font-mono uppercase tracking-wider text-[var(--color-text-muted)]">
            <tr>
              <th className="px-4 py-2.5">Word</th>
              <th className="px-4 py-2.5">Count</th>
              <th className="px-4 py-2.5">Density</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border-primary)]">
            {analysis.ranked.map((row) => (
              <tr key={row.word}>
                <td className="px-4 py-2 font-mono text-[var(--color-text-primary)]">{row.word}</td>
                <td className="px-4 py-2 font-mono text-[var(--color-text-secondary)]">{row.count}</td>
                <td className="px-4 py-2">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[var(--color-bg-card)]">
                      <div
                        className="h-full rounded-full bg-[var(--color-accent-brand)]"
                        style={{ width: `${Math.min(100, row.density * 5)}%` }}
                      />
                    </div>
                    <span className="font-mono text-[var(--color-text-muted)]">{row.density.toFixed(1)}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
