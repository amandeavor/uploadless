import { copyWithToast } from "@/lib/clipboard";
import { useMemo, useState } from "react";
import { Check, Copy, Plus, Trash2 } from "lucide-react";

interface ParamRow {
  id: number;
  key: string;
  value: string;
}

export default function QueryStringBuilder() {
  const [baseUrl, setBaseUrl] = useState("https://getuploadless.vercel.app/tools");
  const [rows, setRows] = useState<ParamRow[]>([
    { id: 1, key: "q", value: "pdf compressor" },
    { id: 2, key: "category", value: "pdf-tools" },
  ]);
  const [copied, setCopied] = useState(false);

  const builtUrl = useMemo(() => {
    const params = new URLSearchParams();
    for (const row of rows) {
      if (row.key.trim()) params.append(row.key.trim(), row.value);
    }
    const qs = params.toString();
    return qs ? `${baseUrl.trim()}${baseUrl.includes("?") ? "&" : "?"}${qs}` : baseUrl.trim();
  }, [baseUrl, rows]);

  const updateRow = (id: number, field: "key" | "value", value: string) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  const addRow = () => {
    setRows((prev) => [...prev, { id: (prev[prev.length - 1]?.id ?? 0) + 1, key: "", value: "" }]);
  };

  const removeRow = (id: number) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const copy = () => {
    void copyWithToast(builtUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-4">
      <label className="block space-y-1.5 text-xs text-[var(--color-text-secondary)]">
        Base URL
        <input
          type="text"
          value={baseUrl}
          onChange={(e) => setBaseUrl(e.target.value)}
          className="h-10 w-full rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3.5 font-mono text-xs text-[var(--color-text-primary)] outline-none"
        />
      </label>

      <div className="space-y-2 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4">
        {rows.map((row) => (
          <div key={row.id} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <input
              type="text"
              value={row.key}
              onChange={(e) => updateRow(row.id, "key", e.target.value)}
              placeholder="key"
              className="h-9 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 font-mono text-xs text-[var(--color-text-primary)] outline-none"
            />
            <input
              type="text"
              value={row.value}
              onChange={(e) => updateRow(row.id, "value", e.target.value)}
              placeholder="value"
              className="h-9 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 font-mono text-xs text-[var(--color-text-primary)] outline-none"
            />
            <button
              type="button"
              onClick={() => removeRow(row.id)}
              aria-label="Remove parameter"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border-primary)] text-[var(--color-text-muted)] hover:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={addRow}
          className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add parameter
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-4 py-3">
        <code className="break-all font-mono text-xs text-[var(--color-text-primary)]">{builtUrl}</code>
        <button
          type="button"
          onClick={copy}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[var(--color-accent-brand)] px-3 py-1.5 text-xs font-medium text-white"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy URL"}
        </button>
      </div>
    </div>
  );
}
