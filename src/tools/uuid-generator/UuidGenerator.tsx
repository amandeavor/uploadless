import { useState } from "react";
import { Check, Copy, RefreshCw } from "lucide-react";

function makeUuids(count: number, uppercase: boolean, noDashes: boolean): string[] {
  const safe = Math.max(1, Math.min(100, count || 1));
  return Array.from({ length: safe }, () => {
    let id: string = crypto.randomUUID();
    if (noDashes) id = id.replace(/-/g, "");
    if (uppercase) id = id.toUpperCase();
    return id;
  });
}

export default function UuidGenerator() {
  const [count, setCount] = useState(5);
  const [uppercase, setUppercase] = useState(false);
  const [noDashes, setNoDashes] = useState(false);
  const [uuids, setUuids] = useState<string[]>(() => makeUuids(5, false, false));
  const [copied, setCopied] = useState(false);

  function regenerate(nextCount = count, nextUpper = uppercase, nextNoDash = noDashes) {
    setUuids(makeUuids(nextCount, nextUpper, nextNoDash));
    setCopied(false);
  }

  function copyAll() {
    navigator.clipboard.writeText(uuids.join("\n")).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4 text-xs text-[var(--color-text-secondary)]">
        <label className="flex items-center gap-2">
          <span>Quantity</span>
          <input
            type="number"
            min={1}
            max={100}
            value={count}
            onChange={(e) => {
              const n = Number(e.target.value);
              setCount(n);
              regenerate(n, uppercase, noDashes);
            }}
            className="w-20 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 py-1.5 font-mono text-xs text-[var(--color-text-primary)] outline-none"
          />
        </label>

        <label className="inline-flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={uppercase}
            onChange={(e) => {
              setUppercase(e.target.checked);
              regenerate(count, e.target.checked, noDashes);
            }}
            className="accent-[var(--color-accent-brand)]"
          />
          Uppercase
        </label>

        <label className="inline-flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={noDashes}
            onChange={(e) => {
              setNoDashes(e.target.checked);
              regenerate(count, uppercase, e.target.checked);
            }}
            className="accent-[var(--color-accent-brand)]"
          />
          No hyphens
        </label>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => regenerate()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 py-1.5 font-medium text-[var(--color-text-primary)] hover:border-[var(--color-border-hover)]"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Regenerate
          </button>
          <button
            type="button"
            onClick={copyAll}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-accent-brand)] px-3.5 py-1.5 font-semibold text-[#fcfaf6] hover:bg-[var(--color-accent-brand-hover)]"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy all"}
          </button>
        </div>
      </div>

      <textarea
        value={uuids.join("\n")}
        readOnly
        rows={Math.min(16, Math.max(6, uuids.length + 1))}
        className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4 font-mono text-sm leading-relaxed text-[var(--color-text-primary)] outline-none"
      />
    </div>
  );
}
