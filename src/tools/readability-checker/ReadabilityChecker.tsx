import { useMemo, useState } from "react";

function countSyllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, "");
  if (clean.length <= 3) return 1;
  const trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const matches = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, matches ? matches.length : 1);
}

export default function ReadabilityChecker() {
  const [text, setText] = useState(
    "Uploadless runs fast, private tools right inside your browser. Every file stays on your machine. You get clear results without sign-ups or server queues.",
  );

  const stats = useMemo(() => {
    const words = text.match(/[a-zA-Z0-9']+/g) ?? [];
    const sentences = text.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean);
    const wordCount = words.length;
    const sentenceCount = Math.max(1, sentences.length);
    const syllables = words.reduce((acc, w) => acc + countSyllables(w), 0);
    const ease =
      wordCount === 0
        ? 0
        : Math.max(
            0,
            Math.min(100, 206.835 - 1.015 * (wordCount / sentenceCount) - 84.6 * (syllables / wordCount)),
          );
    const label =
      ease >= 80 ? "Very easy" : ease >= 60 ? "Plain & clear" : ease >= 40 ? "Moderate" : "Dense";
    return {
      words: wordCount,
      sentences: sentences.length,
      avgSentence: wordCount / sentenceCount,
      readSec: Math.ceil((wordCount / 220) * 60),
      speakSec: Math.ceil((wordCount / 140) * 60),
      ease,
      label,
    };
  }, [text]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={() =>
            setText(
              "Uploadless runs fast, private tools right inside your browser. Every file stays on your machine. You get clear results without sign-ups or server queues.",
            )
          }
          className="rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
        >
          Load sample
        </button>
        <button
          type="button"
          onClick={() => setText("")}
          className="rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
        >
          Clear
        </button>
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={6}
        aria-label="Text to check readability"
        placeholder="Paste copy to analyze reading ease..."
        className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-4 text-sm leading-relaxed text-[var(--color-text-primary)] outline-none"
      />

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-border-primary)] sm:grid-cols-4">
        {[
          { label: "Flesch Ease", value: `${stats.ease.toFixed(1)}`, sub: stats.label },
          { label: "Avg Sentence", value: `${stats.avgSentence.toFixed(1)} w`, sub: `${stats.sentences} sentences` },
          { label: "Reading Time", value: `${stats.readSec}s`, sub: `${stats.words} words` },
          { label: "Speaking Time", value: `${stats.speakSec}s`, sub: "140 wpm pace" },
        ].map((card) => (
          <div key={card.label} className="bg-[var(--color-bg-card)] p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
              {card.label}
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--color-text-primary)]">
              {card.value}
            </p>
            <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">{card.sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
