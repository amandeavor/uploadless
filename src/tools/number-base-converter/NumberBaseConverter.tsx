import { useState } from "react";

const BASES = [
  { id: 10, label: "Decimal (Base 10)", placeholder: "255" },
  { id: 2, label: "Binary (Base 2)", placeholder: "11111111" },
  { id: 8, label: "Octal (Base 8)", placeholder: "377" },
  { id: 16, label: "Hexadecimal (Base 16)", placeholder: "FF" },
] as const;

export default function NumberBaseConverter() {
  const [value, setValue] = useState<bigint | null>(255n);
  const [activeBase, setActiveBase] = useState<number>(10);
  const [raw, setRaw] = useState("255");
  const [error, setError] = useState<string | null>(null);

  const handleChange = (base: number, next: string) => {
    setActiveBase(base);
    setRaw(next);
    const trimmed = next.trim();
    if (!trimmed) {
      setValue(null);
      setError(null);
      return;
    }
    try {
      const prefix = base === 16 ? "0x" : base === 8 ? "0o" : base === 2 ? "0b" : "";
      const parsed = BigInt(`${prefix}${trimmed.replace(/^0[xob]/i, "")}`);
      if (parsed < 0n) {
        setError("Enter a non-negative integer.");
        return;
      }
      setValue(parsed);
      setError(null);
    } catch {
      setError(`Invalid digit for base ${base}.`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-border-primary)] sm:grid-cols-2">
        {BASES.map((base) => {
          const displayed =
            activeBase === base.id
              ? raw
              : value === null
                ? ""
                : value.toString(base.id).toUpperCase();
          return (
            <label key={base.id} className="block space-y-2 bg-[var(--color-bg-card)] p-5 text-xs text-[var(--color-text-secondary)]">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                {base.label}
              </span>
              <input
                type="text"
                value={displayed}
                placeholder={base.placeholder}
                onChange={(e) => handleChange(base.id, e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3.5 font-mono text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-border-hover)]"
              />
            </label>
          );
        })}
      </div>
      {error ? <p className="text-xs text-red-400">{error}</p> : null}
    </div>
  );
}
