import { useMemo, useState } from "react";

function ipToInt(ip: string): number | null {
  const parts = ip.trim().split(".");
  if (parts.length !== 4) return null;
  let num = 0;
  for (const part of parts) {
    if (!/^\d+$/.test(part)) return null;
    const n = Number(part);
    if (n < 0 || n > 255) return null;
    num = (num << 8) + n;
  }
  return num >>> 0;
}

function intToIp(num: number): string {
  return [(num >>> 24) & 255, (num >>> 16) & 255, (num >>> 8) & 255, num & 255].join(".");
}

export default function CidrCalculator() {
  const [cidr, setCidr] = useState("192.168.1.0/24");

  const info = useMemo(() => {
    const [ipStr, prefixStr] = cidr.trim().split("/");
    const ip = ipToInt(ipStr ?? "");
    const prefix = prefixStr && /^\d+$/.test(prefixStr) ? Number(prefixStr) : NaN;
    if (ip === null || !Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
      return null;
    }
    const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
    const network = (ip & mask) >>> 0;
    const broadcast = (network | (~mask >>> 0)) >>> 0;
    const total = Math.pow(2, 32 - prefix);
    const usable = prefix >= 31 ? total : Math.max(0, total - 2);
    const first = prefix >= 31 ? network : (network + 1) >>> 0;
    const last = prefix >= 31 ? broadcast : (broadcast - 1) >>> 0;
    return {
      network: intToIp(network),
      broadcast: intToIp(broadcast),
      mask: intToIp(mask),
      wildcard: intToIp(~mask >>> 0),
      range: `${intToIp(first)} – ${intToIp(last)}`,
      total: total.toLocaleString(),
      usable: usable.toLocaleString(),
    };
  }, [cidr]);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5">
        <label className="block space-y-2 text-xs text-[var(--color-text-secondary)]">
          <span>IPv4 CIDR Block</span>
          <input
            type="text"
            value={cidr}
            onChange={(e) => setCidr(e.target.value)}
            placeholder="192.168.1.0/24"
            className="w-full rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 py-3 font-mono text-sm text-[var(--color-text-primary)] outline-none"
          />
        </label>
      </div>

      {info ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { label: "Network Address", val: info.network },
            { label: "Broadcast Address", val: info.broadcast },
            { label: "Subnet Mask", val: info.mask },
            { label: "Wildcard Mask", val: info.wildcard },
            { label: "Usable Host Range", val: info.range },
            { label: "Usable / Total IPs", val: `${info.usable} / ${info.total}` },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-4"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                {item.label}
              </p>
              <p className="mt-1 font-mono text-sm font-semibold text-[var(--color-text-primary)]">
                {item.val}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-red-400">Enter a valid IPv4 CIDR block like 10.0.0.0/16.</p>
      )}
    </div>
  );
}
