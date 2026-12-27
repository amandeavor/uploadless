import { useState } from "react";
import { Check, Copy, RefreshCw } from "lucide-react";

const WORD_LIST = [
  "amber", "anchor", "atlas", "badge", "basin", "birch", "blade", "block", "board", "breeze",
  "brick", "bridge", "brook", "cabin", "canvas", "cedar", "chalk", "cinder", "clay", "cliff",
  "clock", "cloud", "cobalt", "copper", "coral", "craft", "crane", "crest", "crisp", "crown",
  "delta", "drift", "dune", "ember", "field", "flint", "flora", "forge", "frame", "frost",
  "garden", "grain", "granite", "grove", "harbor", "haven", "hearth", "hollow", "ivory", "linen",
  "lumen", "maple", "marble", "meadow", "metric", "mint", "moss", "nickel", "north", "notch",
  "oak", "ochre", "olive", "orbit", "paper", "pebble", "pine", "pivot", "plank", "plinth",
  "prism", "quartz", "quill", "radar", "ridge", "river", "sage", "scale", "scroll", "shell",
  "slate", "smoke", "solar", "spark", "spruce", "stamp", "steam", "steel", "stone", "stream",
  "summit", "table", "terra", "timber", "trace", "trail", "vault", "velvet", "willow", "woven",
];

function makePassphrase(count: number, separator: string, capitalize: boolean, addNumber: boolean): string {
  const safeCount = Math.max(3, Math.min(10, count));
  const buf = new Uint32Array(safeCount + 1);
  crypto.getRandomValues(buf);
  const words = Array.from({ length: safeCount }, (_, i) => {
    const w = WORD_LIST[buf[i] % WORD_LIST.length];
    return capitalize ? w.charAt(0).toUpperCase() + w.slice(1) : w;
  });
  if (addNumber) {
    words[words.length - 1] = `${words[words.length - 1]}${buf[safeCount] % 100}`;
  }
  return words.join(separator);
}

export default function PassphraseGenerator() {
  const [wordCount, setWordCount] = useState(4);
  const [separator, setSeparator] = useState("-");
  const [capitalize, setCapitalize] = useState(true);
  const [addNumber, setAddNumber] = useState(true);
  const [phrase, setPhrase] = useState(() => makePassphrase(4, "-", true, true));
  const [copied, setCopied] = useState(false);

  function regen(c = wordCount, s = separator, cap = capitalize, num = addNumber) {
    setPhrase(makePassphrase(c, s, cap, num));
    setCopied(false);
  }

  function copy() {
    navigator.clipboard.writeText(phrase).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  const entropyBits = Math.round(wordCount * Math.log2(WORD_LIST.length) + (addNumber ? Math.log2(100) : 0));

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
        <div className="flex flex-wrap items-center gap-3">
          <p className="flex-1 break-all font-mono text-lg font-semibold text-[var(--color-text-primary)] sm:text-xl">
            {phrase}
          </p>
          <button
            type="button"
            onClick={() => regen()}
            aria-label="Generate new passphrase"
            className="rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] p-2.5 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-accent-brand)] px-4 py-2.5 text-xs font-semibold text-[#fcfaf6] hover:bg-[var(--color-accent-brand-hover)]"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <p className="mt-3 font-mono text-[11px] text-[var(--color-sage)]">
          ~{entropyBits} bits of entropy (crypto.getRandomValues)
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-5 rounded-2xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5 text-xs text-[var(--color-text-secondary)]">
        <label className="flex items-center gap-2">
          <span>Words: {wordCount}</span>
          <input
            type="range"
            min={3}
            max={10}
            value={wordCount}
            onChange={(e) => {
              const n = Number(e.target.value);
              setWordCount(n);
              regen(n, separator, capitalize, addNumber);
            }}
            className="w-28 accent-[var(--color-accent-brand)]"
          />
        </label>

        <select
          value={separator}
          onChange={(e) => {
            setSeparator(e.target.value);
            regen(wordCount, e.target.value, capitalize, addNumber);
          }}
          className="rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 py-1.5 text-xs text-[var(--color-text-primary)] outline-none"
        >
          <option value="-">Hyphen (-)</option>
          <option value=" ">Space</option>
          <option value=".">Dot (.)</option>
          <option value="_">Underscore (_)</option>
        </select>

        <label className="inline-flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={capitalize}
            onChange={(e) => {
              setCapitalize(e.target.checked);
              regen(wordCount, separator, e.target.checked, addNumber);
            }}
            className="accent-[var(--color-accent-brand)]"
          />
          Capitalize
        </label>

        <label className="inline-flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={addNumber}
            onChange={(e) => {
              setAddNumber(e.target.checked);
              regen(wordCount, separator, capitalize, e.target.checked);
            }}
            className="accent-[var(--color-accent-brand)]"
          />
          Include number
        </label>
      </div>
    </div>
  );
}
