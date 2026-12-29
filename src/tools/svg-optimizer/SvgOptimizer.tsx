import { copyWithToast } from "@/lib/clipboard";
import { useMemo, useState } from "react";
import { Check, Copy, Download } from "lucide-react";

const SAMPLE_SVG = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Sample Uploadless mark -->
<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
  <metadata>Created locally</metadata>
  <rect width="120" height="120" rx="24" fill="#181715" />
  <path d="M36 32 v34 c0 14 12 24 26 24 h4 V70 h-4 c-4 0 -6 -2 -6 -6 V32 Z" fill="#f5f2eb" />
  <rect x="74" y="32" width="16" height="58" rx="4" fill="#d46a4a" />
</svg>`;

function optimizeSvg(raw: string, stripComments: boolean, stripMetadata: boolean, stripXmlDecl: boolean): string {
  let out = raw;
  if (stripXmlDecl) {
    out = out.replace(/<\?xml[\s\S]*?\?>/gi, "");
  }
  if (stripComments) {
    out = out.replace(/<!--[\s\S]*?-->/g, "");
  }
  if (stripMetadata) {
    out = out.replace(/<metadata[\s\S]*?<\/metadata>/gi, "");
    out = out.replace(/<title[\s\S]*?<\/title>/gi, "");
    out = out.replace(/<desc[\s\S]*?<\/desc>/gi, "");
  }
  out = out
    .replace(/>\s+</g, "><")
    .replace(/\s{2,}/g, " ")
    .replace(/\s*\/>/g, "/>")
    .trim();
  return out;
}

export default function SvgOptimizer() {
  const [input, setInput] = useState(SAMPLE_SVG);
  const [stripComments, setStripComments] = useState(true);
  const [stripMetadata, setStripMetadata] = useState(true);
  const [stripXmlDecl, setStripXmlDecl] = useState(true);
  const [copied, setCopied] = useState(false);

  const output = useMemo(
    () => optimizeSvg(input, stripComments, stripMetadata, stripXmlDecl),
    [input, stripComments, stripMetadata, stripXmlDecl],
  );

  const originalBytes = new TextEncoder().encode(input).length;
  const optimizedBytes = new TextEncoder().encode(output).length;
  const savings = originalBytes > 0 ? Math.max(0, ((originalBytes - optimizedBytes) / originalBytes) * 100) : 0;

  const handleCopy = () => {
    void copyWithToast(output);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = () => {
    const blob = new Blob([output], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "optimized.svg";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-4 py-3 text-xs text-[var(--color-text-secondary)]">
        <label className="flex cursor-pointer items-center gap-2">
          <input type="checkbox" checked={stripComments} onChange={(e) => setStripComments(e.target.checked)} />
          Strip comments
        </label>
        <label className="flex cursor-pointer items-center gap-2">
          <input type="checkbox" checked={stripMetadata} onChange={(e) => setStripMetadata(e.target.checked)} />
          Strip metadata / title / desc
        </label>
        <label className="flex cursor-pointer items-center gap-2">
          <input type="checkbox" checked={stripXmlDecl} onChange={(e) => setStripXmlDecl(e.target.checked)} />
          Strip XML declaration
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-[var(--color-text-secondary)]">
            <span>Input SVG</span>
            <span className="font-mono">{originalBytes} B</span>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={10}
            className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-4 font-mono text-xs leading-relaxed text-[var(--color-text-primary)] outline-none"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-[var(--color-text-secondary)]">
            <span>
              Optimized SVG{" "}
              <strong className="ml-1 font-mono text-[var(--color-sage)]">-{savings.toFixed(1)}%</strong>
            </span>
            <span className="font-mono">{optimizedBytes} B</span>
          </div>
          <textarea
            readOnly
            value={output}
            rows={10}
            className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4 font-mono text-xs leading-relaxed text-[var(--color-text-primary)] outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-accent-brand)] px-4 py-2 text-xs font-medium text-white"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy Optimized SVG"}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-4 py-2 text-xs font-medium text-[var(--color-text-primary)]"
        >
          <Download className="h-3.5 w-3.5" />
          Download .svg
        </button>
      </div>
    </div>
  );
}
