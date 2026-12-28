import { useEffect, useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";

export default function TimestampConverter() {
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000));
  const [tsInput, setTsInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [dateInput, setDateInput] = useState(() => new Date().toISOString().slice(0, 16));
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), 1000);
    return () => window.clearInterval(id);
  }, []);

  const parsedTs = useMemo(() => {
    const num = Number(tsInput.trim());
    if (!Number.isFinite(num)) return null;
    const ms = Math.abs(num) > 1e11 ? num : num * 1000;
    const d = new Date(ms);
    if (Number.isNaN(d.getTime())) return null;
    return {
      iso: d.toISOString(),
      utc: d.toUTCString(),
      local: d.toLocaleString(),
      unit: Math.abs(num) > 1e11 ? "milliseconds" : "seconds",
    };
  }, [tsInput]);

  const parsedDate = useMemo(() => {
    const d = new Date(dateInput);
    if (Number.isNaN(d.getTime())) return null;
    return { seconds: Math.floor(d.getTime() / 1000), ms: d.getTime() };
  }, [dateInput]);

  function copy(key: string, val: string) {
    navigator.clipboard.writeText(val).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-5 py-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
            Current Unix Timestamp
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-[var(--color-accent-brand)]">{nowSec}</p>
        </div>
        <button
          type="button"
          onClick={() => copy("now", String(nowSec))}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3.5 py-2 text-xs font-medium text-[var(--color-text-primary)]"
        >
          {copied === "now" ? <Check className="h-3.5 w-3.5 text-[var(--color-sage)]" /> : <Copy className="h-3.5 w-3.5" />}
          {copied === "now" ? "Copied" : "Copy now"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
          <label className="block space-y-2 text-xs text-[var(--color-text-secondary)]">
            <span>Timestamp → Date (seconds or ms)</span>
            <input
              type="text"
              value={tsInput}
              onChange={(e) => setTsInput(e.target.value)}
              className="w-full rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-3 font-mono text-sm text-[var(--color-text-primary)] outline-none"
            />
          </label>

          {parsedTs ? (
            <div className="space-y-2 text-xs">
              {[
                { k: "Detected", v: parsedTs.unit },
                { k: "ISO 8601", v: parsedTs.iso },
                { k: "UTC", v: parsedTs.utc },
                { k: "Local", v: parsedTs.local },
              ].map((row) => (
                <div
                  key={row.k}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 py-2"
                >
                  <span className="text-[var(--color-text-muted)]">{row.k}</span>
                  <code className="truncate font-mono text-[var(--color-text-primary)]">{row.v}</code>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div className="space-y-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
          <label className="block space-y-2 text-xs text-[var(--color-text-secondary)]">
            <span>Date → Timestamp</span>
            <input
              type="datetime-local"
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
              className="w-full rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-3 font-mono text-sm text-[var(--color-text-primary)] outline-none"
            />
          </label>

          {parsedDate ? (
            <div className="space-y-2 text-xs">
              {[
                { k: "Seconds", v: String(parsedDate.seconds) },
                { k: "Milliseconds", v: String(parsedDate.ms) },
              ].map((row) => (
                <div
                  key={row.k}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 py-2"
                >
                  <span className="text-[var(--color-text-muted)]">{row.k}</span>
                  <button
                    type="button"
                    onClick={() => copy(row.k, row.v)}
                    className="inline-flex items-center gap-1.5 font-mono text-[var(--color-text-primary)] hover:text-[var(--color-accent-brand)]"
                  >
                    {row.v}
                    {copied === row.k ? <Check className="h-3 w-3 text-[var(--color-sage)]" /> : <Copy className="h-3 w-3 opacity-60" />}
                  </button>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
