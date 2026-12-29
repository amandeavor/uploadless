import { useState } from "react";
import { Download, Upload } from "lucide-react";

interface ZipEntry {
  name: string;
  size: number;
  dir: boolean;
  blob?: Blob;
}

function fmt(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ZipExtractor() {
  const [archiveName, setArchiveName] = useState("");
  const [entries, setEntries] = useState<ZipEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setArchiveName(file.name);
    try {
      const { default: JSZip } = await import("jszip");
      const zip = await JSZip.loadAsync(await file.arrayBuffer());
      const parsed: ZipEntry[] = [];
      for (const [name, entry] of Object.entries(zip.files)) {
        if (entry.dir) {
          parsed.push({ name, size: 0, dir: true });
        } else {
          const blob = await entry.async("blob");
          parsed.push({ name, size: blob.size, dir: false, blob });
        }
      }
      setEntries(parsed);
    } catch {
      setEntries([]);
      setError("Could not read this ZIP archive. Verify the file is a valid .zip.");
    } finally {
      setLoading(false);
    }
  };

  const downloadEntry = (entry: ZipEntry) => {
    if (!entry.blob) return;
    const url = URL.createObjectURL(entry.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = entry.name.split("/").pop() || "file";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-5">
      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--color-border-hover)] bg-[var(--color-bg-card)] px-6 py-9 text-center hover:border-[var(--color-accent-brand)]/60">
        <Upload className="h-5 w-5 text-[var(--color-accent-brand)]" />
        <span className="text-sm font-medium text-[var(--color-text-primary)]">
          {archiveName || "Open a local .zip archive"}
        </span>
        <span className="font-mono text-[11px] text-[var(--color-text-muted)]">
          {loading ? "Inspecting archive..." : "Browse & extract individual files offline"}
        </span>
        <input
          type="file"
          accept=".zip,application/zip"
          onChange={(e) => void handleFile(e.target.files?.[0])}
          className="sr-only"
        />
      </label>

      {error ? <p className="text-xs text-red-400">{error}</p> : null}

      {entries.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)]">
          <div className="flex items-center justify-between border-b border-[var(--color-border-primary)] px-4 py-3 text-xs text-[var(--color-text-muted)]">
            <span className="font-mono uppercase tracking-[0.12em]">Archive contents</span>
            <span className="font-mono">{entries.filter((e) => !e.dir).length} files</span>
          </div>
          <ul className="divide-y divide-[var(--color-border-primary)]">
            {entries
              .filter((e) => !e.dir)
              .map((entry) => (
                <li key={entry.name} className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                  <span className="truncate font-mono text-[var(--color-text-primary)]">{entry.name}</span>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="font-mono text-[11px] text-[var(--color-text-muted)]">{fmt(entry.size)}</span>
                    <button
                      type="button"
                      onClick={() => downloadEntry(entry)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-text-primary)] hover:border-[var(--color-border-hover)]"
                    >
                      <Download className="h-3 w-3" />
                      Save
                    </button>
                  </div>
                </li>
              ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
