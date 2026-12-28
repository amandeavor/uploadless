import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, Copy, Download, ShieldCheck, Trash2, Upload } from "lucide-react";
import { Link } from "react-router-dom";
import { SeoHead } from "@/components/seo/SeoHead";
import { buildBrandPalette, contrastRatio, toSlug } from "@/lib/phase2Engines";
import { cn } from "@/lib/utils";
import { useToastStore } from "@/stores/toastStore";

type OutputFormat = "image/webp" | "image/jpeg" | "image/png";
type ActivePipeline = "image" | "text" | "brand" | "pdf";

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

function toBase64Utf8(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

function wcagBadge(ratio: number | null): string {
  if (ratio === null) return "—";
  if (ratio >= 7) return `${ratio.toFixed(1)}:1 AAA`;
  if (ratio >= 4.5) return `${ratio.toFixed(1)}:1 AA`;
  if (ratio >= 3) return `${ratio.toFixed(1)}:1 AA Large`;
  return `${ratio.toFixed(1)}:1 Low`;
}

export function WorkflowsPage() {
  const [activePipeline, setActivePipeline] = useState<ActivePipeline>("image");
  const notify = useToastStore((state) => state.notify);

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
      notify("Pipeline complete — EXIF stripped");
    } catch (err) {
      setImageError(err instanceof Error ? err.message : "Could not process this image.");
    } finally {
      setProcessing(false);
    }
  };

  // ─── Text & Dev Inspector Pipeline ──────────────────
  const [text, setText] = useState('{"app":"Uploadless","local":true,"tools":120}');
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

  // ─── Brand Token Kit Pipeline ───────────────────────
  const [brandHex, setBrandHex] = useState("#b64e32");
  const brandPalette = useMemo(() => buildBrandPalette(brandHex), [brandHex]);
  const brandCss = useMemo(
    () =>
      `:root {\n${brandPalette.map((s) => `  ${s.token}: ${s.hex}; /* ${s.label} */`).join("\n")}\n}`,
    [brandPalette],
  );

  // ─── PDF Prep Pipeline ──────────────────────────────
  const [pdfFiles, setPdfFiles] = useState<File[]>([]);
  const [pdfRotation, setPdfRotation] = useState<0 | 90 | 180 | 270>(0);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [pdfOutput, setPdfOutput] = useState<{ url: string; bytes: number; pages: number } | null>(
    null,
  );

  useEffect(() => {
    return () => {
      if (pdfOutput?.url) URL.revokeObjectURL(pdfOutput.url);
    };
  }, [pdfOutput?.url]);

  const runPdfPipeline = async () => {
    if (pdfFiles.length === 0) return;
    setPdfBusy(true);
    setPdfError(null);
    try {
      const { PDFDocument, degrees } = await import("pdf-lib");
      const merged = await PDFDocument.create();
      for (const file of pdfFiles) {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
        const copied = await merged.copyPages(doc, doc.getPageIndices());
        for (const page of copied) {
          if (pdfRotation !== 0) {
            const current = page.getRotation().angle;
            page.setRotation(degrees((current + pdfRotation) % 360));
          }
          merged.addPage(page);
        }
      }
      const saved = await merged.save();
      if (pdfOutput?.url) URL.revokeObjectURL(pdfOutput.url);
      const blob = new Blob([saved as BlobPart], { type: "application/pdf" });
      setPdfOutput({
        url: URL.createObjectURL(blob),
        bytes: blob.size,
        pages: merged.getPageCount(),
      });
      notify(`Merged ${merged.getPageCount()} pages locally`);
    } catch (err) {
      setPdfError(
        err instanceof Error
          ? err.message
          : "Could not process PDFs. Check if any file is password-protected.",
      );
    } finally {
      setPdfBusy(false);
    }
  };

  const copy = (value: string, id: string, label = "Copied to clipboard") => {
    if (!value) return;
    void navigator.clipboard.writeText(value).catch(() => {});
    setCopiedId(id);
    notify(label);
    window.setTimeout(() => setCopiedId(null), 1400);
  };

  const savedPct =
    sourceFile && result
      ? ((sourceFile.size - result.bytes) / sourceFile.size) * 100
      : 0;

  return (
    <>
      <SeoHead
        metadata={{
          title: "Local Workflows — Chain Browser Tools | Uploadless",
          description:
            "Run multi-step image optimization (resize, convert, compress, strip EXIF), text/JSON transforms, and brand token contrast checks completely offline.",
          keywords: [
            "Uploadless",
            "local workflows",
            "tool chaining",
            "batch image optimizer",
            "strip exif offline",
            "wcag palette generator",
          ],
          path: "/workflows",
        }}
      />

      <div className="mx-auto max-w-6xl px-5 pb-16 pt-10 sm:px-8 sm:pb-24 sm:pt-14 lg:px-10">
        {/* Editorial Header — matches HomePage & ToolsPage */}
        <header>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
            Workflows · 4 Local Pipelines ·{" "}
            <span className="text-[var(--color-sage)]">Zero Uploads</span>
          </p>

          <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="home-hero-serif text-balance text-4xl font-medium leading-[1.04] tracking-[-0.025em] text-[var(--color-text-primary)] sm:text-5xl lg:text-6xl">
                Chain tools,{" "}
                <em className="italic text-[var(--color-accent-brand)]">in one pass.</em>
              </h1>
              <p className="mt-4 max-w-xl text-pretty text-[15px] leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
                Skip hopping between tabs. Run common multi-step image, data, and design token
                workflows directly inside your browser.
              </p>
            </div>

            <Link
              to="/tools"
              className="group inline-flex h-11 shrink-0 items-center gap-1.5 text-sm font-semibold text-[var(--color-text-primary)] transition-colors hover:text-[var(--color-accent-brand)]"
            >
              Browse full index
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* Underline tabs */}
          <div className="mt-9 border-b border-[var(--color-border-primary)]">
            <div
              role="tablist"
              aria-label="Choose a local workflow"
              className="flex items-center gap-2 overflow-x-auto pb-px"
            >
              {[
                { id: "image" as const, num: "01", label: "Image Publish" },
                { id: "text" as const, num: "02", label: "Text & Dev Inspector" },
                { id: "brand" as const, num: "03", label: "Brand Token Kit" },
                { id: "pdf" as const, num: "04", label: "PDF Prep" },
              ].map((tab) => {
                const isSelected = activePipeline === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActivePipeline(tab.id)}
                    className={cn(
                      "shrink-0 border-b-2 px-3 py-2.5 text-[13px] font-semibold transition-colors",
                      isSelected
                        ? "border-[var(--color-accent-brand)] text-[var(--color-text-primary)]"
                        : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]",
                    )}
                  >
                    <span className="mr-2 font-mono text-[10px] opacity-70">{tab.num}</span>
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        {/* 01 · Image Publish Pipeline */}
        {activePipeline === "image" ? (
          <section className="mt-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="home-hero-serif text-2xl font-medium tracking-[-0.02em] text-[var(--color-text-primary)] sm:text-[1.75rem]">
                  Resize, convert, compress &amp; strip EXIF.
                </h2>
                <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                  Re-encoded locally through HTML Canvas so camera metadata and GPS tags are removed automatically.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--color-sage)]">
                <ShieldCheck className="h-3.5 w-3.5" />
                On-device canvas
              </span>
            </div>

            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-border-primary)] lg:grid-cols-12">
              <div className="space-y-5 bg-[var(--color-bg-card)] p-6 lg:col-span-6">
                <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--color-border-hover)] bg-[var(--color-bg-primary)] px-5 py-9 text-center transition-colors hover:border-[var(--color-accent-brand)]/60">
                  <Upload className="h-5 w-5 text-[var(--color-accent-brand)]" />
                  <span className="text-sm font-medium text-[var(--color-text-primary)]">
                    {sourceFile ? sourceFile.name : "Select a local image"}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--color-text-muted)]">
                    {sourceFile ? formatBytes(sourceFile.size) : "PNG, JPG, WebP, GIF · Never uploaded"}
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

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <label className="space-y-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
                    Max width (px)
                    <input
                      type="number"
                      min="64"
                      max="8000"
                      value={maxWidth}
                      onChange={(e) => setMaxWidth(e.target.value)}
                      className="h-10 w-full rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 font-mono text-xs text-[var(--color-text-primary)] outline-none focus:border-[var(--color-border-hover)]"
                    />
                  </label>

                  <label className="space-y-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
                    Format
                    <select
                      value={format}
                      onChange={(e) => setFormat(e.target.value as OutputFormat)}
                      className="h-10 w-full rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 font-mono text-xs text-[var(--color-text-primary)] outline-none focus:border-[var(--color-border-hover)]"
                    >
                      <option value="image/webp">WebP</option>
                      <option value="image/jpeg">JPG</option>
                      <option value="image/png">PNG</option>
                    </select>
                  </label>

                  <label className="space-y-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
                    Quality ({quality}%)
                    <input
                      type="range"
                      min="40"
                      max="98"
                      value={quality}
                      disabled={format === "image/png"}
                      onChange={(e) => setQuality(Number(e.target.value))}
                      className="mt-3 w-full accent-[var(--color-accent-brand)] disabled:opacity-40"
                    />
                  </label>
                </div>

                <button
                  type="button"
                  disabled={!sourceFile || processing}
                  onClick={() => void runImagePipeline()}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-accent-brand)] px-5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-45"
                >
                  {processing ? "Processing locally..." : "Run pipeline"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>

                {imageError ? <p className="text-xs text-red-400">{imageError}</p> : null}
              </div>

              <div className="flex flex-col justify-center bg-[var(--color-bg-primary)] p-6 lg:col-span-6">
                {result && sourceFile ? (
                  <div className="space-y-4">
                    <img
                      src={result.url}
                      alt={result.filename}
                      className="max-h-56 w-full rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] object-contain"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border-primary)] pt-3 text-xs">
                      <span className="font-mono text-[var(--color-text-secondary)]">
                        {formatBytes(sourceFile.size)} →{" "}
                        <strong className="text-[var(--color-text-primary)]">
                          {formatBytes(result.bytes)}
                        </strong>
                      </span>
                      <span className="font-mono font-semibold text-[var(--color-sage)]">
                        {savedPct >= 0
                          ? `-${savedPct.toFixed(1)}%`
                          : `+${Math.abs(savedPct).toFixed(1)}%`}
                      </span>
                      <span className="font-mono text-[var(--color-text-muted)]">
                        {result.width}×{result.height}
                      </span>
                    </div>
                    <a
                      href={result.url}
                      download={result.filename}
                      onClick={() => notify(`Downloading ${result.filename}`)}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[var(--color-border-hover)] bg-[var(--color-bg-card)] px-4 text-xs font-semibold text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-accent-brand)]/55"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download {result.filename}
                    </a>
                  </div>
                ) : (
                  <div className="py-10 text-center">
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                      Output preview
                    </p>
                    <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
                      Choose an image and run the pipeline to inspect your clean export.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>
        ) : null}

        {/* 02 · Text & Dev Inspector */}
        {activePipeline === "text" ? (
          <section className="mt-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="home-hero-serif text-2xl font-medium tracking-[-0.02em] text-[var(--color-text-primary)] sm:text-[1.75rem]">
                  Inspect JSON, slug, Base64, URL &amp; SHA-256.
                </h2>
                <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                  Paste any text, heading, or API payload to compute every output simultaneously on your device.
                </p>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                {textOutputs.bytes} B · {textOutputs.words} words ·{" "}
                <span className={textOutputs.formattedJson ? "text-[var(--color-sage)]" : ""}>
                  {textOutputs.jsonStatus}
                </span>
              </span>
            </div>

            <div className="overflow-hidden rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)]">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={4}
                aria-label="Input text or JSON payload"
                placeholder="Paste text, a heading, or JSON payload..."
                className="w-full resize-y border-b border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-5 font-mono text-xs leading-relaxed text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-muted)]"
              />

              <div className="grid grid-cols-1 gap-px bg-[var(--color-border-primary)] md:grid-cols-2">
                {[
                  { id: "slug", label: "URL Slug", value: textOutputs.slug || "—" },
                  { id: "sha256", label: "SHA-256 Digest", value: sha256 || "—" },
                  { id: "base64", label: "Base64", value: textOutputs.base64 || "—" },
                  { id: "url", label: "URL Encoded", value: textOutputs.urlEncoded || "—" },
                ].map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 bg-[var(--color-bg-card)] p-5"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                        {item.label}
                      </p>
                      <p className="mt-1.5 break-all font-mono text-xs leading-relaxed text-[var(--color-text-primary)]">
                        {item.value}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copy(item.value, item.id, `${item.label} copied`)}
                      aria-label={`Copy ${item.label}`}
                      className="shrink-0 rounded-lg border border-[var(--color-border-primary)] p-2 text-[var(--color-text-muted)] transition-colors hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-primary)]"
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
                <div className="border-t border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-5">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--color-sage)]">
                      Formatted JSON
                    </p>
                    <button
                      type="button"
                      onClick={() => copy(textOutputs.formattedJson, "json", "Formatted JSON copied")}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-primary)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                    >
                      {copiedId === "json" ? (
                        <Check className="h-3 w-3 text-[var(--color-sage)]" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      {copiedId === "json" ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-[var(--color-text-primary)]">
                    {textOutputs.formattedJson}
                  </pre>
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {/* 03 · Brand Token Kit */}
        {activePipeline === "brand" ? (
          <section className="mt-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="home-hero-serif text-2xl font-medium tracking-[-0.02em] text-[var(--color-text-primary)] sm:text-[1.75rem]">
                  Base color → palette → WCAG contrast → CSS tokens.
                </h2>
                <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                  Pick a brand color to generate a 5-step scale and verify readability on both dark obsidian and parchment.
                </p>
              </div>
              <label className="flex h-10 items-center gap-3 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-3 text-xs text-[var(--color-text-secondary)]">
                Base
                <input
                  type="color"
                  aria-label="Pick base brand color"
                  value={/^#[0-9a-fA-F]{6}$/.test(brandHex) ? brandHex : "#b64e32"}
                  onChange={(e) => setBrandHex(e.target.value)}
                  className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent"
                />
                <input
                  type="text"
                  aria-label="Base brand hex code"
                  value={brandHex}
                  onChange={(e) => setBrandHex(e.target.value)}
                  className="w-20 bg-transparent font-mono text-xs text-[var(--color-text-primary)] outline-none"
                />
              </label>
            </div>

            <div className="overflow-hidden rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)]">
              <div className="grid grid-cols-1 gap-px bg-[var(--color-border-primary)] sm:grid-cols-5">
                {brandPalette.map((swatch) => {
                  const onDark = contrastRatio(swatch.hex, "#0c0c0b");
                  const onLight = contrastRatio(swatch.hex, "#f5f2eb");
                  return (
                    <button
                      key={swatch.token}
                      type="button"
                      onClick={() => copy(swatch.hex, swatch.token, `${swatch.hex.toUpperCase()} copied`)}
                      className="flex flex-col bg-[var(--color-bg-card)] text-left transition-colors hover:bg-[var(--color-bg-primary)]"
                    >
                      <div className="h-24 w-full" style={{ backgroundColor: swatch.hex }} />
                      <div className="space-y-1.5 p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                            {swatch.label}
                          </span>
                          <span className="font-mono text-xs font-semibold text-[var(--color-text-primary)]">
                            {swatch.hex.toUpperCase()}
                          </span>
                        </div>
                        <p className="font-mono text-[10px] text-[var(--color-text-secondary)]">
                          Dark: {wcagBadge(onDark)}
                        </p>
                        <p className="font-mono text-[10px] text-[var(--color-text-secondary)]">
                          Light: {wcagBadge(onLight)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-5">
                <div className="mb-2 flex items-center justify-between">
                  <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--color-accent-brand)]">
                    CSS Variables
                  </p>
                  <button
                    type="button"
                    onClick={() => copy(brandCss, "brand-css", "CSS variables copied")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-primary)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                  >
                    {copiedId === "brand-css" ? (
                      <Check className="h-3 w-3 text-[var(--color-sage)]" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    {copiedId === "brand-css" ? "Copied" : "Copy CSS"}
                  </button>
                </div>
                <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-[var(--color-text-primary)]">
                  {brandCss}
                </pre>
              </div>
            </div>
          </section>
        ) : null}

        {/* 04 · PDF Prep Pipeline */}
        {activePipeline === "pdf" ? (
          <section className="mt-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="home-hero-serif text-2xl font-medium tracking-[-0.02em] text-[var(--color-text-primary)] sm:text-[1.75rem]">
                  Merge &amp; rotate PDFs in one pass.
                </h2>
                <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                  Combine multiple PDFs, apply optional page rotation, and export cleanly using client-side pdf-lib.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--color-sage)]">
                <ShieldCheck className="h-3.5 w-3.5" />
                On-device pdf-lib
              </span>
            </div>

            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-border-primary)] lg:grid-cols-12">
              <div className="space-y-4 bg-[var(--color-bg-card)] p-6 lg:col-span-6">
                <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--color-border-hover)] bg-[var(--color-bg-primary)] px-5 py-8 text-center transition-colors hover:border-[var(--color-accent-brand)]/60">
                  <Upload className="h-5 w-5 text-[var(--color-accent-brand)]" />
                  <span className="text-sm font-medium text-[var(--color-text-primary)]">
                    Add PDF files
                  </span>
                  <span className="font-mono text-[11px] text-[var(--color-text-muted)]">
                    Select one or more .pdf files · Never uploaded
                  </span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    multiple
                    onChange={(e) => {
                      const incoming = Array.from(e.target.files ?? []);
                      if (incoming.length > 0) {
                        setPdfFiles((prev) => [...prev, ...incoming]);
                        setPdfOutput(null);
                        setPdfError(null);
                      }
                      e.target.value = "";
                    }}
                    className="sr-only"
                  />
                </label>

                {pdfFiles.length > 0 ? (
                  <ul className="divide-y divide-[var(--color-border-primary)] rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)]">
                    {pdfFiles.map((file, idx) => (
                      <li key={`${file.name}-${idx}`} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
                        <span className="truncate text-[var(--color-text-primary)]">{file.name}</span>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="font-mono text-[11px] text-[var(--color-text-muted)]">
                            {formatBytes(file.size)}
                          </span>
                          <button
                            type="button"
                            aria-label={`Remove ${file.name}`}
                            onClick={() => {
                              setPdfFiles((prev) => prev.filter((_, i) => i !== idx));
                              setPdfOutput(null);
                            }}
                            className="rounded p-1 text-[var(--color-text-muted)] hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : null}

                <div className="flex flex-wrap items-center gap-2">
                  <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                    Rotate pages
                  </span>
                  {([0, 90, 180, 270] as const).map((deg) => (
                    <button
                      key={deg}
                      type="button"
                      onClick={() => setPdfRotation(deg)}
                      className={`rounded-lg px-3 py-1.5 font-mono text-xs ${
                        pdfRotation === deg
                          ? "bg-[var(--color-accent-brand)] text-white"
                          : "border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] text-[var(--color-text-secondary)]"
                      }`}
                    >
                      {deg}°
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={pdfFiles.length === 0 || pdfBusy}
                  onClick={() => void runPdfPipeline()}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-accent-brand)] px-5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-45"
                >
                  {pdfBusy ? "Merging locally..." : `Merge & export ${pdfFiles.length || ""} PDF`}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>

                {pdfError ? <p className="text-xs text-red-400">{pdfError}</p> : null}
              </div>

              <div className="flex flex-col justify-center bg-[var(--color-bg-primary)] p-6 lg:col-span-6">
                {pdfOutput ? (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-sage)]">
                        Ready to download
                      </p>
                      <p className="mt-2 font-mono text-2xl font-bold text-[var(--color-text-primary)]">
                        {pdfOutput.pages} pages
                      </p>
                      <p className="mt-1 font-mono text-xs text-[var(--color-text-secondary)]">
                        {formatBytes(pdfOutput.bytes)} · rotation {pdfRotation}°
                      </p>
                    </div>
                    <a
                      href={pdfOutput.url}
                      download="uploadless-merged.pdf"
                      onClick={() => notify("Downloading uploadless-merged.pdf")}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[var(--color-border-hover)] bg-[var(--color-bg-card)] px-4 text-xs font-semibold text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-accent-brand)]/55"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download uploadless-merged.pdf
                    </a>
                  </div>
                ) : (
                  <div className="py-10 text-center">
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                      Output summary
                    </p>
                    <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
                      Add one or more PDFs and run the pipeline to merge and rotate locally.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>
        ) : null}
      </div>
    </>
  );
}
