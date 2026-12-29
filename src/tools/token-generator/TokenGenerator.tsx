import { copyWithToast } from "@/lib/clipboard";
import { useState } from "react";
import { Check, Copy, RefreshCw } from "lucide-react";

type Format = "hex" | "base64url" | "alnum";

function generateToken(length: number, format: Format): string {
  const bytes = new Uint8Array(Math.max(16, Math.ceil(length)));
  crypto.getRandomValues(bytes);
  if (format === "hex") {
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("").slice(0, length);
  }
  if (format === "base64url") {
    let bin = "";
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "").slice(0, length);
  }
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  return Array.from(bytes, (b) => chars[b % chars.length]).join("").slice(0, length);
}

export default function TokenGenerator() {
  const [length, setLength] = useState(48);
  const [format, setFormat] = useState<Format>("base64url");
  const [token, setToken] = useState(() => generateToken(48, "base64url"));
  const [copied, setCopied] = useState(false);

  const regen = (nextLen = length, nextFmt = format) => {
    setToken(generateToken(nextLen, nextFmt));
  };

  const copy = () => {
    void copyWithToast(token);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
        <div className="flex flex-wrap gap-1.5">
          {(["base64url", "hex", "alnum"] as Format[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => {
                setFormat(f);
                regen(length, f);
              }}
              className={`rounded-lg px-3 py-1.5 font-mono text-xs font-medium ${
                format === f
                  ? "bg-[var(--color-accent-brand)] text-white"
                  : "border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] text-[var(--color-text-secondary)]"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-3 text-xs text-[var(--color-text-secondary)]">
          Length <span className="font-mono text-[var(--color-text-primary)]">{length}</span>
          <input
            type="range"
            min="16"
            max="128"
            value={length}
            onChange={(e) => {
              const n = Number(e.target.value);
              setLength(n);
              regen(n, format);
            }}
            className="w-32 accent-[var(--color-accent-brand)]"
          />
        </label>
      </div>

      <div className="space-y-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
        <p className="break-all rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-4 font-mono text-sm text-[var(--color-text-primary)]">
          {token}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-accent-brand)] px-4 py-2 text-xs font-semibold text-white"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy token"}
          </button>
          <button
            type="button"
            onClick={() => regen()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-2 text-xs font-semibold text-[var(--color-text-primary)]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Regenerate
          </button>
        </div>
      </div>
    </div>
  );
}
