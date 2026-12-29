import { useEffect, useState } from "react";
import { Download } from "lucide-react";

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
  <rect width="240" height="240" rx="48" fill="#181715"/>
  <path d="M68 62v68c0 28 24 48 52 48h8v-40h-8c-8 0-12-4-12-12V62H68z" fill="#f5f2eb"/>
  <rect x="148" y="62" width="32" height="116" rx="8" fill="#d46a4a"/>
</svg>`;

export default function SvgToPng() {
  const [svgCode, setSvgCode] = useState(SAMPLE_SVG);
  const [scale, setScale] = useState(2);
  const [bg, setBg] = useState<"transparent" | "#ffffff" | "#0c0c0b">("transparent");
  const [pngUrl, setPngUrl] = useState<string | null>(null);
  const [dims, setDims] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (pngUrl) URL.revokeObjectURL(pngUrl);
    };
  }, [pngUrl]);

  const convert = async () => {
    setError(null);
    try {
      const svgBlob = new Blob([svgCode], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Invalid SVG markup."));
        img.src = url;
      });
      const w = Math.max(1, Math.round((img.naturalWidth || 512) * scale));
      const h = Math.max(1, Math.round((img.naturalHeight || 512) * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable.");
      if (bg !== "transparent") {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);

      const out = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!out) throw new Error("PNG export failed.");
      if (pngUrl) URL.revokeObjectURL(pngUrl);
      setPngUrl(URL.createObjectURL(out));
      setDims(`${w} × ${h}px`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not render SVG.");
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="space-y-3">
          <label className="text-xs font-medium text-[var(--color-text-secondary)]">SVG Markup</label>
          <textarea
            value={svgCode}
            onChange={(e) => setSvgCode(e.target.value)}
            rows={10}
            className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-4 font-mono text-xs leading-relaxed text-[var(--color-text-primary)] outline-none"
          />
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
              Scale
              <select
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="h-9 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-2.5 font-mono text-xs text-[var(--color-text-primary)]"
              >
                <option value={1}>1×</option>
                <option value={2}>2×</option>
                <option value={4}>4×</option>
              </select>
            </label>
            <label className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
              Background
              <select
                value={bg}
                onChange={(e) => setBg(e.target.value as "transparent" | "#ffffff" | "#0c0c0b")}
                className="h-9 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-2.5 font-mono text-xs text-[var(--color-text-primary)]"
              >
                <option value="transparent">Transparent</option>
                <option value="#ffffff">White</option>
                <option value="#0c0c0b">Obsidian</option>
              </select>
            </label>
            <button
              type="button"
              onClick={() => void convert()}
              className="h-9 rounded-lg bg-[var(--color-accent-brand)] px-4 text-xs font-semibold text-white"
            >
              Render PNG
            </button>
          </div>
          {error ? <p className="text-xs text-red-400">{error}</p> : null}
        </div>

        <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-6">
          {pngUrl ? (
            <>
              <img src={pngUrl} alt="Rendered PNG" className="max-h-56 rounded-lg border border-[var(--color-border-primary)] object-contain" />
              <span className="font-mono text-xs text-[var(--color-text-muted)]">{dims}</span>
              <a
                href={pngUrl}
                download="export.png"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--color-border-hover)] bg-[var(--color-bg-primary)] px-4 text-xs font-semibold text-[var(--color-text-primary)]"
              >
                <Download className="h-3.5 w-3.5" />
                Download PNG
              </a>
            </>
          ) : (
            <p className="text-center text-xs text-[var(--color-text-muted)]">
              Click <strong>Render PNG</strong> to rasterize your SVG locally via HTML Canvas.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
