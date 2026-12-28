import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";

function toSlug(text: string, separator: string, lowercase: boolean, trimNumbers: boolean): string {
  let out = text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, separator);

  if (trimNumbers) {
    out = out.replace(/[0-9]+/g, separator);
  }
  const escaped = separator.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  out = out
    .replace(new RegExp(`${escaped}+`, "g"), separator)
    .replace(new RegExp(`^${escaped}|${escaped}$`, "g"), "");

  return lowercase ? out.toLowerCase() : out;
}

export default function SlugGenerator() {
  const [input, setInput] = useState("Tools That Stay on Your Machine — 2026 Edition!");
  const [separator, setSeparator] = useState("-");
  const [lowercase, setLowercase] = useState(true);
  const [trimNumbers, setTrimNumbers] = useState(false);
  const [copied, setCopied] = useState(false);

  const slug = useMemo(
    () => toSlug(input, separator, lowercase, trimNumbers),
    [input, separator, lowercase, trimNumbers],
  );

  function copy() {
    if (!slug) return;
    navigator.clipboard.writeText(slug).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5 space-y-4">
        <label className="block space-y-2 text-xs text-[var(--color-text-secondary)]">
          <span>Title or Text</span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter a title to turn into a clean URL slug..."
            className="w-full rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none"
          />
        </label>

        <div className="flex flex-wrap items-center gap-5 text-xs text-[var(--color-text-secondary)]">
          <div className="inline-flex rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-1">
            {[
              { label: "Hyphen (-)", val: "-" },
              { label: "Underscore (_)", val: "_" },
            ].map((opt) => (
              <button
                key={opt.val}
                type="button"
                onClick={() => setSeparator(opt.val)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  separator === opt.val
                    ? "bg-[var(--color-bg-card)] text-[var(--color-text-primary)]"
                    : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={lowercase} onChange={(e) => setLowercase(e.target.checked)} className="accent-[var(--color-accent-brand)]" />
            Lowercase
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={trimNumbers} onChange={(e) => setTrimNumbers(e.target.checked)} className="accent-[var(--color-accent-brand)]" />
            Remove numbers
          </label>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-4 py-4">
        <code className="overflow-x-auto whitespace-nowrap font-mono text-sm text-[var(--color-text-primary)]">
          {slug || "—"}
        </code>
        <button
          type="button"
          onClick={copy}
          disabled={!slug}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[var(--color-accent-brand)] px-3.5 py-2 text-xs font-semibold text-[#fcfaf6] hover:bg-[var(--color-accent-brand-hover)] disabled:opacity-40"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}
