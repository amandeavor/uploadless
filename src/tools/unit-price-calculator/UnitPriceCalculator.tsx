import { useMemo, useState } from "react";

interface OptionItem {
  id: number;
  label: string;
  price: string;
  qty: string;
}

export default function UnitPriceCalculator() {
  const [items, setItems] = useState<OptionItem[]>([
    { id: 1, label: "Pack A", price: "12.99", qty: "500" },
    { id: 2, label: "Pack B", price: "21.50", qty: "1000" },
  ]);

  const update = (id: number, field: keyof OptionItem, value: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, [field]: value } : it)));
  };

  const results = useMemo(() => {
    const computed = items.map((it) => {
      const p = Number(it.price);
      const q = Number(it.qty);
      const unit = Number.isFinite(p) && Number.isFinite(q) && q > 0 ? p / q : null;
      return { ...it, unit };
    });
    const validUnits = computed.map((c) => c.unit).filter((u): u is number => u !== null && u > 0);
    const best = validUnits.length > 0 ? Math.min(...validUnits) : null;
    return computed.map((c) => ({ ...c, isBest: best !== null && c.unit === best }));
  }, [items]);

  const addOption = () => {
    if (items.length >= 4) return;
    setItems((prev) => [...prev, { id: prev.length + 1, label: `Pack ${String.fromCharCode(65 + prev.length)}`, price: "", qty: "" }]);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {results.map((item) => (
          <div
            key={item.id}
            className={`space-y-3 rounded-xl border p-4 ${
              item.isBest
                ? "border-[var(--color-sage)] bg-[var(--color-bg-card)]"
                : "border-[var(--color-border-primary)] bg-[var(--color-bg-card)]"
            }`}
          >
            <div className="flex items-center justify-between">
              <input
                type="text"
                value={item.label}
                onChange={(e) => update(item.id, "label", e.target.value)}
                className="bg-transparent text-sm font-semibold text-[var(--color-text-primary)] outline-none"
              />
              {item.isBest ? (
                <span className="rounded-full bg-[var(--color-sage)]/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--color-sage)]">
                  Best Value
                </span>
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1 text-xs text-[var(--color-text-secondary)]">
                Price
                <input
                  type="number"
                  value={item.price}
                  onChange={(e) => update(item.id, "price", e.target.value)}
                  className="w-full rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 py-2 font-mono text-xs text-[var(--color-text-primary)] outline-none"
                />
              </label>
              <label className="space-y-1 text-xs text-[var(--color-text-secondary)]">
                Quantity / Weight
                <input
                  type="number"
                  value={item.qty}
                  onChange={(e) => update(item.id, "qty", e.target.value)}
                  className="w-full rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 py-2 font-mono text-xs text-[var(--color-text-primary)] outline-none"
                />
              </label>
            </div>

            <p className="font-mono text-xs text-[var(--color-text-secondary)]">
              Per unit:{" "}
              <strong className="text-[var(--color-text-primary)]">
                {item.unit !== null ? item.unit.toFixed(4) : "—"}
              </strong>
              {item.unit !== null ? ` (${(item.unit * 100).toFixed(2)} per 100)` : ""}
            </p>
          </div>
        ))}
      </div>

      {items.length < 4 ? (
        <button
          type="button"
          onClick={addOption}
          className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-4 py-2 text-xs font-medium text-[var(--color-text-primary)]"
        >
          + Compare another pack
        </button>
      ) : null}
    </div>
  );
}
