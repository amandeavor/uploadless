import { useEffect, useMemo, useState } from "react";
import { Download, Plus, Trash2 } from "lucide-react";

interface LineItem {
  id: number;
  desc: string;
  qty: string;
  rate: string;
}

export default function InvoiceGenerator() {
  const [fromName, setFromName] = useState("Amandeavor Studio");
  const [clientName, setClientName] = useState("Acme Corp");
  const [invoiceNo, setInvoiceNo] = useState("INV-2026-001");
  const [currency, setCurrency] = useState("USD");
  const [taxRate, setTaxRate] = useState("0");
  const [items, setItems] = useState<LineItem[]>([
    { id: 1, desc: "Web design & frontend build", qty: "1", rate: "1200" },
    { id: 2, desc: "Post-launch maintenance", qty: "2", rate: "150" },
  ]);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    return () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
  }, [pdfUrl]);

  const totals = useMemo(() => {
    const sub = items.reduce((sum, item) => {
      const q = Number(item.qty);
      const r = Number(item.rate);
      return sum + (Number.isFinite(q) && Number.isFinite(r) ? q * r : 0);
    }, 0);
    const t = Number(taxRate);
    const tax = sub * (Number.isFinite(t) && t > 0 ? t / 100 : 0);
    return { sub, tax, total: sub + tax };
  }, [items, taxRate]);

  const updateItem = (id: number, field: keyof LineItem, value: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, [field]: value } : it)));
    setPdfUrl(null);
  };

  const exportPdf = async () => {
    setBusy(true);
    try {
      const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
      const doc = await PDFDocument.create();
      const page = doc.addPage([595.28, 841.89]);
      const regular = await doc.embedFont(StandardFonts.Helvetica);
      const bold = await doc.embedFont(StandardFonts.HelveticaBold);

      let y = 780;
      page.drawText("INVOICE", { x: 50, y, size: 26, font: bold, color: rgb(0.08, 0.08, 0.08) });
      page.drawText(invoiceNo, { x: 430, y: y + 4, size: 12, font: regular, color: rgb(0.4, 0.4, 0.4) });
      y -= 42;
      page.drawText(`From: ${fromName}`, { x: 50, y, size: 11, font: regular });
      y -= 18;
      page.drawText(`Bill To: ${clientName}`, { x: 50, y, size: 11, font: regular });
      y -= 36;

      page.drawText("Description", { x: 50, y, size: 10, font: bold });
      page.drawText("Qty", { x: 350, y, size: 10, font: bold });
      page.drawText("Rate", { x: 410, y, size: 10, font: bold });
      page.drawText("Amount", { x: 485, y, size: 10, font: bold });
      y -= 10;
      page.drawLine({ start: { x: 50, y }, end: { x: 545, y }, thickness: 0.75, color: rgb(0.8, 0.8, 0.8) });
      y -= 22;

      for (const item of items) {
        const q = Number(item.qty) || 0;
        const r = Number(item.rate) || 0;
        page.drawText(item.desc.slice(0, 48), { x: 50, y, size: 10.5, font: regular });
        page.drawText(String(q), { x: 350, y, size: 10.5, font: regular });
        page.drawText(`${currency} ${r.toFixed(2)}`, { x: 410, y, size: 10.5, font: regular });
        page.drawText(`${currency} ${(q * r).toFixed(2)}`, { x: 485, y, size: 10.5, font: regular });
        y -= 22;
      }

      y -= 16;
      page.drawLine({ start: { x: 340, y }, end: { x: 545, y }, thickness: 0.75, color: rgb(0.8, 0.8, 0.8) });
      y -= 22;
      page.drawText(`Subtotal: ${currency} ${totals.sub.toFixed(2)}`, { x: 390, y, size: 10.5, font: regular });
      y -= 18;
      page.drawText(`Tax (${taxRate}%): ${currency} ${totals.tax.toFixed(2)}`, { x: 390, y, size: 10.5, font: regular });
      y -= 24;
      page.drawText(`Total: ${currency} ${totals.total.toFixed(2)}`, { x: 390, y, size: 13, font: bold });

      const bytes = await doc.save();
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
      setPdfUrl(URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" })));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5 sm:grid-cols-2 lg:grid-cols-4">
        <label className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
          From
          <input value={fromName} onChange={(e) => setFromName(e.target.value)} className="h-10 w-full rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 text-xs text-[var(--color-text-primary)] outline-none" />
        </label>
        <label className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
          Bill To
          <input value={clientName} onChange={(e) => setClientName(e.target.value)} className="h-10 w-full rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 text-xs text-[var(--color-text-primary)] outline-none" />
        </label>
        <label className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
          Invoice #
          <input value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} className="h-10 w-full rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 font-mono text-xs text-[var(--color-text-primary)] outline-none" />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
            Currency
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="h-10 w-full rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-2 font-mono text-xs text-[var(--color-text-primary)]">
              <option value="USD">USD</option>
              <option value="INR">INR</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
            </select>
          </label>
          <label className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
            Tax (%)
            <input type="number" min="0" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} className="h-10 w-full rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-2 font-mono text-xs text-[var(--color-text-primary)] outline-none" />
          </label>
        </div>
      </div>

      <div className="space-y-2 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
        {items.map((item) => (
          <div key={item.id} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_80px_110px_auto]">
            <input value={item.desc} onChange={(e) => updateItem(item.id, "desc", e.target.value)} placeholder="Item description" className="h-9 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 text-xs text-[var(--color-text-primary)] outline-none" />
            <input type="number" value={item.qty} onChange={(e) => updateItem(item.id, "qty", e.target.value)} placeholder="Qty" className="h-9 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-2.5 font-mono text-xs text-[var(--color-text-primary)] outline-none" />
            <input type="number" value={item.rate} onChange={(e) => updateItem(item.id, "rate", e.target.value)} placeholder="Rate" className="h-9 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-2.5 font-mono text-xs text-[var(--color-text-primary)] outline-none" />
            <button type="button" aria-label="Remove item" onClick={() => setItems((p) => p.filter((x) => x.id !== item.id))} className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border-primary)] text-[var(--color-text-muted)] hover:text-red-400">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setItems((p) => [...p, { id: (p[p.length - 1]?.id ?? 0) + 1, desc: "", qty: "1", rate: "0" }])}
          className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add line item
        </button>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-border-primary)] pt-4">
          <div className="space-y-0.5 text-xs text-[var(--color-text-secondary)]">
            <p className="font-mono">Subtotal: {currency} {totals.sub.toFixed(2)}</p>
            <p className="font-mono">Tax: {currency} {totals.tax.toFixed(2)}</p>
            <p className="font-mono text-base font-bold text-[var(--color-text-primary)]">
              Total: {currency} {totals.total.toFixed(2)}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void exportPdf()}
              className="h-10 rounded-lg bg-[var(--color-accent-brand)] px-5 text-xs font-semibold text-white disabled:opacity-50"
            >
              {busy ? "Generating PDF..." : "Generate Invoice PDF"}
            </button>
            {pdfUrl ? (
              <a
                href={pdfUrl}
                download={`${invoiceNo.trim() || "invoice"}.pdf`}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--color-border-hover)] bg-[var(--color-bg-primary)] px-4 text-xs font-semibold text-[var(--color-text-primary)]"
              >
                <Download className="h-3.5 w-3.5 text-[var(--color-sage)]" />
                Download PDF
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
