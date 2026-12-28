import { useMemo, useState } from "react";

export default function DiscountCalculator() {
  const [price, setPrice] = useState("120");
  const [discount1, setDiscount1] = useState("25");
  const [discount2, setDiscount2] = useState("0");
  const [tax, setTax] = useState("0");

  const result = useMemo(() => {
    const p = Number(price);
    const d1 = Number(discount1);
    const d2 = Number(discount2);
    const t = Number(tax);
    if (![p, d1, d2, t].every(Number.isFinite) || p < 0) return null;
    const afterD1 = p * (1 - Math.max(0, Math.min(100, d1)) / 100);
    const afterD2 = afterD1 * (1 - Math.max(0, Math.min(100, d2)) / 100);
    const savings = p - afterD2;
    const taxAmt = afterD2 * (Math.max(0, t) / 100);
    const finalTotal = afterD2 + taxAmt;
    return {
      afterDiscount: afterD2,
      savings,
      effectivePct: p > 0 ? (savings / p) * 100 : 0,
      taxAmt,
      finalTotal,
    };
  }, [price, discount1, discount2, tax]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Original Price", val: price, set: setPrice },
          { label: "Discount (%)", val: discount1, set: setDiscount1 },
          { label: "Extra Discount (%)", val: discount2, set: setDiscount2 },
          { label: "Tax / GST (%)", val: tax, set: setTax },
        ].map((field) => (
          <label key={field.label} className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
            {field.label}
            <input
              type="number"
              value={field.val}
              onChange={(e) => field.set(e.target.value)}
              className="w-full rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-2.5 font-mono text-sm text-[var(--color-text-primary)] outline-none"
            />
          </label>
        ))}
      </div>

      {result ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Final Price", value: result.finalTotal.toFixed(2), accent: true },
            { label: "You Save", value: result.savings.toFixed(2), accent: false },
            { label: "Effective Off", value: `${result.effectivePct.toFixed(1)}%`, accent: false },
            { label: "Tax Added", value: result.taxAmt.toFixed(2), accent: false },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">{stat.label}</p>
              <p
                className={`mt-1 font-mono text-2xl font-bold ${
                  stat.accent ? "text-[var(--color-accent-brand)]" : "text-[var(--color-text-primary)]"
                }`}
              >
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
