import { useEffect, useState } from "react";
import { Download, Trash2, Upload } from "lucide-react";

function fmt(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ZipCreator() {
  const [files, setFiles] = useState<File[]>([]);
  const [zipName, setZipName] = useState("uploadless-archive");
  const [busy, setBusy] = useState(false);
  const [zipUrl, setZipUrl] = useState<string | null>(null);
  const [zipBytes, setZipBytes] = useState(0);

  useEffect(() => {
    return () => {
      if (zipUrl) URL.revokeObjectURL(zipUrl);
    };
  }, [zipUrl]);

  const totalInput = files.reduce((sum, f) => sum + f.size, 0);

  const buildZip = async () => {
    if (files.length === 0) return;
    setBusy(true);
    try {
      const { default: JSZip } = await import("jszip");
      const zip = new JSZip();
      for (const file of files) {
        zip.file(file.name, await file.arrayBuffer());
      }
      const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE" });
      if (zipUrl) URL.revokeObjectURL(zipUrl);
      setZipUrl(URL.createObjectURL(blob));
      setZipBytes(blob.size);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--color-border-hover)] bg-[var(--color-bg-card)] px-6 py-9 text-center hover:border-[var(--color-accent-brand)]/60">
        <Upload className="h-5 w-5 text-[var(--color-accent-brand)]" />
        <span className="text-sm font-medium text-[var(--color-text-primary)]">
          Add files to archive locally
        </span>
        <span className="font-mono text-[11px] text-[var(--color-text-muted)]">
          Any file type · Compressed with JSZip in your browser
        </span>
        <input
          type="file"
          multiple
          onChange={(e) => {
            const incoming = Array.from(e.target.files ?? []);
            if (incoming.length > 0) {
              setFiles((prev) => [...prev, ...incoming]);
              setZipUrl(null);
            }
            e.target.value = "";
          }}
          className="sr-only"
        />
      </label>

      {files.length > 0 ? (
        <div className="space-y-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
              Archive name
              <input
                type="text"
                value={zipName}
                onChange={(e) => setZipName(e.target.value)}
                className="h-9 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 font-mono text-xs text-[var(--color-text-primary)] outline-none"
              />
            </label>
            <span className="font-mono text-xs text-[var(--color-text-muted)]">
              {files.length} files · {fmt(totalInput)}
            </span>
          </div>

          <ul className="divide-y divide-[var(--color-border-primary)] rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)]">
            {files.map((f, idx) => (
              <li key={`${f.name}-${idx}`} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
                <span className="truncate text-[var(--color-text-primary)]">{f.name}</span>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="font-mono text-[11px] text-[var(--color-text-muted)]">{fmt(f.size)}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${f.name}`}
                    onClick={() => {
                      setFiles((prev) => prev.filter((_, i) => i !== idx));
                      setZipUrl(null);
                    }}
                    className="rounded p-1 text-[var(--color-text-muted)] hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => void buildZip()}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--color-accent-brand)] px-5 text-xs font-semibold text-white disabled:opacity-50"
            >
              {busy ? "Creating ZIP..." : "Create ZIP archive"}
            </button>

            {zipUrl ? (
              <a
                href={zipUrl}
                download={`${zipName.trim() || "archive"}.zip`}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--color-border-hover)] bg-[var(--color-bg-primary)] px-4 text-xs font-semibold text-[var(--color-text-primary)]"
              >
                <Download className="h-3.5 w-3.5 text-[var(--color-sage)]" />
                Download ({fmt(zipBytes)})
              </a>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
