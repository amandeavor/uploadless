import { copyWithToast } from "@/lib/clipboard";
import { useState } from "react";
import { Check, Copy, Upload } from "lucide-react";

export default function ImageToBase64() {
  const [dataUri, setDataUri] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    setFileName(file.name);
    setFileSize(file.size);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setDataUri(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const copy = (value: string, id: string) => {
    void copyWithToast(value);
    setCopied(id);
    window.setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="space-y-5">
      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-6 py-10 text-center transition-colors hover:border-[var(--color-accent-brand)]">
        <Upload className="h-6 w-6 text-[var(--color-accent-brand)]" />
        <p className="text-sm font-medium text-[var(--color-text-primary)]">
          {fileName || "Drop or choose an image (stays on your device)"}
        </p>
        <p className="text-xs text-[var(--color-text-muted)]">PNG, JPG, WebP, SVG, GIF</p>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => handleFile(e.target.files?.[0])}
          className="sr-only"
        />
      </label>

      {dataUri ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4">
            <img src={dataUri} alt={fileName} className="h-20 w-20 rounded-xl border border-[var(--color-border-primary)] object-contain" />
            <div className="space-y-1 text-xs text-[var(--color-text-secondary)]">
              <p className="font-semibold text-[var(--color-text-primary)]">{fileName}</p>
              <p className="font-mono">Original: {(fileSize / 1024).toFixed(1)} KB</p>
              <p className="font-mono">Base64 length: {dataUri.length.toLocaleString()} chars</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => copy(dataUri, "raw")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--color-accent-brand)] px-4 py-2 text-xs font-medium text-white"
            >
              {copied === "raw" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied === "raw" ? "Copied" : "Copy Data URI"}
            </button>
            <button
              type="button"
              onClick={() => copy(`<img src="${dataUri}" alt="${fileName}" />`, "img")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-4 py-2 text-xs font-medium text-[var(--color-text-primary)]"
            >
              {copied === "img" ? <Check className="h-3.5 w-3.5 text-[var(--color-sage)]" /> : <Copy className="h-3.5 w-3.5" />}
              Copy HTML &lt;img&gt;
            </button>
            <button
              type="button"
              onClick={() => copy(`background-image: url("${dataUri}");`, "css")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-4 py-2 text-xs font-medium text-[var(--color-text-primary)]"
            >
              {copied === "css" ? <Check className="h-3.5 w-3.5 text-[var(--color-sage)]" /> : <Copy className="h-3.5 w-3.5" />}
              Copy CSS url()
            </button>
          </div>

          <textarea
            readOnly
            value={dataUri}
            rows={5}
            className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-4 font-mono text-[11px] text-[var(--color-text-primary)] outline-none"
          />
        </div>
      ) : null}
    </div>
  );
}
