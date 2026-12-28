import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";

const WORDS = [
  "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit",
  "sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore", "et", "dolore",
  "magna", "aliqua", "enim", "ad", "minim", "veniam", "quis", "nostrud",
  "exercitation", "ullamco", "laboris", "nisi", "aliquip", "ex", "ea", "commodo",
  "consequat", "duis", "aute", "irure", "in", "reprehenderit", "voluptate",
  "velit", "esse", "cillum", "eu", "fugiat", "nulla", "pariatur", "excepteur",
  "sint", "occaecat", "cupidatat", "non", "proident", "sunt", "culpa", "qui",
  "officia", "deserunt", "mollit", "anim", "id", "est", "laborum",
];

function makeSentence(seedIndex: number, length: number): string {
  const words: string[] = [];
  for (let i = 0; i < length; i += 1) {
    words.push(WORDS[(seedIndex * 7 + i * 5) % WORDS.length]);
  }
  words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
  return `${words.join(" ")}.`;
}

export default function LoremIpsumGenerator() {
  const [unit, setUnit] = useState<"paragraphs" | "sentences" | "words">("paragraphs");
  const [count, setCount] = useState(3);
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    const safeCount = Math.max(1, Math.min(unit === "words" ? 500 : 20, count || 1));
    if (unit === "words") {
      return Array.from({ length: safeCount }, (_, i) => WORDS[i % WORDS.length]).join(" ");
    }
    if (unit === "sentences") {
      return Array.from({ length: safeCount }, (_, i) => makeSentence(i + 1, 10 + (i % 6))).join(" ");
    }
    return Array.from({ length: safeCount }, (_, p) =>
      Array.from({ length: 4 }, (_, s) => makeSentence(p * 4 + s + 1, 11 + ((p + s) % 6))).join(" "),
    ).join("\n\n");
  }, [unit, count]);

  function copy() {
    navigator.clipboard.writeText(output).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4">
        <div className="inline-flex rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-1">
          {(["paragraphs", "sentences", "words"] as const).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => {
                setUnit(u);
                setCount(u === "words" ? 50 : u === "sentences" ? 5 : 3);
              }}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                unit === u
                  ? "bg-[var(--color-bg-card)] text-[var(--color-text-primary)]"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
              }`}
            >
              {u}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
          <span>Count</span>
          <input
            type="number"
            min={1}
            max={unit === "words" ? 500 : 20}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-20 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 py-1.5 font-mono text-xs text-[var(--color-text-primary)] outline-none"
          />
        </label>

        <button
          type="button"
          onClick={copy}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-accent-brand)] px-3.5 py-2 text-xs font-semibold text-[#fcfaf6] hover:bg-[var(--color-accent-brand-hover)]"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy text"}
        </button>
      </div>

      <textarea
        value={output}
        readOnly
        rows={14}
        className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5 text-sm leading-relaxed text-[var(--color-text-secondary)] outline-none"
      />
    </div>
  );
}
