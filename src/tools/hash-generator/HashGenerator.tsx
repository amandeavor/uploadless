import { useState } from "react";
import { Check, Copy, Upload } from "lucide-react";

const ALGOS = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const;
type Algo = (typeof ALGOS)[number];

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export default function HashGenerator() {
  const [text, setText] = useState("uploadless");
  const [hashes, setHashes] = useState<Partial<Record<Algo, string>>>({});
  const [fileName, setFileName] = useState<string | null>(null);
  const [copiedAlgo, setCopiedAlgo] = useState<string | null>(null);

  async function computeFromBytes(bytes: BufferSource) {
    const next: Partial<Record<Algo, string>> = {};
    for (const algo of ALGOS) {
      const digest = await crypto.subtle.digest(algo, bytes);
      next[algo] = toHex(digest);
    }
    setHashes(next);
  }

  async function handleHashText() {
    setFileName(null);
    const bytes = new TextEncoder().encode(text);
    await computeFromBytes(bytes);
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const buffer = await file.arrayBuffer();
    await computeFromBytes(buffer);
    e.target.value = "";
  }

  function copy(algo: Algo, value: string) {
    navigator.clipboard.writeText(value).then(() => {
      setCopiedAlgo(algo);
      setTimeout(() => setCopiedAlgo(null), 1600);
    });
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-medium text-[var(--color-text-secondary)]">
            Text Input {fileName ? `· Hashed file: ${fileName}` : ""}
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">
            <Upload className="h-3.5 w-3.5" />
            Hash a file
            <input type="file" onChange={handleFile} className="hidden" />
          </label>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={5}
          placeholder="Enter text to hash..."
          className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-4 font-mono text-xs text-[var(--color-text-primary)] outline-none"
        />

        <button
          type="button"
          onClick={() => void handleHashText()}
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-accent-brand)] px-5 py-2.5 text-xs font-semibold text-[#fcfaf6] hover:bg-[var(--color-accent-brand-hover)]"
        >
          Generate Hashes
        </button>
      </div>

      {Object.keys(hashes).length > 0 ? (
        <div className="space-y-2.5">
          {ALGOS.map((algo) => {
            const val = hashes[algo];
            if (!val) return null;
            return (
              <div
                key={algo}
                className="flex flex-col gap-2 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-brand)]">
                    {algo}
                  </p>
                  <p className="mt-1 break-all font-mono text-xs text-[var(--color-text-primary)]">
                    {val}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copy(algo, val)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 py-1.5 text-xs text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                >
                  {copiedAlgo === algo ? <Check className="h-3.5 w-3.5 text-[var(--color-sage)]" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedAlgo === algo ? "Copied" : "Copy"}
                </button>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
