import { copyWithToast } from "@/lib/clipboard";
import { useMemo, useState } from "react";
import { ArrowLeftRight, Check, Copy } from "lucide-react";

function toYaml(value: unknown, indent = 0): string {
  const pad = "  ".repeat(indent);
  if (value === null || value === undefined) return "null";
  if (typeof value === "boolean" || typeof value === "number") return String(value);
  if (typeof value === "string") {
    if (value === "" || /[:#\n{}[\],&*?|>!%@`"']|^\s|\s$/.test(value)) {
      return JSON.stringify(value);
    }
    return value;
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    return value
      .map((item) => {
        if (item !== null && typeof item === "object") {
          const nested = toYaml(item, indent + 1);
          return `${pad}- ${nested.trimStart()}`;
        }
        return `${pad}- ${toYaml(item, indent + 1)}`;
      })
      .join("\n");
  }
  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length === 0) return "{}";
  return entries
    .map(([k, v]) => {
      if (v !== null && typeof v === "object" && (!Array.isArray(v) || v.length > 0)) {
        return `${pad}${k}:\n${toYaml(v, indent + 1)}`;
      }
      return `${pad}${k}: ${toYaml(v, indent)}`;
    })
    .join("\n");
}

function parseScalar(raw: string): unknown {
  const s = raw.trim();
  if (s === "null" || s === "~") return null;
  if (s === "true") return true;
  if (s === "false") return false;
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  return s;
}

function fromSimpleYaml(yaml: string): Record<string, unknown> {
  const root: Record<string, unknown> = {};
  const lines = yaml.split(/\r?\n/);
  const stack: Array<{ indent: number; obj: Record<string, unknown> }> = [{ indent: -1, obj: root }];

  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const indent = line.search(/\S/);
    const trimmed = line.trim();
    const match = trimmed.match(/^([^:]+):(.*)$/);
    if (!match) continue;
    const key = match[1].trim();
    const rest = match[2].trim();

    while (stack.length > 1 && stack[stack.length - 1].indent >= indent) {
      stack.pop();
    }
    const parent = stack[stack.length - 1].obj;
    if (rest === "") {
      const child: Record<string, unknown> = {};
      parent[key] = child;
      stack.push({ indent, obj: child });
    } else {
      parent[key] = parseScalar(rest);
    }
  }
  return root;
}

const SAMPLE_JSON = `{
  "app": "Uploadless",
  "privacy": "zero-upload",
  "offline": true,
  "categories": 12,
  "maintainer": {
    "name": "Amandeavor",
    "url": "https://amandeavor.pages.dev/"
  }
}`;

export default function JsonToYaml() {
  const [mode, setMode] = useState<"json-to-yaml" | "yaml-to-json">("json-to-yaml");
  const [input, setInput] = useState(SAMPLE_JSON);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    try {
      if (mode === "json-to-yaml") {
        const parsed: unknown = JSON.parse(input);
        return { text: toYaml(parsed), error: null };
      }
      const parsed = fromSimpleYaml(input);
      return { text: JSON.stringify(parsed, null, 2), error: null };
    } catch (err) {
      return { text: "", error: err instanceof Error ? err.message : "Invalid input format." };
    }
  }, [input, mode]);

  const swap = () => {
    setMode((m) => (m === "json-to-yaml" ? "yaml-to-json" : "json-to-yaml"));
    if (!result.error && result.text) setInput(result.text);
  };

  const copyOutput = () => {
    void copyWithToast(result.text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={swap}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-4 py-1.5 text-xs font-medium text-[var(--color-text-primary)]"
        >
          <ArrowLeftRight className="h-3.5 w-3.5 text-[var(--color-accent-brand)]" />
          {mode === "json-to-yaml" ? "JSON → YAML" : "YAML → JSON"}
        </button>
        <button
          type="button"
          onClick={copyOutput}
          disabled={!result.text}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-accent-brand)] px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy Output"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={12}
          className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-4 font-mono text-xs leading-relaxed text-[var(--color-text-primary)] outline-none"
        />
        <textarea
          readOnly
          value={result.error ? `Error: ${result.error}` : result.text}
          rows={12}
          className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4 font-mono text-xs leading-relaxed text-[var(--color-text-primary)] outline-none"
        />
      </div>
    </div>
  );
}
