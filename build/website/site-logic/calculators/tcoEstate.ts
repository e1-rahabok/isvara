// The estate an RVTools export describes, as the TCO calculator reads it (R-TOOL-013): counts and averages only, no name.
// Pure and free of imports, so the RVTools test (npm run test:rvtools) runs it on the health check's own reader.
// ---- the estate from an RVTools export (R-TOOL-013) ----------------------------------------------------------------------
export type EstateVm = { poweredOn: boolean; template: boolean; cpus: number; memMiB: number; provisionedMiB: number; cluster: string };
export type EstateHost = { cores: number; coresPerSocket: number | null; memMiB: number };
export type Estate = {
  vms: number; counts: [number, number, number]; vcpu: number; memoryGB: number; diskTB: number;
  host: { cores: number; sockets: number; memoryGB: number } | null;
};

/** The class a cluster name holds, by the health check's own reader (passed in so the two cannot count differently). */
export function estateFromInventory(
  inv: { vms: EstateVm[]; hosts: EstateHost[] },
  classOf: (name: string) => 'gold' | 'silver' | 'bronze' | null,
  fallback: 'gold' | 'silver' | 'bronze',
): Estate | null {
  const live = inv.vms.filter((v) => v.poweredOn && !v.template);
  if (!live.length && !inv.hosts.length) return null;
  const tally = { gold: 0, silver: 0, bronze: 0 };
  for (const v of live) tally[classOf(v.cluster) ?? fallback]++;
  const avg = (f: (v: EstateVm) => number) => (live.length ? live.reduce((a, v) => a + f(v), 0) / live.length : 0);
  const round = (x: number, dp: number) => Math.round(x * 10 ** dp) / 10 ** dp;
  // The most common host: the same cores, cores in a socket and memory.
  const kinds = new Map<string, { n: number; h: EstateHost }>();
  for (const h of inv.hosts) {
    const key = `${h.cores}|${h.coresPerSocket ?? ''}|${Math.round(h.memMiB / 1024)}`;
    const k = kinds.get(key);
    if (k) k.n++; else kinds.set(key, { n: 1, h });
  }
  const top = [...kinds.values()].sort((a, b) => b.n - a.n)[0];
  const host = top && top.h.cores > 0
    ? { cores: top.h.cores, sockets: top.h.coresPerSocket && top.h.coresPerSocket > 0 ? Math.max(1, Math.round(top.h.cores / top.h.coresPerSocket)) : 1, memoryGB: Math.round(top.h.memMiB / 1024) }
    : null;
  return {
    vms: live.length, counts: [tally.gold, tally.silver, tally.bronze],
    vcpu: Math.max(1, round(avg((v) => v.cpus), 0)), memoryGB: Math.max(1, round(avg((v) => v.memMiB / 1024), 0)),
    diskTB: round(avg((v) => v.provisionedMiB / 1024 / 1024), 2), host,
  };
}
