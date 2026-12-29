import { copyWithToast } from "@/lib/clipboard";
import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function base32ToBytes(input: string): Uint8Array {
  const clean = input.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = "";
  for (const ch of clean) {
    const val = BASE32_ALPHABET.indexOf(ch);
    if (val >= 0) bits += val.toString(2).padStart(5, "0");
  }
  const bytes: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(parseInt(bits.slice(i, i + 8), 2));
  }
  return new Uint8Array(bytes);
}

async function generateTotp(secret: string, period = 30, digits = 6): Promise<string> {
  const keyBytes = base32ToBytes(secret);
  if (keyBytes.length === 0) return "------";
  const counter = Math.floor(Date.now() / 1000 / period);
  const buffer = new ArrayBuffer(8);
  const view = new DataView(buffer);
  view.setUint32(4, counter, false);

  const key = await crypto.subtle.importKey("raw", keyBytes as BufferSource, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, buffer));
  const offset = sig[sig.length - 1] & 0x0f;
  const code =
    (((sig[offset] & 0x7f) << 24) |
      ((sig[offset + 1] & 0xff) << 16) |
      ((sig[offset + 2] & 0xff) << 8) |
      (sig[offset + 3] & 0xff)) %
    10 ** digits;
  return code.toString().padStart(digits, "0");
}

export default function TotpGenerator() {
  const [secret, setSecret] = useState("JBSWY3DPEHPK3PXP");
  const [code, setCode] = useState("------");
  const [remaining, setRemaining] = useState(30);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const tick = async () => {
      const rem = 30 - (Math.floor(Date.now() / 1000) % 30);
      if (active) setRemaining(rem);
      try {
        const next = await generateTotp(secret);
        if (active) setCode(next);
      } catch {
        if (active) setCode("------");
      }
    };
    void tick();
    const id = window.setInterval(() => {
      void tick();
    }, 1000);
    return () => {
      active = false;
      window.clearInterval(id);
    };
  }, [secret]);

  const copy = () => {
    if (code === "------") return;
    void copyWithToast(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <label className="text-xs font-medium text-[var(--color-text-secondary)]">Base32 Secret Key (stays on your device)</label>
        <input
          type="text"
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          placeholder="Enter Base32 secret..."
          className="w-full rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-3 font-mono text-sm tracking-wider text-[var(--color-text-primary)] outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-6">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--color-text-muted)]">6-Digit TOTP Code</p>
          <p className="mt-1 font-mono text-4xl font-bold tracking-[0.22em] text-[var(--color-text-primary)]">
            {code.slice(0, 3)} {code.slice(3)}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">Refreshes in</p>
            <p className="font-mono text-lg font-semibold text-[var(--color-accent-brand)]">{remaining}s</p>
          </div>
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--color-accent-brand)] px-4 py-2.5 text-xs font-medium text-white"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-[var(--color-bg-card)]">
        <div
          className="h-full bg-[var(--color-accent-brand)] transition-all duration-1000"
          style={{ width: `${(remaining / 30) * 100}%` }}
        />
      </div>
    </div>
  );
}
