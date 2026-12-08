// The RVTools health check: an inventory (parse.ts) into per-cluster checks, a ranked queue of
// findings, and items to review. Pure and deterministic; runs in the browser and in the tests.
//
// What RVTools can and cannot show. It is one snapshot of inventory, configuration and allocation,
// plus a few live figures (VM balloon/swap, host usage %, datastore free %). It carries none of the
// four contention counters (CPU ready, memory and disk latency, dropped packets): those come from a
// second, optional input, a per-VM export from VCF Operations (counters.ts), which adds a Contention
// area scored on the Operations Score curve. Without it, the checks are the guide's configuration
// and capacity rules only. Every check says which chapter it comes from and whether the guide gives
// the number ("threshold") or only the principle, in which case the band edges are Isvara's and the
// rule text says so ("principle"). Sustained conditions in the guide (10-minute alerts, 20-second
// peaks) are read here "at export time", and the copy says that too.
//
// Clusters are keyed by vCenter, datacenter and name: "Cluster01" in two vCenters is two clusters,
// labelled apart only when the names collide.
import { THRESHOLDS, band, scoreFor, type Band, type Metric } from '@/site-logic/calculators/opsScore';
import { WEIGHT } from '@/site-logic/calculators/clusterKpi';
import { contentionNames, CONTENTION_READ, DEPTH_SHARE, METRICS, summarise, type ClusterContention, type ContentionSummary, type VmReading } from './counters';
import { noteText, type ClusterCfg, type Datastore, type Host, type Inventory, type Partition, type Snapshot, type Vm } from './parse';
import type { Wording } from '@/site-logic/wording/WordingProvider';

export type Lens = 'contention' | 'memory' | 'cpu' | 'storage' | 'config';
export const LENS_IDS: Lens[] = ['contention', 'memory', 'cpu', 'storage', 'config'];
/** The areas, with the names the page shows. */
export const lenses = (wording: Wording): { id: Lens; label: string }[] => [
  { id: 'contention', label: wording('health-check', 'lens-contention') }, { id: 'memory', label: wording('health-check', 'lens-memory') },
  { id: 'cpu', label: wording('health-check', 'lens-cpu') }, { id: 'storage', label: wording('health-check', 'lens-storage') },
  { id: 'config', label: wording('health-check', 'lens-config') },
];
/** The guide's classes of service. Overcommit is graded against the cluster's class when it has one. */
export type ServiceClass = 'gold' | 'silver' | 'bronze';
export const CLASSES: ServiceClass[] = ['gold', 'silver', 'bronze'];
/** CPU: the guide's generic class-of-service overcommit (1:1, 1:2, 1:4), counted per thread ("The CPU
 *  is based on thread, not core"). Memory: the guide's memory SLA table (1 : 1, 1.5 : 1, 2 : 1). */
export const CLASS_RATIO: Record<ServiceClass, { cpu: number; mem: number }> = {
  gold: { cpu: 1, mem: 1 }, silver: { cpu: 2, mem: 1.5 }, bronze: { cpu: 4, mem: 2 },
};
export type Options = {
  /** Per-VM contention readings (counters.ts), matched to the inventory's clusters. */
  readings?: VmReading[];
  /** Contention already rolled up per cluster (a live link from the MCP tool), matched by name. */
  contention?: ClusterContention[];
  /** Where those summaries came from and when the agent read them. */
  live?: { at: string; source: string };
  /** A class of service per cluster key; clusters named "gold"/"silver"/"bronze" are read as such. */
  classes?: Record<string, ServiceClass | null>;
};
export type Cite = { label: string; href: `/read/${string}` };
export type Basis = 'threshold' | 'principle';
export type CheckResult = {
  id: string; lens: Lens; label: string;
  /** 0-100 on the site's four bands, or null when the export lacks the data to run it. */
  score: number | null; band: Band | null;
  /** Short reading for the matrix ("5.2:1 per thread", "93% used"). */
  value: string;
  title: string; detail: string; affected: number; of: number; examples: string[];
  basis: Basis; rule: string; cite: Cite;
};
export type ClusterReport = {
  /** vCenter|datacenter|name, lower-cased: unique even when names repeat across vCenters. */
  key: string;
  /** The display name: the cluster name, plus its datacenter or vCenter only when the name repeats. */
  name: string; server: string; datacenter: string;
  /** The class of service it is graded against, and whether that came from its name. */
  svc: ServiceClass | null; svcFromName: boolean;
  /** VMs with contention readings (0 when no counters were loaded), and each counter's worst VM:
   *  the numbers behind the Contention checks, for the screen and the guide map. */
  readings: number;
  signals: { metric: Metric; value: number; vm: string; depth: number; over: number; of: number; score: number }[];
  hosts: number; vms: number; vmsOn: number; templates: number; vcpusOn: number; threads: number;
  vramOnGiB: number; physGiB: number; checks: CheckResult[]; lenses: Record<Lens, CheckResult | null>;
  score: number; band: Band; worst: CheckResult | null;
  /** How many checks could be scored. A cluster with none has no score: it is shown as such and
   *  left out of the estate's. */
  scored: number;
};
export type Finding = CheckResult & { cluster: string; clusterKey: string; ask: string };
export type ReviewKind = 'powered-off' | 'ha-overhead' | 'orphans';
export type ReviewItem = { kind: ReviewKind; cluster: string; title: string; detail: string; count: number; cite: Cite };
export type Report = {
  exportedAt: string | null; rvtoolsVersion: string | null; servers: string[]; tabs: string[];
  totals: { clusters: number; hosts: number; vms: number; vmsOn: number; templates: number; datastores: number; snapshots: number };
  estateScore: number; estateBand: Band;
  clusters: ClusterReport[]; findings: Finding[]; review: ReviewItem[];
  /** Checks that could not run, and why (a tab missing from the export). */
  skipped: string[];
  /** What reading the file noted, in words. Empty from analyse, which may run in a worker that carries no words: the main thread
   *  fills it with withNotes from the inventory's notes. */
  notes: string[];
  /** The contention input, when loaded: how many VM readings, how many matched an inventory VM, and
   *  any clusters that appear only in the counters. */
  contention: { vms: number; matched: number; onlyInCounters: string[]; live: { at: string; source: string } | null } | null;
  inventory: Inventory;
  /** Kept so the report can be recomputed (a class of service set, counters added). */
  readings: VmReading[]; options: Options;
};

// ---- scoring --------------------------------------------------------------------------------------
/** Lower is better. Edges [green, yellow, orange]: at or under green scores 75-100, then each band
 *  takes the next quarter, red falling to 0 at twice the orange edge. A green edge of 0 means only
 *  zero is green. */
export function scoreLower(v: number, [g, y, o]: [number, number, number]): number {
  let s: number;
  if (v <= g) s = g > 0 ? 100 - 25 * (v / g) : 100;
  else if (v <= y) s = 75 - 25 * ((v - g) / (y - g));
  else if (v <= o) s = 50 - 25 * ((v - y) / (o - y));
  else s = 25 - 25 * Math.min(1, (v - o) / Math.max(o, 1e-9));
  return Math.round(Math.max(0, Math.min(100, s)));
}
const fixed = (score: number) => score; // a set score for yes/no checks, named for readability
/** The guide's progressive weightage (Cluster KPI): green x1, yellow x2, orange x4, red x8. */
export function weighted(scores: number[]): number {
  if (!scores.length) return 100;
  let num = 0, den = 0;
  for (const s of scores) { const w = WEIGHT[band(s)]; num += s * w; den += w; }
  return Math.round(num / den);
}

// ---- formatting -------------------------------------------------------------------------------------
const gib = (mib: number) => mib / 1024;
const fmtGiB = (mib: number) => (mib >= 1024 * 1024 ? `${(mib / 1048576).toFixed(1)} TiB` : mib >= 1024 ? `${Math.round(gib(mib)).toLocaleString('en-GB')} GiB` : `${Math.round(mib)} MiB`);
const pct = (n: number) => `${Math.round(n)}%`;
const ratio = (n: number) => `${n.toFixed(1)}:1`;
const plural = (n: number, one: string, many = one + 's') => `${n.toLocaleString('en-GB')} ${n === 1 ? one : many}`;
/** A count with its noun, as the checks write it ("1 VM", "3 VMs"); the nouns are the page's words. */
const nouns = (wording: Wording) => ({
  vm: (n: number) => plural(n, wording('health-check', 'unit-vm-one'), wording('health-check', 'unit-vm-many')),
  host: (n: number) => plural(n, wording('health-check', 'unit-host-one'), wording('health-check', 'unit-host-many')),
  poweredOffVm: (n: number) => plural(n, wording('health-check', 'unit-powered-off-vm-one'), wording('health-check', 'unit-powered-off-vm-many')),
  orphan: (n: number) => plural(n, wording('health-check', 'unit-orphan-one'), wording('health-check', 'unit-orphan-many')),
});
const top = <T,>(xs: T[], by: (x: T) => number, n = 5) => xs.slice().sort((a, b) => by(b) - by(a)).slice(0, n);

// ---- the checks -----------------------------------------------------------------------------------
type Ctx = {
  name: string; vms: Vm[]; on: Vm[]; hosts: Host[]; activeHosts: Host[]; datastores: Datastore[]; snapshots: Snapshot[];
  partitions: Partition[]; cfg: Inventory['clusters'][number] | undefined; at: Date; inv: Inventory;
  svc: ServiceClass | null; contention: ContentionSummary | null;
};
type Run = Omit<CheckResult, 'id' | 'lens' | 'label' | 'basis' | 'rule' | 'cite' | 'band'> & { rule?: string; basis?: Basis; cite?: Cite };
type Check = {
  id: string; lens: Lens; label: string; basis: Basis; rule: string; cite: Cite; needs: string[];
  /** What the check needs, when it is not an RVTools tab. */
  missing?: string;
  run: (c: Ctx) => Run | null;
};
const needsText = (c: Check, wording: Wording) => {
  if (c.missing) return c.missing;
  const [first, second] = c.needs;
  return c.needs.length > 1 ? wording('health-check', 'needs-two-tabs', { first, second }) : wording('health-check', 'needs-one-tab', { tab: first });
};
/** The same, for the list of checks that could not run. */
const skippedText = (c: Check, wording: Wording) => {
  const [first, second] = c.needs;
  const label = c.label;
  return c.needs.length > 1 ? wording('health-check', 'skipped-two-tabs', { label, first, second }) : wording('health-check', 'skipped-one-tab', { label, tab: first });
};
const svcName = (c: ServiceClass) => c[0].toUpperCase() + c.slice(1);

const unitText = (m: Metric, v: number, wording: Wording) => {
  const u = THRESHOLDS[m].unit;
  const value = Number.isInteger(v) ? v.toLocaleString('en-GB') : v.toFixed(1);
  return u === 'count' ? wording('health-check', 'reading-packets', { value }) : u === 'ms' ? wording('health-check', 'reading-ms', { value }) : `${value}${u}`;
};
const contention = (m: Metric, wording: Wording): Check => {
  const name = contentionNames(wording)[m];
  const n = nouns(wording);
  const reading = (v: number) => unitText(m, v, wording);
  const limitText = reading(THRESHOLDS[m].limit);
  const lower = name.toLowerCase();
  return {
    id: `contention-${m}`, lens: 'contention', label: name, basis: 'threshold', needs: [],
    missing: wording('health-check', 'contention-missing'),
    rule: wording('health-check', 'contention-rule', { name: lower, limit: limitText }),
    cite: { label: wording('health-check', 'contention-cite', { name }), href: CONTENTION_READ[m] },
    run: ({ contention }) => {
      const s = contention?.[m];
      if (!s) return null;
      const c = { ...s, limit: THRESHOLDS[m].limit, score: scoreFor(m, s.depth).score };
      // When the depth is more than the worst VM alone, say what it averages.
      const top = Math.max(1, Math.ceil(c.of * DEPTH_SHARE));
      const depth = reading(c.depth);
      const avg = top > 1 ? wording('health-check', 'contention-detail-average', { top, depth }) : '';
      const over = c.over;
      const overCount = n.vm(over), ofCount = n.vm(c.of), of = c.of.toLocaleString('en-GB');
      const worst = reading(c.value), limit = reading(c.limit), vm = c.vm;
      // Dropped packets has a threshold of zero: "over 0 packets" reads as nonsense, so say it plainly.
      const zero = c.limit === 0;
      return {
        score: c.score, value: depth,
        title: over
          ? zero
            ? wording('health-check', 'contention-title-dropping', { count: overCount, value: worst, vm })
            : wording('health-check', 'contention-title-over', { name, count: overCount, limit, value: worst, vm })
          : zero ? wording('health-check', 'contention-title-none-dropping') : wording('health-check', 'contention-title-within', { name, limit }),
        detail: (zero
          ? [over ? wording('health-check', 'contention-detail-dropping', { count: overCount, of, vm, value: worst }) : wording('health-check', 'contention-detail-dropping-none', { count: ofCount }), over ? avg : '', wording('health-check', 'contention-detail-tolerates-none')]
          : [wording('health-check', 'contention-detail-worst', { vm, value: worst, limit }), over ? wording('health-check', 'contention-detail-over', { count: overCount, of }) : wording('health-check', 'contention-detail-over-none', { count: ofCount }), avg]
        ).filter(Boolean).join(' '),
        affected: over, of: c.of,
        examples: c.examples.map(([exampleVm, v]) => `${exampleVm} (${reading(v)})`),
      };
    },
  };
};

const checksOf = (wording: Wording): Check[] => [
  ...METRICS.map((m) => contention(m, wording)),
  {
    id: 'mem-reclaim', lens: 'memory', label: 'Balloon, swap and compression', basis: 'principle', needs: ['vMemory'],
    rule: 'Balloon should be 0 where performance matters; swap and compression are more serious, with a balloon threshold 4x theirs. The guide sets no count, so the bands are Isvara\'s: the share of powered-on VMs affected, swap and compression counted 4x, green only at zero.',
    cite: { label: 'Part 3 · Memory contention metrics', href: '/read/part-3/memory/vm#contention-metrics' },
    run: ({ on }) => {
      const read = on.filter((v) => v.balloonedMiB != null);
      if (!read.length) return null;
      const balloon = read.filter((v) => (v.balloonedMiB ?? 0) > 0);
      const swap = read.filter((v) => (v.swappedMiB ?? 0) > 0 || (v.compressedMiB ?? 0) > 0);
      const balloonOnly = balloon.filter((v) => !swap.includes(v));
      const share = ((balloonOnly.length + 4 * swap.length) / read.length) * 100;
      const hit = [...new Set([...balloon, ...swap])];
      const total = hit.reduce((a, v) => a + (v.balloonedMiB ?? 0) + (v.swappedMiB ?? 0) + (v.compressedMiB ?? 0), 0);
      return {
        score: scoreLower(share, [0, 5, 20]), value: hit.length ? `${hit.length} VMs` : 'none',
        title: hit.length ? `${plural(hit.length, 'VM')} ballooning, swapping or compressing memory` : 'No ballooned, swapped or compressed memory',
        detail: hit.length
          ? `${plural(balloon.length, 'VM')} had ballooned memory and ${plural(swap.length, 'VM')} swapped or compressed memory at export time (${fmtGiB(total)} in all). Balloon is a warning of capacity rather than contention by itself; swap or compression means the host could not satisfy the VM's memory, or the VM hit a limit. These counters are sticky, so they can reflect pressure in the past.`
          : 'Every powered-on VM shows zero ballooned, swapped and compressed memory at export time.',
        affected: hit.length, of: read.length,
        examples: top(hit, (v) => (v.balloonedMiB ?? 0) + 4 * ((v.swappedMiB ?? 0) + (v.compressedMiB ?? 0))).map((v) => `${v.name} (${fmtGiB((v.balloonedMiB ?? 0) + (v.swappedMiB ?? 0) + (v.compressedMiB ?? 0))})`),
      };
    },
  },
  {
    id: 'host-memory', lens: 'memory', label: 'Host memory pressure', basis: 'threshold', needs: ['vHost'],
    rule: 'The guide\'s red condition for infrastructure memory: an ESXi host with more than 10 MB ballooned while more than 95% of its memory is consumed. The guide also asks for it to last 10 minutes, which one export cannot show. High consumed memory on its own is fine: the guide calls near 100% an ideal goal.',
    cite: { label: 'Part 2 · Memory alerts', href: '/read/part-2/proactive-operations/alert#memory-alerts' },
    run: ({ activeHosts }) => {
      const read = activeHosts.filter((h) => h.memUsagePct != null && h.vmBalloonedMiB != null);
      if (!read.length) return null;
      const red = read.filter((h) => (h.vmBalloonedMiB ?? 0) > 10 && (h.memUsagePct ?? 0) > 95);
      const limits = read.filter((h) => (h.vmBalloonedMiB ?? 0) > 10 && (h.memUsagePct ?? 0) < 90);
      return {
        score: red.length ? fixed(Math.max(0, 20 - 2 * (red.length - 1))) : 100,
        value: red.length ? `${red.length} ${red.length === 1 ? 'host' : 'hosts'}` : 'none',
        title: red.length ? `${plural(red.length, 'host')} ballooning above 95% consumed` : 'No host meets the memory red condition',
        detail: red.length
          ? `${red.map((h) => `${h.name} (${pct(h.memUsagePct ?? 0)} consumed, ${fmtGiB(h.vmBalloonedMiB ?? 0)} ballooned)`).slice(0, 3).join('; ')}${red.length > 3 ? '; …' : ''}. This is the guide's red condition for infrastructure memory, read at export time.`
          : limits.length
            ? `No host is above 95% consumed while ballooning. ${plural(limits.length, 'host')} balloon while under 90% consumed, which the guide reads as VM memory limits rather than host pressure.`
            : 'No host is above 95% consumed while ballooning at export time.',
        affected: red.length, of: read.length, examples: red.map((h) => h.name).slice(0, 5),
      };
    },
  },
  {
    id: 'n1-memory', lens: 'memory', label: 'Survive a host loss', basis: 'threshold', needs: ['vHost'],
    rule: 'With one host down, the survivors carry its load: average host memory consumed x N/(N-1). The guide\'s line is the balloon point, 99% (balloon only starts after at least 99% is used), so above 99% after a failure is red. The lower edges (90% and 95%) are Isvara\'s.',
    cite: { label: 'Part 3 · Cluster capacity', href: '/read/part-3/provider-objects/capacity#cluster-capacity' },
    run: ({ activeHosts }) => {
      const read = activeHosts.filter((h) => h.memUsagePct != null);
      if (!read.length) return null;
      const n = read.length;
      if (n < 2) return { score: 10, value: '1 host', title: 'A single host cannot survive its own loss', detail: 'One active host: losing it takes every VM in the cluster down; there is no N+1.', affected: 1, of: 1, examples: read.map((h) => h.name) };
      const avg = read.reduce((a, h) => a + (h.memUsagePct ?? 0), 0) / n;
      const post = (avg * n) / (n - 1);
      return {
        score: scoreLower(post, [90, 95, 99]), value: `${pct(post)} after`,
        title: post > 99 ? `Losing a host leaves memory at ${pct(post)}` : `Memory after losing a host: ${pct(post)}`,
        detail: `Average host memory consumed is ${pct(avg)} across ${n} hosts; with one host down the other ${n - 1} would sit at about ${pct(post)}.${post > 99 ? ' That is past the 99% balloon point, so a host failure would put the cluster under memory pressure.' : ''}`,
        affected: post > 90 ? n : 0, of: n, examples: top(read, (h) => h.memUsagePct ?? 0, 3).map((h) => `${h.name} (${pct(h.memUsagePct ?? 0)})`),
      };
    },
  },
  {
    id: 'mem-overcommit', lens: 'memory', label: 'Memory overcommit', basis: 'principle', needs: ['vInfo', 'vHost'],
    rule: 'Configured RAM of powered-on VMs against the hosts\' physical RAM. The guide\'s class-of-service examples run from 1:1 (Gold) to 2:1 (Bronze), and "you typically do not overcommit beyond 2 : 1". The band edges (1.5, 2, 2.5) are Isvara\'s reading of those classes.',
    cite: { label: 'Part 1 · Class of service', href: '/read/part-1/your-private-cloud/service-level-agreement#class-of-service' },
    run: ({ on, activeHosts, svc }) => {
      const phys = activeHosts.reduce((a, h) => a + h.memMiB, 0);
      if (!phys) return null;
      const vram = on.reduce((a, v) => a + v.memMiB, 0);
      const r = vram / phys;
      if (svc) {
        const c = CLASS_RATIO[svc].mem;
        return {
          score: scoreLower(r, [c, c * 1.25, c * 1.5]), value: ratio(r), basis: 'threshold',
          cite: { label: 'Part 1 · Memory overcommit by class', href: '/read/part-1/performance-management/noisy-neighbor#solution' },
          rule: `Graded as a ${svcName(svc)} cluster: the guide's memory SLA table sets ${svcName(svc)} at ${ratio(c)} (Gold 1 : 1, Silver 1.5 : 1, Bronze 2 : 1). At or under it is green; the yellow and orange edges (1.25x and 1.5x the class ratio) are Isvara's.`,
          title: r > c ? `Memory overcommit ${ratio(r)}, over ${svcName(svc)}'s ${ratio(c)}` : `Memory overcommit ${ratio(r)}, within ${svcName(svc)}`,
          detail: `${fmtGiB(vram)} configured on powered-on VMs against ${fmtGiB(phys)} of physical memory; the ${svcName(svc)} class allows ${ratio(c)}.`,
          affected: 0, of: on.length, examples: [],
        };
      }
      return {
        score: scoreLower(r, [1.5, 2, 2.5]), value: ratio(r),
        title: `Memory overcommit ${ratio(r)}`,
        detail: `${fmtGiB(vram)} configured on powered-on VMs against ${fmtGiB(phys)} of physical memory. ${r > 2 ? 'That is beyond the 2:1 the guide says you typically do not exceed.' : r > 1.5 ? 'Within the guide\'s classes, at the Bronze end.' : 'Within the guide\'s Gold to Silver classes.'} Set the cluster's class of service to grade it against that class.`,
        affected: 0, of: on.length, examples: [],
      };
    },
  },
  {
    id: 'cpu-overcommit', lens: 'cpu', label: 'CPU overcommit', basis: 'principle', needs: ['vInfo', 'vHost'],
    rule: 'vCPUs of powered-on VMs per hardware thread ("a VM vCPU maps to a thread, not core"). The guide\'s classes run from 1:1 to 1:4, and 4:1 to a thread (8:1 to a core) is "generally only suitable for lab, dev or simple VDI". Overcommit alone is not a problem if utilisation is low, so pair it with contention. Band edges (2, 3, 4 per thread) are Isvara\'s.',
    cite: { label: 'Part 1 · Class of service', href: '/read/part-1/your-private-cloud/service-level-agreement#class-of-service' },
    run: ({ on, activeHosts, svc }) => {
      const threads = activeHosts.reduce((a, h) => a + h.cores * (h.htActive === false ? 1 : 2), 0);
      if (!threads) return null;
      const vcpus = on.reduce((a, v) => a + v.cpus, 0);
      const r = vcpus / threads;
      const used = activeHosts.filter((h) => h.cpuUsagePct != null);
      const avgCpu = used.length ? used.reduce((a, h) => a + (h.cpuUsagePct ?? 0), 0) / used.length : null;
      if (svc) {
        const c = CLASS_RATIO[svc].cpu;
        return {
          score: scoreLower(r, [c, c * 1.25, c * 1.5]), value: ratio(r), basis: 'threshold',
          rule: `Graded as a ${svcName(svc)} cluster: the guide's class-of-service table sets ${svcName(svc)} overcommit at 1:${c} (Gold 1:1, Silver 1:2, Bronze 1:4), counted per thread. At or under it is green; the yellow and orange edges (1.25x and 1.5x the class ratio) are Isvara's.`,
          title: r > c ? `CPU overcommit ${ratio(r)} per thread, over ${svcName(svc)}'s ${ratio(c)}` : `CPU overcommit ${ratio(r)} per thread, within ${svcName(svc)}`,
          detail: `${vcpus.toLocaleString('en-GB')} vCPUs on powered-on VMs over ${threads.toLocaleString('en-GB')} threads; the ${svcName(svc)} class allows ${ratio(c)}.${avgCpu != null ? ` Hosts averaged ${pct(avgCpu)} CPU usage at export time.` : ''}`,
          affected: 0, of: on.length, examples: [],
        };
      }
      return {
        score: scoreLower(r, [2, 3, 4]), value: ratio(r),
        title: `CPU overcommit ${ratio(r)} per thread`,
        detail: `${vcpus.toLocaleString('en-GB')} vCPUs on powered-on VMs over ${threads.toLocaleString('en-GB')} threads${activeHosts.some((h) => h.htActive == null) ? ' (hyper-threading assumed on where the export does not say)' : ''}.${avgCpu != null ? ` Hosts averaged ${pct(avgCpu)} CPU usage at export time.` : ''} ${r > 4 ? 'Beyond the guide\'s lab and dev level.' : 'The guide: a high overcommit by itself is fine if utilisation is low; contention decides.'} Set the cluster's class of service to grade it against that class.`,
        affected: 0, of: on.length, examples: [],
      };
    },
  },
  {
    id: 'vm-size', lens: 'cpu', label: 'VM size against the host', basis: 'threshold', needs: ['vInfo', 'vHost'],
    rule: 'From the guide: a VM wider than a host\'s cores per socket crosses the NUMA boundary; one above 45% of the host\'s threads is a monster VM (two cannot run at once); and a VM should not exceed the host\'s physical cores. Scored on the worst VM.',
    cite: { label: 'Part 1 · Maximum VM size', href: '/read/part-1/performance-management/noisy-neighbor#solution' },
    run: ({ on, hosts }) => {
      const byName = new Map(hosts.map((h) => [h.name.toLowerCase(), h]));
      const rated = on.map((v) => {
        const h = byName.get(v.host.toLowerCase());
        if (!h || !h.cores) return null;
        const threads = h.cores * (h.htActive === false ? 1 : 2);
        const [s, why] = v.cpus > h.cores ? [10, `more vCPUs than ${h.name}'s ${h.cores} physical cores`]
          : v.cpus > 0.45 * threads ? [35, `over 45% of ${h.name}'s ${threads} threads`]
            : h.coresPerSocket && v.cpus > h.coresPerSocket ? [60, `wider than ${h.name}'s ${h.coresPerSocket} cores per socket (NUMA node)`]
              : [100, ''];
        return { v, s, why };
      }).filter((x): x is { v: Vm; s: number; why: string } => x != null);
      if (!rated.length) return null;
      const bad = rated.filter((x) => x.s < 100).sort((a, b) => a.s - b.s);
      const worst = bad[0];
      return {
        score: worst ? worst.s : 100, value: bad.length ? `${bad.length} VMs` : 'all fit',
        title: worst ? `${plural(bad.length, 'VM')} too wide for their host` : 'Every VM fits its host',
        detail: worst ? `Widest: ${worst.v.name} at ${worst.v.cpus} vCPUs, ${worst.why}.` : 'No VM is wider than its host\'s cores per socket.',
        affected: bad.length, of: rated.length, examples: bad.slice(0, 5).map((x) => `${x.v.name} (${x.v.cpus} vCPU)`),
      };
    },
  },
  {
    id: 'datastore-space', lens: 'storage', label: 'Datastore space', basis: 'threshold', needs: ['vDatastore'],
    rule: 'The guide\'s red level for a datastore is used space over 90%. The lower edges (80% and 85%) are Isvara\'s. Provisioned space beyond capacity (thin provisioning) is the guide\'s leading indicator that you can run out sooner than expected. Scored on the fullest datastore.',
    cite: { label: 'Part 2 · Storage alerts', href: '/read/part-2/proactive-operations/alert#storage-alerts' },
    run: ({ datastores }) => {
      const read = datastores.filter((d) => d.freePct != null && d.capacityMiB > 0);
      if (!read.length) return null;
      const used = (d: Datastore) => 100 - (d.freePct ?? 0);
      const fullest = top(read, used, read.length);
      const over = read.filter((d) => d.provisionedMiB != null && d.provisionedMiB > d.capacityMiB);
      const w = fullest[0];
      const hot = read.filter((d) => used(d) > 80);
      return {
        score: scoreLower(used(w), [80, 85, 90]), value: `${pct(used(w))} used`,
        title: used(w) > 90 ? `Datastore ${w.name} is ${pct(used(w))} full` : `Fullest datastore: ${w.name} at ${pct(used(w))}`,
        detail: `${w.name}: ${fmtGiB(w.freeMiB ?? 0)} free of ${fmtGiB(w.capacityMiB)}.${over.length ? ` ${plural(over.length, 'datastore')} provisioned beyond capacity (thin provisioning), which the guide says can run out sooner than expected.` : ''}`,
        affected: hot.length, of: read.length, examples: fullest.slice(0, 5).map((d) => `${d.name} (${pct(used(d))})`),
      };
    },
  },
  {
    id: 'snapshots', lens: 'storage', label: 'Snapshot age', basis: 'threshold', needs: ['vSnapshot'],
    rule: 'The guide: remove a snapshot within one day of the change, and investigate any lasting beyond a few days; snapshots are not backups and hurt performance when kept. Green up to 1 day, yellow to 3 days, orange to 30; red beyond 30 days is Isvara\'s line. Aged from the export date. Scored on the oldest.',
    cite: { label: 'Part 1 · Consumer objects', href: '/read/part-1/configuration-management/review-list#consumer-objects' },
    run: ({ snapshots, at, vms, inv }) => {
      if (!inv.tabs.includes('vSnapshot') || !vms.length) return null;
      const cons = vms.filter((v) => v.consolidationNeeded);
      const consNote = cons.length ? ` RVTools also flags ${plural(cons.length, 'VM')} as needing disk consolidation.` : '';
      if (!snapshots.length) return { score: 100, value: 'none', title: 'No snapshots', detail: `No snapshots at export time.${consNote}`, affected: 0, of: 0, examples: cons.slice(0, 3).map((v) => v.name) };
      const age = (s: Snapshot) => (s.date ? Math.max(0, (at.getTime() - s.date.getTime()) / 86400000) : 0);
      const oldest = top(snapshots, age, snapshots.length);
      const o = oldest[0];
      const days = Math.floor(age(o));
      const size = snapshots.reduce((a, s) => a + (s.sizeMiB ?? 0), 0);
      const stale = snapshots.filter((s) => age(s) > 1);
      return {
        score: scoreLower(age(o), [1, 3, 30]), value: `${days} days`,
        title: stale.length ? `${plural(stale.length, 'snapshot')} older than a day; oldest ${days} days` : `${plural(snapshots.length, 'snapshot')}, none older than a day`,
        detail: `Oldest: ${o.vm} (${o.name || 'unnamed'}), ${days} days old${o.sizeMiB ? `, ${fmtGiB(o.sizeMiB)}` : ''}. ${plural(snapshots.length, 'snapshot')} hold ${fmtGiB(size)} in all.${consNote}`,
        affected: stale.length, of: snapshots.length, examples: oldest.slice(0, 5).map((s) => `${s.vm} (${Math.floor(age(s))} d)`),
      };
    },
  },
  {
    id: 'guest-disk', lens: 'storage', label: 'Guest disk space', basis: 'principle', needs: ['vPartition'],
    rule: 'The guide wants an alert before a guest partition runs out ("else the OS crashes"). It gives no number, so the bands are Isvara\'s: used over 85% yellow, over 90% orange, over 95% red. Swap partitions are left out; the guide notes they sit near 100%.',
    cite: { label: 'Part 3 · Guest OS storage', href: '/read/part-3/ms-windows/storage' },
    run: ({ partitions }) => {
      const read = partitions.filter((p) => p.freePct != null && !/swap/i.test(p.disk));
      if (!read.length) return null;
      const used = (p: Partition) => 100 - (p.freePct ?? 0);
      const worst = top(read, used, read.length);
      const low = read.filter((p) => used(p) > 85);
      const w = worst[0];
      return {
        score: scoreLower(used(w), [85, 90, 95]), value: `${pct(100 - used(w))} free`,
        title: low.length ? `${plural(low.length, 'guest partition')} over 85% full` : 'Guest partitions have room',
        detail: `Fullest: ${w.vm} ${w.disk}, ${pct(w.freePct ?? 0)} free${w.freeMiB != null ? ` (${fmtGiB(w.freeMiB)})` : ''}.`,
        affected: low.length, of: read.length, examples: worst.filter((p) => used(p) > 85).slice(0, 5).map((p) => `${p.vm} ${p.disk} (${pct(p.freePct ?? 0)} free)`),
      };
    },
  },
  {
    id: 'ha-drs', lens: 'config', label: 'HA and DRS', basis: 'threshold', needs: ['vCluster'],
    rule: 'The guide\'s best practice: HA on, with admission control enabled (reservations are only respected with it), and DRS on and fully automated. HA or admission control off is red; DRS off or not fully automated is yellow.',
    cite: { label: 'Part 2 · Cluster configuration', href: '/read/part-2/configuration/cluster-configuration' },
    run: ({ cfg }) => {
      if (!cfg) return null;
      const issues: [number, string][] = [];
      if (cfg.haEnabled === false) issues.push([10, 'HA is off']);
      else if (cfg.admissionControl === false) issues.push([15, 'HA admission control is off']);
      if (cfg.drsEnabled === false) issues.push([55, 'DRS is off']);
      else if (cfg.drsBehaviour && !/fully/i.test(cfg.drsBehaviour)) issues.push([65, `DRS is ${cfg.drsBehaviour}, not fully automated`]);
      issues.sort((a, b) => a[0] - b[0]);
      return {
        score: issues.length ? issues[0][0] : 100, value: issues.length ? issues[0][1].replace(/^HA admission control is off$/, 'AC off').replace(/ is /, ' ').replace(/, not fully automated$/, '') : 'on',
        title: issues.length ? issues.map((i) => i[1]).join('; ') : 'HA with admission control, and DRS, are on',
        detail: issues.length
          ? `${issues.map((i) => i[1]).join('. ')}.${cfg.haEnabled === false ? ' Without HA, a host failure leaves its VMs down until someone restarts them.' : ''}`
          : `HA is on with admission control${cfg.failoverLevel ? ` (failover level ${cfg.failoverLevel})` : ''}, and DRS is ${cfg.drsBehaviour || 'on'}.`,
        affected: issues.length ? 1 : 0, of: 1, examples: [],
      };
    },
  },
  {
    id: 'tools', lens: 'config', label: 'VMware Tools', basis: 'principle', needs: ['vTools'],
    rule: 'The guide wants Tools installed, running and up to date on every VM, a daily list of outdated ones that stays empty, and at most three Tools versions. It sets no share, so the bands are Isvara\'s: any VM yellow, over 5% orange, over 20% red.',
    cite: { label: 'Part 1 · Consumer objects', href: '/read/part-1/configuration-management/review-list#consumer-objects' },
    run: ({ on }) => {
      const read = on.filter((v) => v.tools != null);
      if (!read.length) return null;
      const bad = read.filter((v) => !/ok/i.test(v.tools ?? '') || v.toolsUpgradeable === true);
      const kind = (v: Vm) => (/notinstalled/i.test(v.tools ?? '') ? 'not installed' : /notrunning/i.test(v.tools ?? '') ? 'not running' : 'out of date');
      const counts = ['not installed', 'not running', 'out of date'].map((k) => [k, bad.filter((v) => kind(v) === k).length] as const).filter(([, n]) => n);
      const share = (bad.length / read.length) * 100;
      return {
        score: bad.length ? Math.min(74, scoreLower(share, [0, 5, 20])) : 100, value: bad.length ? `${bad.length} VMs` : 'all OK',
        title: bad.length ? `VMware Tools ${counts.map(([k, n]) => `${k} on ${n}`).join(', ')}` : 'VMware Tools OK on every powered-on VM',
        detail: bad.length ? `${plural(bad.length, 'powered-on VM')} of ${read.length} need Tools attention: ${counts.map(([k, n]) => `${n} ${k}`).join(', ')}. The guide treats "not installed" as an availability risk as well as a configuration one.` : 'Tools are installed, running and current on every powered-on VM.',
        affected: bad.length, of: read.length, examples: bad.slice(0, 5).map((v) => `${v.name} (${kind(v)})`),
      };
    },
  },
  {
    id: 'limits', lens: 'config', label: 'CPU and memory limits', basis: 'principle', needs: ['vCPU', 'vMemory'],
    rule: 'The guide: avoid limits ("CPU limit and memory limit can result in unpredictable performance. You should downsize the VM instead"). Any limit is yellow; over 5% of VMs orange. The share edge is Isvara\'s.',
    cite: { label: 'Part 1 · Resource management', href: '/read/part-1/configuration-management/review-list#resource-management' },
    run: ({ on, inv }) => {
      if (!inv.tabs.includes('vCPU') && !inv.tabs.includes('vMemory')) return null;
      const read = on;
      if (!read.length) return null;
      const lim = read.filter((v) => v.cpuLimitMHz != null || v.memLimitMiB != null);
      const share = (lim.length / read.length) * 100;
      return {
        score: lim.length ? (share > 5 ? 40 : 62) : 100, value: lim.length ? `${lim.length} VMs` : 'none',
        title: lim.length ? `${plural(lim.length, 'VM')} with a CPU or memory limit` : 'No CPU or memory limits',
        detail: lim.length ? `Limits on ${lim.map((v) => v.name).slice(0, 3).join(', ')}${lim.length > 3 ? ' and others' : ''}. A memory limit also explains ballooning on a host that is not under pressure.` : 'No powered-on VM has a CPU or memory limit set.',
        affected: lim.length, of: read.length,
        examples: lim.slice(0, 5).map((v) => `${v.name} (${[v.cpuLimitMHz != null ? `CPU ${v.cpuLimitMHz} MHz` : '', v.memLimitMiB != null ? `RAM ${fmtGiB(v.memLimitMiB)}` : ''].filter(Boolean).join(', ')})`),
      };
    },
  },
  {
    id: 'host-consistency', lens: 'config', label: 'Host consistency', basis: 'principle', needs: ['vHost'],
    rule: 'The guide: hosts in a cluster should be identical (CPU model, ESXi version and build, and more), and hosts in maintenance mode or disconnected need attention. Any mismatch is yellow; the guide does not grade it further.',
    cite: { label: 'Part 1 · Compute configuration', href: '/read/part-1/configuration-management/review-list#compute' },
    run: ({ hosts }) => {
      if (!hosts.length) return null;
      const distinct = (f: (h: Host) => string) => [...new Set(hosts.map(f).filter(Boolean))];
      const versions = distinct((h) => h.esxVersion), models = distinct((h) => h.cpuModel);
      const maint = hosts.filter((h) => h.maintenance);
      const issues = [
        versions.length > 1 ? `${versions.length} ESXi builds` : '', models.length > 1 ? `${models.length} CPU models` : '',
        maint.length ? `${plural(maint.length, 'host')} in maintenance mode` : '',
      ].filter(Boolean);
      return {
        score: issues.length ? 62 : 100, value: issues.length ? issues[0] : 'identical',
        title: issues.length ? `Hosts differ: ${issues.join(', ')}` : 'Hosts are consistent',
        detail: issues.length ? `${versions.length > 1 ? `ESXi: ${versions.join(' / ')}. ` : ''}${models.length > 1 ? `CPU: ${models.join(' / ')}. ` : ''}${maint.length ? `In maintenance: ${maint.map((h) => h.name).join(', ')}.` : ''}`.trim() : `${plural(hosts.length, 'host')} on one ESXi build and one CPU model.`,
        affected: issues.length ? hosts.length : 0, of: hosts.length, examples: maint.map((h) => h.name).slice(0, 5),
      };
    },
  },
];
/** What each check is, for the pages that list the checks without a report. */
export const checkInfo = (wording: Wording) => checksOf(wording).map(({ id, lens, label, basis, rule, cite, needs }) => ({ id, lens, label, basis, rule, cite, needs }));

// ---- the report -----------------------------------------------------------------------------------
const low = (x: string) => x.toLowerCase();
type Ref = { server: string; datacenter: string; cluster: string };
type Id = { key: string; server: string; datacenter: string; name: string };
const idKey = (r: Ref) => `${low(r.server)}|${low(r.datacenter)}|${low(r.cluster)}`;

/** The clusters in an export, keyed by vCenter, datacenter and name. Rows that leave out the vCenter
 *  or datacenter (some tabs have no Datacenter column) join the cluster they agree with; the most
 *  specific rows are placed first so they define the clusters. */
function clusterIndex(refs: Ref[]) {
  const ids: Id[] = [];
  const exact = new Map<string, Id>();
  const candidates = (r: Ref) => ids.filter((i) =>
    low(i.name) === low(r.cluster)
    && (!r.server || !i.server || low(i.server) === low(r.server))
    && (!r.datacenter || !i.datacenter || low(i.datacenter) === low(r.datacenter)));
  // A row that agrees with two clusters (the same name in two datacenters, on a tab without a
  // Datacenter column) is ambiguous: it is placed nowhere rather than in the wrong one.
  const find = (r: Ref): Id | undefined => {
    const hit = exact.get(idKey(r));
    if (hit) return hit;
    const c = candidates(r);
    return c.length === 1 ? c[0] : undefined;
  };
  const add = (r: Ref) => {
    const id = { key: idKey(r), server: r.server, datacenter: r.datacenter, name: r.cluster };
    ids.push(id); exact.set(id.key, id);
    return id;
  };
  const specific = (r: Ref) => (r.server ? 2 : 0) + (r.datacenter ? 1 : 0);
  for (const r of [...refs].sort((a, b) => specific(b) - specific(a))) if (!exact.has(idKey(r)) && !candidates(r).length) add(r);
  return { ids, find, add };
}

/** A cluster's display name: its own, with the vCenter or datacenter only when another cluster
 *  shares the name. */
function labels(ids: Id[], wording: Wording): Map<string, string> {
  const out = new Map<string, string>();
  for (const id of ids) {
    const name = id.name || wording('health-check', 'cluster-standalone');
    const twins = ids.filter((i) => low(i.name) === low(id.name));
    if (twins.length < 2) { out.set(id.key, name); continue; }
    const differs = (f: 'server' | 'datacenter') => new Set(twins.map((t) => low(t[f]))).size > 1;
    const where = [differs('server') ? id.server : '', differs('datacenter') ? id.datacenter : ''].filter(Boolean).join(' / ');
    out.set(id.key, where ? wording('health-check', 'cluster-label-where', { name, where }) : name);
  }
  return out;
}

/** A class of service read from a cluster's name: "Gold-01", "prod-silver", or the guide's own
 *  naming convention, which puts GLD, SLV or BRZ first ("GLD-SGP-PRD-1"). Whole words only. */
const CLASS_WORD: Record<string, ServiceClass> = { gold: 'gold', gld: 'gold', silver: 'silver', slv: 'silver', bronze: 'bronze', brz: 'bronze' };
export function classFromName(name: string): ServiceClass | null {
  const m = name.toLowerCase().match(/(?:^|[^a-z])(gold|gld|silver|slv|bronze|brz)(?:[^a-z]|$)/);
  return m ? CLASS_WORD[m[1]] : null;
}

function groupBy<T>(xs: T[], key: (x: T) => string | undefined): Map<string, T[]> {
  const m = new Map<string, T[]>();
  for (const x of xs) { const k = key(x); if (k) m.set(k, [...(m.get(k) ?? []), x]); }
  return m;
}

export function analyse(inv: Inventory, options: Options, wording: Wording): Report {
  const CHECKS = checksOf(wording);
  const n = nouns(wording);
  const noCluster = wording('health-check', 'cluster-standalone');
  const at = inv.exportedAt ?? new Date();
  const readings = options.readings ?? [];
  const ref = (x: Ref): Ref => ({ server: x.server, datacenter: x.datacenter, cluster: x.cluster });

  // The VMs by name: per-VM rows that do not name their cluster (and the counters) are placed by them.
  const vmsByName = new Map<string, Vm[]>();
  for (const v of inv.vms) vmsByName.set(low(v.name), [...(vmsByName.get(low(v.name)) ?? []), v]);
  const vmFor = (name: string, server = '', cluster = '', host = '') => {
    const narrow = (xs: Vm[], ok: (v: Vm) => boolean) => { const hit = xs.filter(ok); return hit.length ? hit : xs; };
    let hit = vmsByName.get(low(name)) ?? [];
    if (server) hit = narrow(hit, (v) => low(v.server) === low(server));
    if (cluster) hit = narrow(hit, (v) => low(v.cluster) === low(cluster));
    if (host) hit = narrow(hit, (v) => low(v.host) === low(host));
    return hit[0] as Vm | undefined;
  };

  const index = clusterIndex([
    ...inv.vms.map(ref), ...inv.hosts.map(ref),
    ...inv.clusters.map((c) => ({ server: c.server, datacenter: c.datacenter, cluster: c.name })),
  ]);
  const keyOf = (r: Ref) => index.find(r)?.key;
  const inventoryKeys = new Set([...inv.vms.map(ref), ...inv.hosts.map(ref)].map((r) => keyOf(r)));

  // Contention readings go to the inventory VM of that name when there is one, else to the cluster
  // they name, else to a cluster of their own (the counters can cover clusters the export does not).
  let matched = 0;
  const inExport = (cluster: string) => index.ids.some((i) => low(i.name) === low(cluster));
  const readingKey = readings.map((r) => {
    // A reading for a cluster the export does not cover never borrows a same-named VM elsewhere.
    const vm = !r.cluster || inExport(r.cluster) ? vmFor(r.vm, '', r.cluster, r.host) : undefined;
    if (vm) { matched++; return keyOf(ref(vm))!; }
    const named = index.ids.find((i) => low(i.name) === low(r.cluster));
    return (named ?? index.add({ server: '', datacenter: '', cluster: r.cluster })).key;
  });
  // Each cluster's contention: from its readings, else from a live link's summary for that name.
  const summaries = new Map<string, { vms: number; metrics: ContentionSummary }>();
  for (const [k, rs] of groupBy(readings.map((r, i) => ({ r, k: readingKey[i] })), (x) => x.k)) {
    summaries.set(k, { vms: rs.length, metrics: summarise(rs.map((x) => x.r)) });
  }
  for (const c of options.contention ?? []) {
    const id = index.ids.find((i) => low(i.name) === low(c.cluster)) ?? index.add({ server: '', datacenter: '', cluster: c.cluster });
    if (!summaries.has(id.key)) summaries.set(id.key, { vms: c.vms, metrics: c.metrics });
  }
  const onlyInCounters = inventoryKeys.size ? [...summaries.keys()].filter((k) => !inventoryKeys.has(k)) : [];
  const counted = [...summaries.values()].reduce((a, s) => a + s.vms, 0);

  const group = groupBy;
  const byVm = group(inv.vms, (v) => keyOf(ref(v)));
  const byHost = group(inv.hosts, (h) => keyOf(ref(h)));
  // A datastore without a cluster is shared or standalone: it is not scored against any one cluster.
  const byDs = group(inv.datastores, (d) => (d.cluster ? keyOf(ref(d)) : undefined));
  // A snapshot or partition row that names its cluster counts there; one that does not, at its VM's.
  const placed = (x: Ref & { vm: string }) => {
    if (x.cluster) return keyOf(ref(x));
    const vm = vmFor(x.vm, x.server);
    return vm ? keyOf(ref(vm)) : undefined;
  };
  const bySnap = group(inv.snapshots, placed);
  const byPart = group(inv.partitions, placed);
  const cfgOf = new Map<string, ClusterCfg>();
  for (const c of inv.clusters) {
    const k = keyOf({ server: c.server, datacenter: c.datacenter, cluster: c.name });
    if (k && !cfgOf.has(k)) cfgOf.set(k, c);
  }
  const label = labels(index.ids, wording);

  // Hosts outside any cluster cannot fail over to one another: the failover checks do not apply.
  const CLUSTER_ONLY = new Set(['n1-memory', 'ha-drs']);
  const standalone = new Set(index.ids.filter((i) => !i.name).map((i) => i.key));
  const clusters: ClusterReport[] = index.ids.map((id) => {
    const vms = byVm.get(id.key) ?? [];
    const on = vms.filter((v) => v.poweredOn && !v.template);
    const hosts = byHost.get(id.key) ?? [];
    const activeHosts = hosts.filter((h) => !h.maintenance);
    const set = options.classes?.[id.key];
    const named = classFromName(id.name);
    const svc = set !== undefined ? set : named;
    const name = label.get(id.key) ?? (id.name || noCluster);
    const sum = summaries.get(id.key);
    const ctx: Ctx = {
      name, vms, on, hosts, activeHosts, at, inv, cfg: cfgOf.get(id.key),
      datastores: byDs.get(id.key) ?? [], snapshots: bySnap.get(id.key) ?? [], partitions: byPart.get(id.key) ?? [],
      svc, contention: sum?.metrics ?? null,
    };
    const checks: CheckResult[] = CHECKS.map((c) => {
      const base = { id: c.id, lens: c.lens, label: c.label, basis: c.basis, rule: c.rule, cite: c.cite };
      if (standalone.has(id.key) && CLUSTER_ONLY.has(c.id)) {
        return { ...base, score: null, band: null, value: wording('health-check', 'value-not-applicable'), title: wording('health-check', 'check-standalone-title', { label: c.label }), detail: wording('health-check', 'check-standalone-detail'), affected: 0, of: 0, examples: [] };
      }
      const r = c.run(ctx);
      return r
        ? { ...base, ...r, band: r.score == null ? null : band(r.score) }
        : { ...base, score: null, band: null, value: wording('health-check', 'value-no-data'), title: wording('health-check', 'check-not-in-export-title', { label: c.label }), detail: needsText(c, wording), affected: 0, of: 0, examples: [] };
    });
    const scored = checks.filter((c) => c.score != null);
    const score = weighted(scored.map((c) => c.score as number));
    const byLens = Object.fromEntries(LENS_IDS.map((lens) => {
      const inLens = scored.filter((c) => c.lens === lens);
      return [lens, inLens.length ? inLens.reduce((a, b) => ((b.score as number) < (a.score as number) ? b : a)) : null];
    })) as Record<Lens, CheckResult | null>;
    const worst = scored.length ? scored.reduce((a, b) => ((b.score as number) < (a.score as number) ? b : a)) : null;
    return {
      key: id.key, name, server: id.server, datacenter: id.datacenter,
      svc, svcFromName: set === undefined && named != null, readings: sum?.vms ?? 0,
      signals: METRICS.flatMap((m) => {
        const s = sum?.metrics[m];
        return s ? [{ metric: m, value: s.value, vm: s.vm, depth: s.depth, over: s.over, of: s.of, score: scoreFor(m, s.depth).score }] : [];
      }),
      hosts: hosts.length, vms: vms.length, vmsOn: on.length, templates: vms.filter((v) => v.template).length,
      vcpusOn: on.reduce((a, v) => a + v.cpus, 0), threads: activeHosts.reduce((a, h) => a + h.cores * (h.htActive === false ? 1 : 2), 0),
      vramOnGiB: Math.round(gib(on.reduce((a, v) => a + v.memMiB, 0))), physGiB: Math.round(gib(activeHosts.reduce((a, h) => a + h.memMiB, 0))),
      checks, lenses: byLens, score, band: band(score), worst, scored: scored.length,
    };
  }).filter((c) => c.vms || c.hosts || c.readings || c.checks.some((k) => k.score != null))
    .sort((a, b) => a.score - b.score);

  const sourceOps = wording('health-check', 'source-ops-export'), sourceRvtools = wording('health-check', 'source-rvtools-export');
  const findings: Finding[] = clusters
    .flatMap((c) => c.checks.filter((k) => k.score != null && k.score < 75).map((k) => ({
      ...k, cluster: c.name, clusterKey: c.key,
      ask: wording('health-check', 'finding-ask', { cluster: c.name, source: k.lens === 'contention' ? sourceOps : sourceRvtools, title: k.title, detail: k.detail }),
    })))
    .sort((a, b) => (a.score as number) - (b.score as number) || b.affected - a.affected);

  // Things to review that the guide frames as reclamation or design, not as a band.
  const review: ReviewItem[] = [];
  for (const c of clusters) {
    const off = (byVm.get(c.key) ?? []).filter((v) => !v.poweredOn && !v.template);
    if (off.length) {
      const held = off.reduce((a, v) => a + (v.provisionedMiB || v.inUseMiB), 0);
      const count = n.poweredOffVm(off.length), size = fmtGiB(held);
      review.push({ kind: 'powered-off', cluster: c.name, count: off.length, title: wording('health-check', 'review-powered-off-title', { count, size }), detail: wording('health-check', 'review-powered-off-detail'), cite: { label: wording('health-check', 'review-powered-off-cite'), href: '/read/part-1/capacity-management#powered-off-vm' } });
    }
    if (c.hosts > 0 && c.hosts < 5 && !standalone.has(c.key)) {
      const count = n.host(c.hosts), share = pct(100 / c.hosts);
      review.push({ kind: 'ha-overhead', cluster: c.name, count: c.hosts, title: wording('health-check', 'review-ha-overhead-title', { count, share }), detail: wording('health-check', 'review-ha-overhead-detail'), cite: { label: wording('health-check', 'cite-compute-configuration'), href: '/read/part-1/configuration-management#compute' } });
    }
  }
  const orphans = inv.health.filter((h) => /zombie|orphan/i.test(h.message) || /zombie|orphan/i.test(h.type));
  if (orphans.length) {
    const count = n.orphan(orphans.length);
    review.push({ kind: 'orphans', cluster: wording('health-check', 'review-cluster-estate'), count: orphans.length, title: wording('health-check', 'review-orphans-title', { count }), detail: wording('health-check', 'review-orphans-detail'), cite: { label: wording('health-check', 'review-orphans-cite'), href: '/read/part-2/capacity#datastore-analyzis' } });
  }

  // The contention checks are a second, optional input: the screen offers it rather than listing it.
  const hasInventory = inventoryKeys.size > 0;
  const skipped = hasInventory
    ? CHECKS.filter((c) => c.lens !== 'contention' && clusters.every((cl) => cl.checks.find((k) => k.id === c.id)?.score == null))
      .map((c) => skippedText(c, wording))
    : [];
  // VM-weighted; a cluster known only from the counters weighs by its readings.
  const weight = (c: ClusterReport) => c.vms || c.readings;
  const rated = clusters.filter((c) => c.scored > 0);
  const total = rated.reduce((a, c) => a + weight(c), 0);
  const estateScore = total ? Math.round(rated.reduce((a, c) => a + c.score * weight(c), 0) / total) : weighted(rated.map((c) => c.score));

  return {
    exportedAt: inv.exportedAt ? inv.exportedAt.toISOString() : null, rvtoolsVersion: inv.rvtoolsVersion, servers: inv.servers, tabs: inv.tabs,
    totals: {
      clusters: clusters.length, hosts: inv.hosts.length, vms: hasInventory ? inv.vms.filter((v) => !v.template).length : counted,
      vmsOn: inv.vms.filter((v) => v.poweredOn && !v.template).length,
      templates: inv.vms.filter((v) => v.template).length, datastores: inv.datastores.length, snapshots: inv.snapshots.length,
    },
    estateScore, estateBand: band(estateScore), clusters, findings, review, skipped, notes: [],
    contention: summaries.size ? { vms: counted, matched, onlyInCounters: onlyInCounters.map((k) => label.get(k) ?? k), live: options.live ?? null } : null,
    inventory: inv, readings, options,
  };
}

/** The areas any cluster has a reading for: Contention only when the counters were loaded. */
export const lensesIn = (r: Report, wording: Wording) => lenses(wording).filter((l) => r.clusters.some((c) => c.lenses[l.id]));

/** The same report with a cluster's class of service set (null = none, overriding its name). */
export function withClass(r: Report, key: string, svc: ServiceClass | null, wording: Wording): Report {
  return { ...analyse(r.inventory, { ...r.options, classes: { ...r.options.classes, [key]: svc } }, wording), notes: r.notes };
}

/** The same report with the four counters added (or replaced). */
export function withReadings(r: Report, readings: VmReading[], wording: Wording): Report {
  return { ...analyse(r.inventory, { ...r.options, readings }, wording), notes: r.notes };
}

/** The report with the notes of reading the file written in words (main thread). */
export function withNotes(r: Report, wording: Wording): Report {
  return { ...r, notes: r.inventory.notes.map((n) => noteText(wording, n)) };
}
