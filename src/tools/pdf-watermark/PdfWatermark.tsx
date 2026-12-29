import { useEffect, useState } from "react";
import { Download, Upload } from "lucide-react";

export default function PdfWatermark() {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("CONFIDENTIAL");
  const [opacity, setOpacity] = useState(22);
  const [fontSize, setFontSize] = useState(44);
  const [angle, setAngle] = useState(35);
  const [busy, setBusy] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
  }, [pdfUrl]);

  const stamp = async () => {
    if (!file || !text.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const { PDFDocument, StandardFonts, degrees, rgb } = await import("pdf-lib");
      const doc = await PDFDocument.load(await file.arrayBuffer());
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const label = text.trim();

      for (const page of doc.getPages()) {
        const { width, height } = page.getSize();
        const textWidth = font.widthOfTextAtSize(label, fontSize);
        page.drawText(label, {
          x: (width - textWidth * Math.cos((angle * Math.PI) / 180)) / 2,
          y: height / 2,
          size: fontSize,
          font,
          color: rgb(0.45, 0.42, 0.39),
          opacity: opacity / 100,
          rotate: degrees(angle),
        });
      }

      const bytes = await doc.save();
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
      setPdfUrl(URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" })));
    } catch {
      setError("Could not stamp this PDF. Verify it is not password-protected.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--color-border-hover)] bg-[var(--color-bg-card)] px-6 py-8 text-center hover:border-[var(--color-accent-brand)]/60">
        <Upload className="h-5 w-5 text-[var(--color-accent-brand)]" />
        <span className="text-sm font-medium text-[var(--color-text-primary)]">
          {file ? file.name : "Choose a PDF to watermark"}
        </span>
        <span className="font-mono text-[11px] text-[var(--color-text-muted)]">
          Stamped locally on every page via pdf-lib
        </span>
        <input
          type="file"
          accept="application/pdf,.pdf"
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            setPdfUrl(null);
            setError(null);
          }}
          className="sr-only"
        />
      </label>

      <div className="grid grid-cols-1 gap-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5 sm:grid-cols-2 lg:grid-cols-4">
        <label className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
          Watermark Text
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="h-10 w-full rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 font-mono text-xs text-[var(--color-text-primary)] outline-none"
          />
        </label>
        <label className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
          Opacity ({opacity}%)
          <input type="range" min="8" max="60" value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="mt-3 w-full accent-[var(--color-accent-brand)]" />
        </label>
        <label className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
          Font Size ({fontSize}px)
          <input type="range" min="18" max="80" value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="mt-3 w-full accent-[var(--color-accent-brand)]" />
        </label>
        <label className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
          Angle ({angle}°)
          <input type="range" min="-60" max="60" value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="mt-3 w-full accent-[var(--color-accent-brand)]" />
        </label>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={!file || !text.trim() || busy}
          onClick={() => void stamp()}
          className="h-10 rounded-lg bg-[var(--color-accent-brand)] px-5 text-xs font-semibold text-white disabled:opacity-45"
        >
          {busy ? "Stamping PDF..." : "Apply Watermark"}
        </button>
        {pdfUrl ? (
          <a
            href={pdfUrl}
            download={`watermarked-${file?.name || "document.pdf"}`}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--color-border-hover)] bg-[var(--color-bg-card)] px-4 text-xs font-semibold text-[var(--color-text-primary)]"
          >
            <Download className="h-3.5 w-3.5 text-[var(--color-sage)]" />
            Download PDF
          </a>
        ) : null}
      </div>
      {error ? <p className="text-xs text-red-400">{error}</p> : null}
    </div>
  );
}
