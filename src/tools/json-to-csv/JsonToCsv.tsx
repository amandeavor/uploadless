import { copyWithToast } from "@/lib/clipboard";
import { useMemo, useState } from "react";
import { Check, Copy, Download } from "lucide-react";

const SAMPLE = `[
  { "name": "PDF Compressor", "category": "PDF Tools", "offline": true },
  { "name": "CSV to JSON", "category": "Data & Formats", "offline": true },
  { "name": "Hash Generator", "category": "Security & Crypto", "offline": true }
]`;

function escapeCsv(value: unknown): string {
  const str = value === null || value === undefined ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
  return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

export default function JsonToCsv() {
  const [input, setInput] = useState(SAMPLE);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    try {
      const parsed: unknown = JSON.parse(input);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        return { csv: "", error: "Provide a non-empty JSON array of objects." };
      }
      const headers = Array.from(
        new Set(parsed.flatMap((row) => (row && typeof row === "object" ? Object.keys(row as Record<string, unknown>) : []))),
      );
      if (headers.length === 0) {
        return { csv: "", error: "Array items must be JSON objects." };
      }
      const lines = [headers.map(escapeCsv).join(",")];
      for (const row of parsed) {
        const record = (row ?? {}) as Record<string, unknown>;
        lines.push(headers.map((h) => escapeCsv(record[h])).join(","));
      }
      return { csv: lines.join("\n"), error: null };
    } catch (err) {
      return { csv: "", error: err instanceof Error ? err.message : "Invalid JSON." };
    }
  }, [input]);

  const copyCsv = () => {
    void copyWithToast(result.csv);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const downloadCsv = () => {
    const blob = new Blob([result.csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "data.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <label className="text-xs font-medium text-[var(--color-text-secondary)]">JSON Array</label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={10}
            className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-4 font-mono text-xs leading-relaxed text-[var(--color-text-primary)] outline-none"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-medium text-[var(--color-text-secondary)]">CSV Output</label>
          <textarea
            readOnly
            value={result.error ? `Error: ${result.error}` : result.csv}
            rows={10}
            className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4 font-mono text-xs leading-relaxed text-[var(--color-text-primary)] outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={copyCsv}
          disabled={!result.csv}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--color-accent-brand)] px-4 py-2 text-xs font-medium text-white disabled:opacity-50"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy CSV"}
        </button>
        <button
          type="button"
          onClick={downloadCsv}
          disabled={!result.csv}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-4 py-2 text-xs font-medium text-[var(--color-text-primary)] disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" />
          Download .csv
        </button>
      </div>
    </div>
  );
}
