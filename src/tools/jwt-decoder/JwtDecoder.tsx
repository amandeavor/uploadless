import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

function decodeBase64Url(segment: string): string {
  const padded = segment.replace(/-/g, "+").replace(/_/g, "/").padEnd(
    segment.length + ((4 - (segment.length % 4)) % 4),
    "=",
  );
  const bin = atob(padded);
  const bytes = Uint8Array.from(bin, (c) => c.codePointAt(0) ?? 0);
  return new TextDecoder().decode(bytes);
}

const SAMPLE_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFtYW4gQXdhc3RoaSIsImlhdCI6MTczNTI1NzYwMCwiZXhwIjoxODkzNDU2MDAwfQ.demo-signature";

export default function JwtDecoder() {
  const [token, setToken] = useState(SAMPLE_JWT);
  const [now] = useState(() => Date.now());

  const decoded = useMemo(() => {
    const trimmed = token.trim();
    if (!trimmed) return null;
    const parts = trimmed.split(".");
    if (parts.length < 2) {
      return { error: "JWT must contain at least header and payload separated by dots." };
    }
    try {
      const header = JSON.parse(decodeBase64Url(parts[0])) as Record<string, unknown>;
      const payload = JSON.parse(decodeBase64Url(parts[1])) as Record<string, unknown>;
      const exp = typeof payload.exp === "number" ? payload.exp : null;
      const isExpired = exp !== null ? exp * 1000 < now : false;
      return {
        header,
        payload,
        expDate: exp !== null ? new Date(exp * 1000).toLocaleString() : null,
        isExpired,
        error: null,
      };
    } catch {
      return { error: "Could not decode Base64URL JSON segments. Check the token format." };
    }
  }, [token, now]);

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <label className="text-xs font-medium text-[var(--color-text-secondary)]">JWT Token</label>
        <textarea
          value={token}
          onChange={(e) => setToken(e.target.value)}
          rows={4}
          placeholder="Paste a JWT token (header.payload.signature)..."
          className="w-full resize-y break-all rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-4 font-mono text-xs leading-relaxed text-[var(--color-text-primary)] outline-none"
        />
      </div>

      {decoded?.error ? (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-400">
          {decoded.error}
        </p>
      ) : decoded ? (
        <div className="space-y-4">
          {decoded.expDate ? (
            <div className="flex items-center gap-2 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-4 py-3 text-xs">
              {decoded.isExpired ? (
                <AlertTriangle className="h-4 w-4 text-amber-400" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-[var(--color-sage)]" />
              )}
              <span className="text-[var(--color-text-secondary)]">
                Expires: <strong className="text-[var(--color-text-primary)]">{decoded.expDate}</strong>{" "}
                ({decoded.isExpired ? "Expired" : "Valid timestamp"})
              </span>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4">
              <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-brand)]">
                Header
              </p>
              <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-[var(--color-text-primary)]">
                {JSON.stringify(decoded.header, null, 2)}
              </pre>
            </div>
            <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4">
              <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-sage)]">
                Payload
              </p>
              <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-[var(--color-text-primary)]">
                {JSON.stringify(decoded.payload, null, 2)}
              </pre>
            </div>
          </div>

          <p className="text-xs text-[var(--color-text-muted)]">
            Decoded strictly inside your browser. Note: decoding does not verify the cryptographic signature.
          </p>
        </div>
      ) : null}
    </div>
  );
}
