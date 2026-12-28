import { useMemo, useState } from "react";

export default function UrlParser() {
  const [urlStr, setUrlStr] = useState(
    "https://getuploadless.vercel.app/tools?q=pdf&category=pdf-tools#results",
  );

  const parsed = useMemo(() => {
    try {
      const u = new URL(urlStr.trim());
      return {
        error: null as string | null,
        parts: [
          { label: "Protocol", value: u.protocol },
          { label: "Origin", value: u.origin },
          { label: "Host", value: u.host },
          { label: "Hostname", value: u.hostname },
          { label: "Port", value: u.port || "(default)" },
          { label: "Pathname", value: u.pathname },
          { label: "Hash", value: u.hash || "(none)" },
        ],
        params: Array.from(u.searchParams.entries()),
      };
    } catch {
      return { error: "Enter a valid absolute URL (including https://).", parts: [], params: [] };
    }
  }, [urlStr]);

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <label className="text-xs font-medium text-[var(--color-text-secondary)]">URL</label>
        <input
          type="text"
          value={urlStr}
          onChange={(e) => setUrlStr(e.target.value)}
          placeholder="https://example.com/path?foo=bar#hash"
          className="w-full rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-3 font-mono text-xs text-[var(--color-text-primary)] outline-none"
        />
        {parsed.error ? <p className="text-xs text-red-400">{parsed.error}</p> : null}
      </div>

      {!parsed.error ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
            <p className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-brand)]">
              Components
            </p>
            <dl className="divide-y divide-[var(--color-border-primary)] text-xs">
              {parsed.parts.map((p) => (
                <div key={p.label} className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-[var(--color-text-muted)]">{p.label}</dt>
                  <dd className="truncate font-mono text-[var(--color-text-primary)]">{p.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
            <p className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-sage)]">
              Query Parameters ({parsed.params.length})
            </p>
            {parsed.params.length === 0 ? (
              <p className="text-xs text-[var(--color-text-muted)]">No query parameters found.</p>
            ) : (
              <dl className="divide-y divide-[var(--color-border-primary)] text-xs">
                {parsed.params.map(([k, v], i) => (
                  <div key={`${k}-${i}`} className="flex items-center justify-between gap-4 py-2.5">
                    <dt className="font-mono font-semibold text-[var(--color-text-primary)]">{k}</dt>
                    <dd className="truncate font-mono text-[var(--color-text-secondary)]">{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
