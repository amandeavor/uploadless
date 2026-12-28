import { describe, expect, it } from "vitest";
import {
  buildBrandPalette,
  calculateGst,
  calculateSip,
  calculateStackedDiscount,
  contrastRatio,
  escapeCsvCell,
  parseIpv4Cidr,
  toSlug,
} from "../lib/phase2Engines";

describe("phase2Engines", () => {
  it("computes WCAG contrast ratios accurately", () => {
    const bw = contrastRatio("#000000", "#ffffff");
    expect(bw).not.toBeNull();
    expect(bw!).toBeCloseTo(21, 1);
    expect(contrastRatio("not-a-color", "#ffffff")).toBeNull();
  });

  it("builds a 5-token brand palette from a valid hex", () => {
    const palette = buildBrandPalette("#b64e32");
    expect(palette).toHaveLength(5);
    expect(palette.map((p) => p.token)).toEqual([
      "--brand-900",
      "--brand-700",
      "--brand-500",
      "--brand-300",
      "--brand-100",
    ]);
  });

  it("normalizes slugs safely", () => {
    expect(toSlug("Hello, World! — Uploadless 2026")).toBe("hello-world-uploadless-2026");
  });

  it("escapes CSV cells with commas, quotes, and newlines", () => {
    expect(escapeCsvCell('a,"b"\nc')).toBe('"a,""b""\nc"');
    expect(escapeCsvCell("plain")).toBe("plain");
  });

  it("parses IPv4 CIDR blocks and rejects empty prefix", () => {
    expect(parseIpv4Cidr("192.168.1.0/24")).toEqual({
      network: "192.168.1.0",
      broadcast: "192.168.1.255",
      mask: "255.255.255.0",
      total: 256,
      usable: 254,
    });
    expect(parseIpv4Cidr("192.168.1.0/32")?.usable).toBe(1);
    expect(parseIpv4Cidr("192.168.1.0/")).toBeNull();
  });

  it("calculates SIP with 0% rate and rejects overflow", () => {
    expect(calculateSip(1000, 0, 2)).toEqual({
      invested: 24000,
      futureValue: 24000,
      returns: 0,
    });
    expect(calculateSip(1000, 5000, 500)).toBeNull();
  });

  it("calculates exclusive and inclusive GST accurately", () => {
    const ex = calculateGst(1000, 18, "exclusive");
    expect(ex?.total).toBeCloseTo(1180, 2);
    const inc = calculateGst(1180, 18, "inclusive");
    expect(inc?.base).toBeCloseTo(1000, 2);
    expect(inc?.gst).toBeCloseTo(180, 2);
  });

  it("calculates stacked discounts correctly", () => {
    const res = calculateStackedDiscount(100, 20, 10, 0);
    expect(res?.finalTotal).toBeCloseTo(72, 2);
    expect(res?.effectivePct).toBeCloseTo(28, 2);
  });
});
