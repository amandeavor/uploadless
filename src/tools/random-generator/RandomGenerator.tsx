import { useState } from "react";

function secureInt(min: number, max: number): number {
  const lo = Math.ceil(Math.min(min, max));
  const hi = Math.floor(Math.max(min, max));
  const range = hi - lo + 1;
  if (range <= 1) return lo;
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return lo + (buf[0] % range);
}

export default function RandomGenerator() {
  const [min, setMin] = useState("1");
  const [max, setMax] = useState("100");
  const [result, setResult] = useState<string>("42");
  const [history, setHistory] = useState<string[]>([]);

  const push = (val: string) => {
    setResult(val);
    setHistory((prev) => [val, ...prev].slice(0, 8));
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5 sm:grid-cols-2">
        <label className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
          Min
          <input
            type="number"
            value={min}
            onChange={(e) => setMin(e.target.value)}
            className="h-10 w-full rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 font-mono text-sm text-[var(--color-text-primary)] outline-none"
          />
        </label>
        <label className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
          Max
          <input
            type="number"
            value={max}
            onChange={(e) => setMax(e.target.value)}
            className="h-10 w-full rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 font-mono text-sm text-[var(--color-text-primary)] outline-none"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-6">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
            Crypto-random result
          </p>
          <p className="mt-1 font-mono text-5xl font-bold text-[var(--color-accent-brand)]">{result}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => push(String(secureInt(Number(min) || 1, Number(max) || 100)))}
            className="rounded-lg bg-[var(--color-accent-brand)] px-4 py-2 text-xs font-semibold text-white"
          >
            Generate Number
          </button>
          <button
            type="button"
            onClick={() => push(secureInt(0, 1) === 0 ? "Heads" : "Tails")}
            className="rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-2 text-xs font-semibold text-[var(--color-text-primary)]"
          >
            Flip Coin
          </button>
          <button
            type="button"
            onClick={() => push(`D6: ${secureInt(1, 6)}`)}
            className="rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-2 text-xs font-semibold text-[var(--color-text-primary)]"
          >
            Roll D6
          </button>
          <button
            type="button"
            onClick={() => push(`D20: ${secureInt(1, 20)}`)}
            className="rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-2 text-xs font-semibold text-[var(--color-text-primary)]"
          >
            Roll D20
          </button>
        </div>
      </div>

      {history.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-text-muted)]">
          <span className="font-mono uppercase tracking-wider text-[10px]">Recent:</span>
          {history.map((h, idx) => (
            <span
              key={`${h}-${idx}`}
              className="rounded-md border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-2 py-0.5 font-mono text-[var(--color-text-secondary)]"
            >
              {h}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
