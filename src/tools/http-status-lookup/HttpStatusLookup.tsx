import { useMemo, useState } from "react";

const STATUS_CODES = [
  { code: 100, name: "Continue", group: "1xx", desc: "Initial request received; client can continue sending body." },
  { code: 101, name: "Switching Protocols", group: "1xx", desc: "Server agrees to switch protocols (e.g., WebSocket)." },
  { code: 200, name: "OK", group: "2xx", desc: "Request succeeded." },
  { code: 201, name: "Created", group: "2xx", desc: "Request succeeded and a new resource was created." },
  { code: 204, name: "No Content", group: "2xx", desc: "Succeeded with no response body to return." },
  { code: 206, name: "Partial Content", group: "2xx", desc: "Serving only part of the resource for a Range request." },
  { code: 301, name: "Moved Permanently", group: "3xx", desc: "Resource permanently moved to a new URL." },
  { code: 302, name: "Found", group: "3xx", desc: "Temporary redirect to another URL." },
  { code: 304, name: "Not Modified", group: "3xx", desc: "Cached response is still valid." },
  { code: 307, name: "Temporary Redirect", group: "3xx", desc: "Temporary redirect preserving the HTTP method." },
  { code: 308, name: "Permanent Redirect", group: "3xx", desc: "Permanent redirect preserving the HTTP method." },
  { code: 400, name: "Bad Request", group: "4xx", desc: "Malformed syntax or invalid parameters." },
  { code: 401, name: "Unauthorized", group: "4xx", desc: "Authentication is required or failed." },
  { code: 403, name: "Forbidden", group: "4xx", desc: "Authenticated but lacking permission for this resource." },
  { code: 404, name: "Not Found", group: "4xx", desc: "Requested resource could not be found." },
  { code: 405, name: "Method Not Allowed", group: "4xx", desc: "HTTP method is not supported on this route." },
  { code: 408, name: "Request Timeout", group: "4xx", desc: "Server timed out waiting for the request." },
  { code: 409, name: "Conflict", group: "4xx", desc: "Request conflicts with the current state of the resource." },
  { code: 413, name: "Payload Too Large", group: "4xx", desc: "Request body exceeds the server limit." },
  { code: 422, name: "Unprocessable Content", group: "4xx", desc: "Valid syntax, but semantic validation failed." },
  { code: 429, name: "Too Many Requests", group: "4xx", desc: "Rate limit exceeded; retry after backoff." },
  { code: 500, name: "Internal Server Error", group: "5xx", desc: "Unexpected server-side error." },
  { code: 502, name: "Bad Gateway", group: "5xx", desc: "Upstream server returned an invalid response." },
  { code: 503, name: "Service Unavailable", group: "5xx", desc: "Server is overloaded or down for maintenance." },
  { code: 504, name: "Gateway Timeout", group: "5xx", desc: "Upstream server did not respond in time." },
];

export default function HttpStatusLookup() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STATUS_CODES.filter((item) => {
      if (group !== "all" && item.group !== group) return false;
      if (!q) return true;
      return String(item.code).includes(q) || item.name.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q);
    });
  }, [query, group]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search code or meaning (e.g. 429, timeout, redirect)..."
          className="min-w-[240px] flex-1 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-2.5 text-sm text-[var(--color-text-primary)] outline-none"
        />
        <div className="flex flex-wrap gap-1.5">
          {["all", "1xx", "2xx", "3xx", "4xx", "5xx"].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroup(g)}
              className={`rounded-full px-3 py-1.5 font-mono text-xs uppercase ${
                group === g
                  ? "bg-[var(--color-accent-brand)] text-white"
                  : "border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] text-[var(--color-text-secondary)]"
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-[var(--color-border-primary)] overflow-hidden rounded-xl border border-[var(--color-border-primary)]">
        {filtered.map((item) => (
          <div key={item.code} className="flex flex-col gap-1 bg-[var(--color-bg-card)] px-4 py-3 sm:flex-row sm:items-center sm:gap-4">
            <span className="w-14 shrink-0 font-mono text-sm font-bold text-[var(--color-accent-brand)]">{item.code}</span>
            <span className="w-48 shrink-0 text-sm font-semibold text-[var(--color-text-primary)]">{item.name}</span>
            <span className="text-xs text-[var(--color-text-secondary)]">{item.desc}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
