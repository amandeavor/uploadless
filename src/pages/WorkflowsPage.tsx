import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, Copy, Download, ShieldCheck, Upload, Workflow } from "lucide-react";
import { Link } from "react-router-dom";
import { SeoHead } from "@/components/seo/SeoHead";

type OutputFormat = "image/webp" | "image/jpeg" | "image/png";

const FORMAT_EXT: Record<OutputFormat, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function toBase64Utf8(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

export function WorkflowsPage() {
  // ─── Image Publish Pipeline ─────────────────────────
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [maxWidth, setMaxWidth] = useState("1600");
  const [format, setFormat] = useState<OutputFormat>("image/webp");
  const [quality, setQuality] = useState(82);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<{
    url: string;
    bytes: number;
    width: number;
    height: number;
    filename: string;
  } | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [result?.url]);

  const runImagePipeline = async () => {
    if (!sourceFile) return;
    setProcessing(true);
    setImageError(null);
    try {
      const bitmap = await createImageBitmap(sourceFile);
      const targetMax = Number(maxWidth);
      const scale =
        Number.isFinite(targetMax) && targetMax > 0 && bitmap.width > targetMax
          ? targetMax / bitmap.width
          : 1;
      const width = Math.max(1, Math.round(bitmap.width * scale));
      const height = Math.max(1, Math.round(bitmap.height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable in this browser.");
      if (format === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
      }
      ctx.drawImage(bitmap, 0, 0, width, height);
      bitmap.close();

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, format, format === "image/png" ? undefined : quality / 100),
      );
      if (!blob) throw new Error("Image encoding failed.");

      if (result?.url) URL.revokeObjectURL(result.url);
      const baseName = sourceFile.name.replace(/\.[^.]+$/, "");
      setResult({
        url: URL.createObjectURL(blob),
        bytes: blob.size,
        width,
        height,
        filename: `${baseName}-clean.${FORMAT_EXT[format]}`,
      });
    } catch (err) {
      setImageError(err instanceof Error ? err.message : "Could not process this image.");
    } finally {
      setProcessing(false);
    }
  };

  // ─── Text & Dev Inspector Pipeline ──────────────────
  const [text, setText] = useState('{"app":"Uploadless","local":true,"tools":108}');
  const [sha256, setSha256] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const hash = async () => {
      try {
        const bytes = new TextEncoder().encode(text);
        const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
        const hex = Array.from(digest, (b) => b.toString(16).padStart(2, "0")).join("");
        if (active) setSha256(hex);
      } catch {
        if (active) setSha256("Unavailable");
      }
    };
    void hash();
    return () => {
      active = false;
    };
  }, [text]);

  const textOutputs = useMemo(() => {
    const bytes = new TextEncoder().encode(text).length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    let jsonStatus = "Plain text";
    let formattedJson = "";
    try {
      const parsed: unknown = JSON.parse(text);
      formattedJson = JSON.stringify(parsed, null, 2);
      jsonStatus = "Valid JSON";
    } catch {
      jsonStatus = "Not JSON";
    }
    return {
      bytes,
      words,
      slug: toSlug(text),
      base64: text ? toBase64Utf8(text) : "",
      urlEncoded: text ? encodeURIComponent(text) : "",
      jsonStatus,
      formattedJson,
    };
  }, [text]);

  const copy = (value: string, id: string) => {
    if (!value) return;
    void navigator.clipboard.writeText(value);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1400);
  };

  const savedPct =
    sourceFile && result
      ? ((sourceFile.size - result.bytes) / sourceFile.size) * 100
      : 0;

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:px-10">
      <SeoHead
        metadata={{
          title: "Local Workflows — Chain Browser Tools in One Click | Uploadless",
          description:
            "Run multi-step image optimization (resize, convert, compress, strip EXIF) and text/JSON transforms together completely offline in your browser.",
          keywords: [
            "Uploadless",
            "local workflows",
            "tool chaining",
            "batch image optimizer",
            "strip exif online offline",
            "json base64 sha256",
          ],
          path: "/workflows",
        }}
      />

      <header className="mb-10 max-w-2xl space-y-3">
        <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-brand)]">
          <Workflow className="h-3.5 w-3.5" />
          One-Click Pipelines
        </p>
        <h1 className="font-serif text-4xl font-semibold tracking-tight text-[var(--color-text-primary)] sm:text-5xl">
          Chain local tools together.
        </h1>
        <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
          Skip hopping between tabs. Run common multi-step workflows in a single pass—zero uploads, zero server queues.
        </p>
      </header>

      <div className="space-y-12">
        {/* Pipeline 1: Image Publish */}
        <section className="rounded-3xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-sage)]">
                01 · Image Publish Pipeline
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-[var(--color-text-primary)]">
                Resize → Convert → Compress → Strip EXIF
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-sage)]/30 bg-[var(--color-sage)]/10 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--color-sage)]">
              <ShieldCheck className="h-3.5 w-3.5" />
              On-Device Canvas
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-5 py-8 text-center transition-colors hover:border-[var(--color-accent-brand)]">
                <Upload className="h-5 w-5 text-[var(--color-accent-brand)]" />
                <span className="text-sm font-medium text-[var(--color-text-primary)]">
                  {sourceFile ? sourceFile.name : "Choose an image to run the full pipeline"}
                </span>
                <span className="font-mono text-[11px] text-[var(--color-text-muted)]">
                  {sourceFile ? formatBytes(sourceFile.size) : "PNG, JPG, WebP, GIF — never uploaded"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0] ?? null;
                    setSourceFile(f);
                    setResult(null);
                    setImageError(null);
                  }}
                  className="sr-only"
                />
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
                  Max Width (px)
                  <input
                    type="number"
                    min="64"
                    max="8000"
                    value={maxWidth}
                    onChange={(e) => setMaxWidth(e.target.value)}
                    className="w-full rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-input)] px-3 py-2 font-mono text-xs text-[var(--color-text-primary)] outline-none"
                  />
                </label>
                <label className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
                  Output Format
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value as OutputFormat)}
                    className="w-full rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-input)] px-3 py-2 font-mono text-xs text-[var(--color-text-primary)] outline-none"
                  >
                    <option value="image/webp">WebP (Smallest)</option>
                    <option value="image/jpeg">JPG</option>
                    <option value="image/png">PNG (Lossless)</option>
                  </select>
                </label>
                <label className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
                  Quality ({quality}%)
                  <input
                    type="range"
                    min="40"
                    max="98"
                    value={quality}
                    disabled={format === "image/png"}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="mt-2.5 w-full accent-[var(--color-accent-brand)] disabled:opacity-40"
                  />
                </label>
              </div>

              <button
                type="button"
                disabled={!sourceFile || processing}
                onClick={() => void runImagePipeline()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-accent-brand)] px-5 py-3 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-45"
              >
                {processing ? "Processing locally..." : "Run Pipeline (EXIF auto-stripped)"}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              {imageError ? <p className="text-xs text-red-400">{imageError}</p> : null}
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-5 lg:col-span-6">
              {result && sourceFile ? (
                <div className="space-y-4">
                  <img
                    src={result.url}
                    alt={result.filename}
                    className="max-h-52 w-full rounded-xl border border-[var(--color-border-primary)] object-contain"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-[var(--color-text-secondary)]">
                      {formatBytes(sourceFile.size)} → <strong className="text-[var(--color-text-primary)]">{formatBytes(result.bytes)}</strong>
                    </span>
                    <span className="font-mono font-semibold text-[var(--color-sage)]">
                      {savedPct >= 0 ? `-${savedPct.toFixed(1)}% smaller` : `+${Math.abs(savedPct).toFixed(1)}%`}
                    </span>
                    <span className="font-mono text-[var(--color-text-muted)]">
                      {result.width} × {result.height}
                    </span>
                  </div>
                  <a
                    href={result.url}
                    download={result.filename}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-4 py-2.5 text-xs font-semibold text-[var(--color-text-primary)]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download {result.filename}
                  </a>
                </div>
              ) : (
                <div className="my-auto py-8 text-center text-xs text-[var(--color-text-muted)]">
                  Drop an image and run the pipeline to preview your clean, metadata-free export.
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Pipeline 2: Text & Dev Inspector */}
        <section className="rounded-3xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-brand)]">
                02 · Text &amp; Dev Inspector
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-[var(--color-text-primary)]">
                JSON Validate → Slug → Base64 → URL → SHA-256
              </h2>
            </div>
            <span className="font-mono text-[11px] text-[var(--color-text-muted)]">
              {textOutputs.bytes} B · {textOutputs.words} words · {textOutputs.jsonStatus}
            </span>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            placeholder="Paste text, a heading, or JSON payload..."
            className="mb-5 w-full resize-y rounded-2xl border border-[var(--color-border-primary)] bg-[var(--color-bg-input)] p-4 font-mono text-xs leading-relaxed text-[var(--color-text-primary)] outline-none"
          />

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {[
              { id: "slug", label: "URL Slug", value: textOutputs.slug || "—" },
              { id: "sha256", label: "SHA-256 Hash", value: sha256 || "—" },
              { id: "base64", label: "Base64", value: textOutputs.base64 || "—" },
              { id: "url", label: "URL Encoded", value: textOutputs.urlEncoded || "—" },
            ].map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-4"
              >
                <div className="min-w-0">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                    {item.label}
                  </p>
                  <p className="mt-1 break-all font-mono text-xs text-[var(--color-text-primary)]">
                    {item.value}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copy(item.value, item.id)}
                  aria-label={`Copy ${item.label}`}
                  className="shrink-0 rounded-lg border border-[var(--color-border-primary)] p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                >
                  {copiedId === item.id ? (
                    <Check className="h-3.5 w-3.5 text-[var(--color-sage)]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            ))}
          </div>

          {textOutputs.formattedJson ? (
            <div className="mt-4 rounded-2xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-4">
              <div className="mb-2 flex items-center justify-between">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-sage)]">
                  Formatted JSON
                </p>
                <button
                  type="button"
                  onClick={() => copy(textOutputs.formattedJson, "json")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-primary)] px-2.5 py-1 text-[11px] text-[var(--color-text-secondary)]"
                >
                  {copiedId === "json" ? <Check className="h-3 w-3 text-[var(--color-sage)]" /> : <Copy className="h-3 w-3" />}
                  {copiedId === "json" ? "Copied" : "Copy"}
                </button>
              </div>
              <pre className="overflow-x-auto font-mono text-xs text-[var(--color-text-primary)]">
                {textOutputs.formattedJson}
              </pre>
            </div>
          ) : null}
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-border-primary)] pt-6 text-xs text-[var(--color-text-secondary)]">
          <span>Looking for a single focused utility?</span>
          <Link
            to="/tools"
            className="inline-flex items-center gap-1.5 font-medium text-[var(--color-accent-brand)] hover:underline"
          >
            Browse all 108 tools
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
