import { copyWithToast } from "@/lib/clipboard";
import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";

type Algo = "SHA-256" | "SHA-384" | "SHA-512";

export default function HmacGenerator() {
  const [message, setMessage] = useState("payload=uploadless&offline=true");
  const [secret, setSecret] = useState("your-local-secret");
  const [algo, setAlgo] = useState<Algo>("SHA-256");
  const [digest, setDigest] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const compute = async () => {
      if (!secret) {
        if (active) setDigest("");
        return;
      }
      const enc = new TextEncoder();
      const key = await crypto.subtle.importKey(
        "raw",
        enc.encode(secret),
        { name: "HMAC", hash: algo },
        false,
        ["sign"],
      );
      const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(message)));
      const hex = Array.from(sig, (b) => b.toString(16).padStart(2, "0")).join("");
      if (active) setDigest(hex);
    };
    void compute();
    return () => {
      active = false;
    };
  }, [message, secret, algo]);

  const copy = () => {
    if (!digest) return;
    void copyWithToast(digest);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(["SHA-256", "SHA-384", "SHA-512"] as Algo[]).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setAlgo(item)}
            className={`rounded-full px-3.5 py-1.5 font-mono text-xs font-medium ${
              algo === item
                ? "bg-[var(--color-accent-brand)] text-white"
                : "border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] text-[var(--color-text-secondary)]"
            }`}
          >
            HMAC-{item}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        <label className="text-xs font-medium text-[var(--color-text-secondary)]">Secret Key</label>
        <input
          type="text"
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          className="w-full rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-2.5 font-mono text-xs text-[var(--color-text-primary)] outline-none"
        />
      </div>

      <div className="space-y-2">
        <label className="text-xs font-medium text-[var(--color-text-secondary)]">Message</label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={4}
          className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-4 font-mono text-xs text-[var(--color-text-primary)] outline-none"
        />
      </div>

      <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4">
        <div className="mb-2 flex items-center justify-between">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-brand)]">
            Hex Signature
          </p>
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-primary)] px-2.5 py-1 text-xs text-[var(--color-text-secondary)]"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[var(--color-sage)]" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <p className="break-all font-mono text-xs text-[var(--color-text-primary)]">{digest || "Enter a secret key to sign."}</p>
      </div>
    </div>
  );
}
