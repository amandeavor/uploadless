export function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

export function relativeLuminance(hex: string): number | null {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA: string, hexB: string): number | null {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  if (l1 === null || l2 === null) return null;
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function hexToHsl(hex: string): [number, number, number] {
  const rgb = hexToRgb(hex) ?? [182, 78, 50];
  const r = rgb[0] / 255;
  const g = rgb[1] / 255;
  const b = rgb[2] / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
    }
    h *= 60;
  }
  return [h, s * 100, l * 100];
}

export function hslToHex(h: number, s: number, l: number): string {
  const hh = ((h % 360) + 360) % 360;
  const ss = Math.max(0, Math.min(100, s)) / 100;
  const ll = Math.max(0, Math.min(100, l)) / 100;
  const a = ss * Math.min(ll, 1 - ll);
  const f = (n: number) => {
    const k = (n + hh / 30) % 12;
    const color = ll - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

export function buildBrandPalette(baseHex: string): Array<{ token: string; label: string; hex: string }> {
  const valid = hexToRgb(baseHex) ? baseHex.trim() : "#b64e32";
  const [h, s, l] = hexToHsl(valid);
  return [
    { token: "--brand-900", label: "Deep", hex: hslToHex(h, Math.min(85, s + 6), Math.max(14, l - 24)) },
    { token: "--brand-700", label: "Dark", hex: hslToHex(h, Math.min(85, s + 2), Math.max(24, l - 12)) },
    { token: "--brand-500", label: "Base", hex: valid.startsWith("#") ? valid : `#${valid}` },
    { token: "--brand-300", label: "Soft", hex: hslToHex(h, Math.max(18, s - 14), Math.min(82, l + 20)) },
    { token: "--brand-100", label: "Tint", hex: hslToHex(h, Math.max(14, s - 24), Math.min(94, l + 36)) },
  ];
}

export function toSlug(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function escapeCsvCell(value: unknown): string {
  const str =
    value === null || value === undefined
      ? ""
      : typeof value === "object"
        ? JSON.stringify(value)
        : String(value);
  return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

export function parseIpv4Cidr(cidr: string): {
  network: string;
  broadcast: string;
  mask: string;
  total: number;
  usable: number;
} | null {
  const [ipStr, prefixStr] = cidr.trim().split("/");
  const parts = (ipStr ?? "").trim().split(".");
  if (parts.length !== 4) return null;
  let ip = 0;
  for (const part of parts) {
    if (!/^\d+$/.test(part)) return null;
    const n = Number(part);
    if (n < 0 || n > 255) return null;
    ip = (ip << 8) + n;
  }
  ip = ip >>> 0;

  const prefix = prefixStr && /^\d+$/.test(prefixStr) ? Number(prefixStr) : NaN;
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) return null;

  const intToIp = (num: number) =>
    [(num >>> 24) & 255, (num >>> 16) & 255, (num >>> 8) & 255, num & 255].join(".");

  const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
  const network = (ip & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const total = Math.pow(2, 32 - prefix);
  const usable = prefix >= 31 ? total : Math.max(0, total - 2);
  return {
    network: intToIp(network),
    broadcast: intToIp(broadcast),
    mask: intToIp(mask),
    total,
    usable,
  };
}

export function calculateSip(monthly: number, annualRate: number, years: number) {
  if (!Number.isFinite(monthly) || !Number.isFinite(annualRate) || !Number.isFinite(years)) return null;
  if (monthly <= 0 || annualRate < 0 || years <= 0) return null;
  const n = Math.round(years * 12);
  const i = annualRate / 100 / 12;
  const invested = monthly * n;
  const futureValue = i === 0 ? invested : monthly * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
  if (!Number.isFinite(futureValue) || !Number.isFinite(invested)) return null;
  return { invested, futureValue, returns: futureValue - invested };
}

export function calculateGst(amount: number, rate: number, mode: "exclusive" | "inclusive") {
  if (!Number.isFinite(amount) || !Number.isFinite(rate) || amount < 0 || rate < 0) return null;
  if (mode === "exclusive") {
    const gst = amount * (rate / 100);
    return { base: amount, gst, total: amount + gst };
  }
  const base = amount / (1 + rate / 100);
  return { base, gst: amount - base, total: amount };
}

export function calculateStackedDiscount(price: number, d1: number, d2 = 0, tax = 0) {
  if (![price, d1, d2, tax].every(Number.isFinite) || price < 0) return null;
  const after1 = price * (1 - Math.max(0, Math.min(100, d1)) / 100);
  const after2 = after1 * (1 - Math.max(0, Math.min(100, d2)) / 100);
  const savings = price - after2;
  const taxAmt = after2 * (Math.max(0, tax) / 100);
  return {
    afterDiscount: after2,
    savings,
    effectivePct: price > 0 ? (savings / price) * 100 : 0,
    taxAmt,
    finalTotal: after2 + taxAmt,
  };
}
