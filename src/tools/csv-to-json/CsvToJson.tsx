import { useMemo, useState } from "react";
import { ArrowLeftRight, Check, Copy } from "lucide-react";

function parseCsvRows(input: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    const next = input[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || (ch === "\r" && next === "\n")) {
      row.push(cell);
      if (row.some((v) => v.length > 0)) rows.push(row);
      row = [];
      cell = "";
      if (ch === "\r") i += 1;
    } else {
      cell += ch;
    }
  }
  row.push(cell);
  if (row.some((v) => v.length > 0)) rows.push(row);
  return rows;
}

function escapeCsvCell(value: unknown, delimiter: string): string {
  const str = value === null || value === undefined ? "" : String(value);
  if (str.includes('"') || str.includes(delimiter) || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function CsvToJson() {
  const [mode, setMode] = useState<"csv-to-json" | "json-to-csv">("csv-to-json");
  const [delimiter, setDelimiter] = useState(",");
  const [input, setInput] = useState("name,role,city\nAman,Builder,Dehradun\nMaya,Designer,Pune");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    if (!input.trim()) return { output: "", error: null as string | null };
    try {
      if (mode === "csv-to-json") {
        const rows = parseCsvRows(input, delimiter);
        if (rows.length < 2) return { output: "[]", error: null };
        const headers = rows[0];
        const data = rows.slice(1).map((r) => {
          const obj: Record<string, string> = {};
          headers.forEach((h, i) => {
            obj[h.trim() || `col_${i + 1}`] = (r[i] ?? "").trim();
          });
          return obj;
        });
        return { output: JSON.stringify(data, null, 2), error: null };
      }

      const parsed = JSON.parse(input);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        return { output: "", error: "JSON input must be a non-empty array of objects." };
      }
      const headers = Array.from(
        new Set(parsed.flatMap((row) => (row && typeof row === "object" ? Object.keys(row) : []))),
      );
      const lines = [
        headers.map((h) => escapeCsvCell(h, delimiter)).join(delimiter),
        ...parsed.map((row) =>
          headers
            .map((h) => escapeCsvCell((row as Record<string, unknown>)?.[h], delimiter))
            .join(delimiter),
        ),
      ];
      return { output: lines.join("\n"), error: null };
    } catch (err) {
      return {
        output: "",
        error: err instanceof Error ? err.message : "Could not convert input.",
      };
    }
  }, [input, mode, delimiter]);

  function copyOutput() {
    if (!result.output) return;
    navigator.clipboard.writeText(result.output).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-3">
        <div className="inline-flex rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-1">
          {(["csv-to-json", "json-to-csv"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                if (result.output && !result.error) setInput(result.output);
              }}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                mode === m
                  ? "bg-[var(--color-bg-card)] text-[var(--color-text-primary)]"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
              }`}
            >
              {m === "csv-to-json" ? "CSV → JSON" : "JSON → CSV"}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
          <span>Delimiter</span>
          <select
            value={delimiter}
            onChange={(e) => setDelimiter(e.target.value)}
            className="rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-2.5 py-1.5 text-xs text-[var(--color-text-primary)] outline-none"
          >
            <option value=",">Comma (,)</option>
            <option value=";">Semicolon (;)</option>
            <option value={"\t"}>Tab</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="space-y-2">
          <label className="text-xs font-medium text-[var(--color-text-secondary)]">
            {mode === "csv-to-json" ? "CSV Input" : "JSON Array Input"}
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={12}
            className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-4 font-mono text-xs leading-relaxed text-[var(--color-text-primary)] outline-none"
          />
          {result.error ? <p className="text-xs text-red-400">{result.error}</p> : null}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-[var(--color-text-secondary)]">
              {mode === "csv-to-json" ? "JSON Output" : "CSV Output"}
            </label>
            <button
              type="button"
              onClick={copyOutput}
              disabled={!result.output}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] disabled:opacity-40"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[var(--color-sage)]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <textarea
            value={result.output}
            readOnly
            rows={12}
            className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4 font-mono text-xs leading-relaxed text-[var(--color-text-primary)] outline-none"
          />
        </div>
      </div>

      <p className="inline-flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
        <ArrowLeftRight className="h-3.5 w-3.5" />
        Switching modes automatically converts your current output back if valid.
      </p>
    </div>
  );
}
