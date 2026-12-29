import { useEffect, useState } from "react";
import { Download, Trash2, Upload } from "lucide-react";

export default function ImagesToPdf() {
  const [files, setFiles] = useState<File[]>([]);
  const [pageSize, setPageSize] = useState<"a4" | "letter" | "fit">("a4");
  const [busy, setBusy] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
  }, [pdfUrl]);

  const compile = async () => {
    if (files.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.create();

      for (const file of files) {
        const bitmap = await createImageBitmap(file);
        const canvas = document.createElement("canvas");
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas unavailable.");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(bitmap, 0, 0);
        bitmap.close();

        const jpegBlob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/jpeg", 0.9),
        );
        if (!jpegBlob) throw new Error("Image conversion failed.");
        const embedded = await doc.embedJpg(await jpegBlob.arrayBuffer());

        if (pageSize === "fit") {
          const page = doc.addPage([embedded.width, embedded.height]);
          page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
        } else {
          const [pw, ph] = pageSize === "a4" ? [595.28, 841.89] : [612, 792];
          const margin = 28;
          const availW = pw - margin * 2;
          const availH = ph - margin * 2;
          const scale = Math.min(availW / embedded.width, availH / embedded.height);
          const drawW = embedded.width * scale;
          const drawH = embedded.height * scale;
          const page = doc.addPage([pw, ph]);
          page.drawImage(embedded, {
            x: (pw - drawW) / 2,
            y: (ph - drawH) / 2,
            width: drawW,
            height: drawH,
          });
        }
      }

      const bytes = await doc.save();
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
      setPdfUrl(URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" })));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not compile PDF.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--color-border-hover)] bg-[var(--color-bg-card)] px-6 py-9 text-center hover:border-[var(--color-accent-brand)]/60">
        <Upload className="h-5 w-5 text-[var(--color-accent-brand)]" />
        <span className="text-sm font-medium text-[var(--color-text-primary)]">
          Add images to compile into one PDF
        </span>
        <span className="font-mono text-[11px] text-[var(--color-text-muted)]">
          JPG, PNG, WebP · Processed locally with pdf-lib
        </span>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => {
            const incoming = Array.from(e.target.files ?? []);
            if (incoming.length > 0) {
              setFiles((prev) => [...prev, ...incoming]);
              setPdfUrl(null);
            }
            e.target.value = "";
          }}
          className="sr-only"
        />
      </label>

      {files.length > 0 ? (
        <div className="space-y-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
          <ul className="divide-y divide-[var(--color-border-primary)] rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)]">
            {files.map((f, idx) => (
              <li key={`${f.name}-${idx}`} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
                <span className="truncate text-[var(--color-text-primary)]">
                  {idx + 1}. {f.name}
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${f.name}`}
                  onClick={() => {
                    setFiles((prev) => prev.filter((_, i) => i !== idx));
                    setPdfUrl(null);
                  }}
                  className="rounded p-1 text-[var(--color-text-muted)] hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={pageSize}
              onChange={(e) => setPageSize(e.target.value as "a4" | "letter" | "fit")}
              className="h-10 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 font-mono text-xs text-[var(--color-text-primary)]"
            >
              <option value="a4">A4 Page</option>
              <option value="letter">US Letter</option>
              <option value="fit">Fit to Image</option>
            </select>

            <button
              type="button"
              disabled={busy}
              onClick={() => void compile()}
              className="h-10 rounded-lg bg-[var(--color-accent-brand)] px-5 text-xs font-semibold text-white disabled:opacity-50"
            >
              {busy ? "Building PDF..." : `Create PDF (${files.length} pages)`}
            </button>

            {pdfUrl ? (
              <a
                href={pdfUrl}
                download="images-to-pdf.pdf"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--color-border-hover)] bg-[var(--color-bg-primary)] px-4 text-xs font-semibold text-[var(--color-text-primary)]"
              >
                <Download className="h-3.5 w-3.5 text-[var(--color-sage)]" />
                Download PDF
              </a>
            ) : null}
          </div>
          {error ? <p className="text-xs text-red-400">{error}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
