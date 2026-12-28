import { useMemo, useState } from "react";
import { ArrowLeftRight, CheckCircle2, XCircle } from "lucide-react";

function parseHex(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace("#", "");
  if (!/^[0-9a-f]{3}([0-9a-f]{3})?$/i.test(clean)) return null;
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const num = Number.parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function luminance([r, g, b]: [number, number, number]): number {
  const srgb = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

export default function WcagContrastChecker() {
  const [fg, setFg] = useState("#f4f1ea");
  const [bg, setBg] = useState("#0c0c0b");

  const result = useMemo(() => {
    const fgRgb = parseHex(fg);
    const bgRgb = parseHex(bg);
    if (!fgRgb || !bgRgb) return null;
    const l1 = luminance(fgRgb);
    const l2 = luminance(bgRgb);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    return {
      ratio,
      aaNormal: ratio >= 4.5,
      aaaNormal: ratio >= 7,
      aaLarge: ratio >= 3,
      aaaLarge: ratio >= 4.5,
    };
  }, [fg, bg]);

  return (
    <div className="space-y-6">
      <div
        className="rounded-xl border border-[var(--color-border-primary)] p-8 sm:p-10"
        style={{ backgroundColor: parseHex(bg) ? bg : "#0c0c0b", color: parseHex(fg) ? fg : "#f4f1ea" }}
      >
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] opacity-80">
          Live Contrast Preview
        </p>
        <p className="home-hero-serif mt-2 text-3xl font-medium sm:text-4xl">
          The quick brown fox jumps over the lazy dog.
        </p>
        <p className="mt-3 max-w-xl text-sm leading-relaxed opacity-90">
          Readable body copy relies on clear luminance separation between ink and surface.
          Check both normal and large text thresholds before shipping.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
        <label className="space-y-2 text-xs text-[var(--color-text-secondary)]">
          <span>Foreground (Text)</span>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={parseHex(fg) ? fg : "#f4f1ea"}
              onChange={(e) => setFg(e.target.value)}
              className="h-10 w-12 cursor-pointer rounded-lg border border-[var(--color-border-primary)] bg-transparent"
            />
            <input
              type="text"
              value={fg}
              onChange={(e) => setFg(e.target.value)}
              className="flex-1 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3.5 py-2.5 font-mono text-sm text-[var(--color-text-primary)] outline-none"
            />
          </div>
        </label>

        <button
          type="button"
          onClick={() => { setFg(bg); setBg(fg); }}
          aria-label="Swap foreground and background colors"
          className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
        >
          <ArrowLeftRight className="h-4 w-4" />
        </button>

        <label className="space-y-2 text-xs text-[var(--color-text-secondary)]">
          <span>Background</span>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={parseHex(bg) ? bg : "#0c0c0b"}
              onChange={(e) => setBg(e.target.value)}
              className="h-10 w-12 cursor-pointer rounded-lg border border-[var(--color-border-primary)] bg-transparent"
            />
            <input
              type="text"
              value={bg}
              onChange={(e) => setBg(e.target.value)}
              className="flex-1 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3.5 py-2.5 font-mono text-sm text-[var(--color-text-primary)] outline-none"
            />
          </div>
        </label>
      </div>

      {result ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
          <div className="flex flex-col justify-center rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4 sm:col-span-1">
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">Ratio</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--color-text-primary)]">
              {result.ratio.toFixed(2)}:1
            </p>
          </div>
          {[
            { label: "AA Normal", req: "4.5:1", pass: result.aaNormal },
            { label: "AAA Normal", req: "7:1", pass: result.aaaNormal },
            { label: "AA Large", req: "3:1", pass: result.aaLarge },
            { label: "AAA Large", req: "4.5:1", pass: result.aaaLarge },
          ].map((item) => (
            <div
              key={item.label}
              className="flex flex-col justify-between rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--color-text-primary)]">{item.label}</span>
                {item.pass ? (
                  <CheckCircle2 className="h-4 w-4 text-[var(--color-sage)]" />
                ) : (
                  <XCircle className="h-4 w-4 text-red-400" />
                )}
              </div>
              <p className="mt-2 font-mono text-xs text-[var(--color-text-muted)]">
                {item.pass ? "Pass" : "Fail"} · {item.req}
              </p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
