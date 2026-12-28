import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";

function capitalize(name: string): string {
  const clean = name.replace(/[^a-zA-Z0-9]+/g, " ").trim();
  if (!clean) return "Item";
  return clean
    .split(/\s+/)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join("");
}

function inferType(
  value: unknown,
  name: string,
  interfaces: string[],
  seen: Set<string>,
): string {
  if (value === null) return "null";
  if (Array.isArray(value)) {
    if (value.length === 0) return "unknown[]";
    const elementTypes = Array.from(
      new Set(value.map((item) => inferType(item, `${name}Item`, interfaces, seen))),
    );
    return elementTypes.length === 1 ? `${elementTypes[0]}[]` : `(${elementTypes.join(" | ")})[]`;
  }
  if (typeof value === "object") {
    const ifaceName = capitalize(name);
    if (!seen.has(ifaceName)) {
      seen.add(ifaceName);
      const lines = Object.entries(value as Record<string, unknown>).map(([k, v]) => {
        const safeKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
        return `  ${safeKey}: ${inferType(v, k, interfaces, seen)};`;
      });
      interfaces.push(`export interface ${ifaceName} {\n${lines.join("\n")}\n}`);
    }
    return ifaceName;
  }
  return typeof value;
}

export default function JsonToTypes() {
  const [rootName, setRootName] = useState("Root");
  const [input, setInput] = useState(
    '{\n  "id": 1,\n  "name": "Uploadless",\n  "localOnly": true,\n  "tags": ["pdf", "image"],\n  "meta": { "version": "1.0" }\n}',
  );
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    if (!input.trim()) return { output: "", error: null as string | null };
    try {
      const parsed = JSON.parse(input);
      const interfaces: string[] = [];
      const seen = new Set<string>();
      const rootType = inferType(parsed, rootName || "Root", interfaces, seen);
      const output =
        interfaces.length > 0
          ? interfaces.reverse().join("\n\n")
          : `export type ${capitalize(rootName || "Root")} = ${rootType};`;
      return { output, error: null };
    } catch (err) {
      return { output: "", error: err instanceof Error ? err.message : "Invalid JSON" };
    }
  }, [input, rootName]);

  function copy() {
    if (!result.output) return;
    navigator.clipboard.writeText(result.output).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-4 py-3">
        <label className="text-xs font-medium text-[var(--color-text-secondary)]" htmlFor="root-iface-name">
          Root Interface Name
        </label>
        <input
          id="root-iface-name"
          type="text"
          value={rootName}
          onChange={(e) => setRootName(e.target.value)}
          className="rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 py-1.5 font-mono text-xs text-[var(--color-text-primary)] outline-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="space-y-2">
          <label className="text-xs font-medium text-[var(--color-text-secondary)]">JSON Input</label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={14}
            className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-4 font-mono text-xs text-[var(--color-text-primary)] outline-none"
          />
          {result.error ? <p className="text-xs text-red-400">{result.error}</p> : null}
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-[var(--color-text-secondary)]">TypeScript Output</label>
            <button
              type="button"
              onClick={copy}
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
            rows={14}
            className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4 font-mono text-xs text-[var(--color-text-primary)] outline-none"
          />
        </div>
      </div>
    </div>
  );
}
