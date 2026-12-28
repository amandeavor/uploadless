import { useMemo, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";

function renderInline(text: string): ReactNode[] {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith("`") && tok.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded bg-[var(--color-bg-primary)] px-1.5 py-0.5 font-mono text-[0.9em] text-[var(--color-accent-brand)]"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    if (tok.startsWith("**") && tok.endsWith("**")) {
      return <strong key={i} className="font-semibold text-[var(--color-text-primary)]">{tok.slice(2, -2)}</strong>;
    }
    if (tok.startsWith("*") && tok.endsWith("*")) {
      return <em key={i} className="italic">{tok.slice(1, -1)}</em>;
    }
    return tok;
  });
}

function parseBlocks(markdown: string): ReactNode[] {
  const lines = markdown.split(/\r?\n/);
  const out: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim().startsWith("```")) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      out.push(
        <pre
          key={`code-${i}`}
          className="overflow-x-auto rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-4 font-mono text-xs text-[var(--color-text-primary)]"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    if (line.startsWith("### ")) {
      out.push(<h3 key={i} className="home-section-serif text-xl font-medium text-[var(--color-text-primary)]">{renderInline(line.slice(4))}</h3>);
    } else if (line.startsWith("## ")) {
      out.push(<h2 key={i} className="home-section-serif text-2xl font-medium text-[var(--color-text-primary)]">{renderInline(line.slice(3))}</h2>);
    } else if (line.startsWith("# ")) {
      out.push(<h1 key={i} className="home-hero-serif text-3xl font-medium text-[var(--color-text-primary)]">{renderInline(line.slice(2))}</h1>);
    } else if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^[-*]\s+/, ""));
        i += 1;
      }
      out.push(
        <ul key={`ul-${i}`} className="list-disc space-y-1 pl-5 text-sm text-[var(--color-text-secondary)]">
          {items.map((item, idx) => <li key={idx}>{renderInline(item)}</li>)}
        </ul>,
      );
      continue;
    } else if (line.startsWith("> ")) {
      out.push(
        <blockquote key={i} className="border-l-2 border-[var(--color-accent-brand)] pl-4 text-sm italic text-[var(--color-text-secondary)]">
          {renderInline(line.slice(2))}
        </blockquote>,
      );
    } else if (line.trim() === "---") {
      out.push(<hr key={i} className="border-[var(--color-border-primary)]" />);
    } else if (line.trim()) {
      out.push(<p key={i} className="text-sm leading-relaxed text-[var(--color-text-secondary)]">{renderInline(line)}</p>);
    }
    i += 1;
  }

  return out;
}

const SAMPLE_MD = `# Uploadless Notes

Write **bold**, *italic*, or \`inline code\` and see a live preview right beside it.

## Why local-first?
- Zero server uploads
- Instant response times
- Works cleanly offline

> Safe rendering: no HTML injection, pure React elements.
`;

export default function MarkdownPreviewer() {
  const [markdown, setMarkdown] = useState(SAMPLE_MD);
  const [copied, setCopied] = useState(false);

  const rendered = useMemo(() => parseBlocks(markdown), [markdown]);

  function copy() {
    navigator.clipboard.writeText(markdown).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-[var(--color-text-secondary)]">Markdown</label>
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[var(--color-sage)]" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <textarea
          value={markdown}
          onChange={(e) => setMarkdown(e.target.value)}
          rows={18}
          className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-4 font-mono text-xs leading-relaxed text-[var(--color-text-primary)] outline-none"
        />
      </div>

      <div className="space-y-2">
        <span className="block text-xs font-medium text-[var(--color-text-secondary)]">Preview</span>
        <div className="min-h-[380px] space-y-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-6">
          {rendered}
        </div>
      </div>
    </div>
  );
}
