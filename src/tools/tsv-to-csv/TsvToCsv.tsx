import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";

function parseDelimited(input: string, delim: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    const next = input[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') { cell += '"'; i += 1; }
      else if (ch === '"') inQuotes = false;
      else cell += ch;
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delim) {
      row.push(cell); cell = "";
    } else if (ch === "\n" || (ch === "\r" && next === "\n")) {
      row.push(cell);
      rows.push(row);
      row = []; cell = "";
      if (ch === "\r") i += 1;
    } else {
      cell += ch;
    }
  }
  row.push(cell);
  if (row.some((v) => v.length > 0)) rows.push(row);
  return rows;
}

function escapeCell(value: string, delim: string): string {
  if (value.includes('"') || value.includes(delim) || value.includes("\n") || value.includes("\r")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export default function TsvToCsv() {
  const [mode, setMode] = useState<"tsv-to-csv" | "csv-to-tsv">("tsv-to-csv");
  const [input, setInput] = useState("name\tcity\trole\nAman\tDehradun\tBuilder\nMaya\tPune\tDesigner");
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    if (!input.trim()) return "";
    const fromDelim = mode === "tsv-to-csv" ? "\t" : ",";
    const toDelim = mode === "tsv-to-csv" ? "," : "\t";
    return parseDelimited(input, fromDelim)
      .map((row) => row.map((cell) => escapeCell(cell, toDelim)).join(toDelim))
      .join("\n");
  }, [input, mode]);

  function copy() {
    if (!output) return;
    navigator.clipboard.writeText(output).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  return (
    <div className="space-y-5">
      <div className="inline-flex rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-1">
        {(["tsv-to-csv", "csv-to-tsv"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setMode(m);
              if (output) setInput(output);
            }}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
              mode === m
                ? "bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]"
                : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
            }`}
          >
            {m === "tsv-to-csv" ? "TSV → CSV" : "CSV → TSV"}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="space-y-2">
          <label className="text-xs font-medium text-[var(--color-text-secondary)]">
            {mode === "tsv-to-csv" ? "TSV Input" : "CSV Input"}
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={12}
            className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-4 font-mono text-xs text-[var(--color-text-primary)] outline-none"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-[var(--color-text-secondary)]">
              {mode === "tsv-to-csv" ? "CSV Output" : "TSV Output"}
            </label>
            <button
              type="button"
              onClick={copy}
              disabled={!output}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] disabled:opacity-40"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[var(--color-sage)]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <textarea
            value={output}
            readOnly
            rows={12}
            className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4 font-mono text-xs text-[var(--color-text-primary)] outline-none"
          />
        </div>
      </div>
    </div>
  );
}
