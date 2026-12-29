import { copyWithToast } from "@/lib/clipboard";
import { useMemo, useState } from "react";
import { ArrowLeftRight, Check, Copy } from "lucide-react";

const MORSE_MAP: Record<string, string> = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..",
  J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.",
  S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
  "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-", "5": ".....",
  "6": "-....", "7": "--...", "8": "---..", "9": "----.", " ": "/",
};

const REVERSE_MORSE = Object.fromEntries(
  Object.entries(MORSE_MAP).filter(([k]) => k !== " ").map(([k, v]) => [v, k]),
);

export default function TextToMorse() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("UPLOADLESS LOCAL");
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    if (mode === "encode") {
      return input
        .toUpperCase()
        .split("")
        .map((ch) => MORSE_MAP[ch] ?? ch)
        .join(" ");
    }
    return input
      .trim()
      .split(/\s+/)
      .map((code) => (code === "/" ? " " : REVERSE_MORSE[code] ?? "?"))
      .join("");
  }, [input, mode]);

  const swap = () => {
    setMode((m) => (m === "encode" ? "decode" : "encode"));
    setInput(output);
  };

  const copy = () => {
    void copyWithToast(output);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={swap}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-4 py-1.5 text-xs font-medium text-[var(--color-text-primary)]"
        >
          <ArrowLeftRight className="h-3.5 w-3.5 text-[var(--color-accent-brand)]" />
          {mode === "encode" ? "Text → Morse" : "Morse → Text"}
        </button>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-accent-brand)] px-3 py-1.5 text-xs font-medium text-white"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        rows={4}
        placeholder={mode === "encode" ? "Type text to convert to Morse code..." : "Use / between words, spaces between letters"}
        className="w-full resize-y rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-4 font-mono text-sm text-[var(--color-text-primary)] outline-none"
      />
      <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4 font-mono text-sm tracking-wider text-[var(--color-text-primary)] break-words">
        {output || "—"}
      </div>
    </div>
  );
}
