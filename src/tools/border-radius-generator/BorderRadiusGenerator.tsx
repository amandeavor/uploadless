import { copyWithToast } from "@/lib/clipboard";
import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function BorderRadiusGenerator() {
  const [tl, setTl] = useState(24);
  const [tr, setTr] = useState(12);
  const [br, setBr] = useState(24);
  const [bl, setBl] = useState(12);
  const [copied, setCopied] = useState(false);

  const css = `border-radius: ${tl}px ${tr}px ${br}px ${bl}px;`;

  const copy = () => {
    void copyWithToast(css);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="space-y-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
        {[
          { label: "Top Left", val: tl, set: setTl },
          { label: "Top Right", val: tr, set: setTr },
          { label: "Bottom Right", val: br, set: setBr },
          { label: "Bottom Left", val: bl, set: setBl },
        ].map((corner) => (
          <label key={corner.label} className="block space-y-1.5 text-xs text-[var(--color-text-secondary)]">
            <div className="flex justify-between">
              <span>{corner.label}</span>
              <span className="font-mono text-[var(--color-text-primary)]">{corner.val}px</span>
            </div>
            <input
              type="range"
              min="0"
              max="120"
              value={corner.val}
              onChange={(e) => corner.set(Number(e.target.value))}
              className="w-full accent-[var(--color-accent-brand)]"
            />
          </label>
        ))}

        <div className="flex flex-wrap gap-2 pt-2">
          {[
            { label: "Uniform 16", vals: [16, 16, 16, 16] },
            { label: "Card 12", vals: [12, 12, 12, 12] },
            { label: "Pill", vals: [96, 96, 96, 96] },
            { label: "Leaf", vals: [80, 12, 80, 12] },
          ].map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setTl(p.vals[0]);
                setTr(p.vals[1]);
                setBr(p.vals[2]);
                setBl(p.vals[3]);
              }}
              className="rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col justify-between gap-5 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
        <div className="flex h-48 items-center justify-center rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)]">
          <div
            className="h-32 w-48 border-2 border-[var(--color-accent-brand)] bg-[var(--color-accent-brand)]/20 transition-all"
            style={{ borderRadius: `${tl}px ${tr}px ${br}px ${bl}px` }}
          />
        </div>
        <div className="flex items-center justify-between gap-3 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-3">
          <code className="font-mono text-xs text-[var(--color-text-primary)]">{css}</code>
          <button
            type="button"
            onClick={copy}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[var(--color-accent-brand)] px-3 py-1.5 text-xs font-medium text-white"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>
    </div>
  );
}
