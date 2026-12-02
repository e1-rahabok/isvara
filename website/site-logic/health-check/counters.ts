// The four contention counters per VM (CPU ready, memory latency, disk latency, dropped packets).
// RVTools carries none of these, so this is the second input to the health check: it adds the
// Operations Score to the clusters an RVTools export describes, or scores clusters on its own. They
// arrive two ways: a CSV a VCF Operations view exports (parsed here, headers matched loosely so an
// export works without renaming: "CPU|Ready (%)", "Memory Latency", "Virtual Disk Latency (ms)",
// ...), or live, through the MCP server's health_check tool, which an agent feeds from VCF
// Operations and which hands back a link carrying each cluster's summary (`LivePayload`). Pure: the
// scoring is site-logic/calculators/opsScore.ts, the one curve Ask, the dial and the MCP server share.
import { scoreFor, type Metric } from '@/site-logic/calculators/opsScore';
import { csvRows } from './csv';

/** One VM's four counters. A counter the source did not carry is NaN, and is left out of that
 *  indicator rather than read as a perfect 0. */
export type VmReading = { cluster: string; host: string; vm: string } & Record<Metric, number>;
export const METRICS: Metric[] = ['cpu_ready', 'mem_latency', 'disk_latency', 'dropped_packets'];

/** Where each indicator is explained in the guide (verified by check-links). */
export const CONTENTION_READ: Record<Metric, `/read/${string}`> = {
  cpu_ready: '/read/part-3/cpu#contention-metrics',
  mem_latency: '/read/part-3/memory#contention-metrics',
  disk_latency: '/read/part-3/storage#storage',
  dropped_packets: '/read/part-3/network#network',
};
export const CONTENTION_NAME: Record<Metric, string> = {
  cpu_ready: 'CPU ready', mem_latency: 'Memory latency', disk_latency: 'Disk latency', dropped_packets: 'Dropped packets',
};

type Role = Metric | 'cluster' | 'host' | 'vm';
const ROLES: [Role, (n: string) => boolean, string][] = [
  ['cpu_ready', (n) => n.includes('ready'), 'CPU ready (%)'],
  ['mem_latency', (n) => n.includes('mem') && (n.includes('latency') || n.includes('contention')), 'memory latency (%)'],
  ['disk_latency', (n) => (n.includes('disk') || n.includes('storage')) && n.includes('latency'), 'disk latency (ms)'],
  ['dropped_packets', (n) => n.includes('drop'), 'dropped packets (count)'],
  ['cluster', (n) => n.includes('cluster'), 'cluster'],
  ['host', (n) => n.includes('host') || n.includes('esxi'), 'host'],
  ['vm', (n) => n === 'vm' || n === 'name' || n === 'object' || n.includes('vmname') || n.includes('virtualmachine'), 'VM name'],
];
const REQUIRED: Role[] = ['cluster', 'vm', 'cpu_ready', 'mem_latency', 'disk_latency', 'dropped_packets'];

export const TEMPLATE =
  'cluster,host,vm,cpu_ready,mem_latency,disk_latency,dropped_packets\n' +
  'prod-01,esx-prod-01,vm-app-114,3.1,0.4,9,0\n' +
  'prod-01,esx-prod-02,vm-db-021,1.2,0.1,11,0\n' +
  'dev-01,esx-dev-01,vm-ci-runner-12,7.8,2.9,12,0\n';

/** A counter cell. A lone comma or dot is the decimal mark (a European Excel writes 2,1, and a
 *  counter like 0.125 is never thousands); repeated ones, or both kinds, group thousands. A trailing
 *  unit is tolerated ("9 ms"). Blank or unreadable is NaN: not scored, never a perfect 0. */
const num = (s: string | undefined) => {
  let t = (s ?? '').trim().replace(/[a-z\u00b5/%\s]+$/i, '').replace(/\s/g, '');
  if (!t) return NaN;
  const commas = (t.match(/,/g) ?? []).length, dots = (t.match(/\./g) ?? []).length;
  if (commas && dots) t = t.lastIndexOf(',') > t.lastIndexOf('.') ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '');
  else if (commas > 1) t = t.replace(/,/g, '');
  else if (dots > 1) t = t.replace(/\./g, '');
  else t = t.replace(',', '.');
  const n = Number(t);
  return Number.isFinite(n) ? Math.max(0, n) : NaN;
};

/** True when a header row carries the four counters (so a CSV is this export, not an RVTools tab). */
export function looksLikeCounters(header: unknown[]): boolean {
  const n = header.map((h) => String(h ?? '').toLowerCase().replace(/[^a-z0-9]/g, ''));
  return METRICS.every((m) => n.some((x) => ROLES.find(([r]) => r === m)![1](x)));
}

export function parseCounters(text: string): { rows: VmReading[]; skipped: number } {
  const all = csvRows(text);
  if (all.length < 2) throw new Error('The file has no data rows.');
  const col = new Map<Role, number>();
  all[0].forEach((h, i) => {
    const n = h.toLowerCase().replace(/[^a-z0-9]/g, '');
    const role = ROLES.find(([r, match]) => !col.has(r) && match(n));
    if (role) col.set(role[0], i);
  });
  const missing = REQUIRED.filter((r) => !col.has(r)).map((r) => ROLES.find(([x]) => x === r)![2]);
  if (missing.length) throw new Error(`No column for ${missing.join(', ')}. The template shows the expected headers.`);
  const at = (r: string[], role: Role) => (col.has(role) ? r[col.get(role)!]?.trim() ?? '' : '');
  let skipped = 0;
  const rows: VmReading[] = [];
  for (const r of all.slice(1)) {
    const cluster = at(r, 'cluster'), vm = at(r, 'vm');
    if (!cluster || !vm) { skipped++; continue; }
    rows.push({
      cluster, vm, host: at(r, 'host'),
      cpu_ready: num(at(r, 'cpu_ready')), mem_latency: num(at(r, 'mem_latency')),
      disk_latency: num(at(r, 'disk_latency')), dropped_packets: num(at(r, 'dropped_packets')),
    });
  }
  if (!rows.length) throw new Error('No rows had both a cluster and a VM name.');
  return { rows, skipped };
}

/** One cluster on one indicator: its depth (the average of worsts, below; scored on the Operations
 *  Score curve), the worst VM and its reading, how many VMs are over the threshold (breadth), out of
 *  how many carry the counter, and the worst few over it. Same maths as the dial. It is all the report
 *  needs, so it is also what travels in a live link instead of every VM's row. */
export type MetricSummary = { value: number; vm: string; depth: number; of: number; over: number; examples: [vm: string, value: number][] };

/** The share of a cluster's VMs whose readings make its depth. The guide's "average of worsts"
 *  (Part 3, Average of Worsts): average every value from the 95th percentile up, not the single
 *  worst, which can be one outlier VM and cannot tell a lone VM from a population problem. A
 *  cluster of 20 VMs or fewer is just its worst VM, as before. */
export const DEPTH_SHARE = 0.05;
export const averageOfWorsts = (values: number[]): number => {
  const top = values.slice().sort((a, b) => b - a).slice(0, Math.max(1, Math.ceil(values.length * DEPTH_SHARE)));
  return top.reduce((a, b) => a + b, 0) / top.length;
};
export type ContentionSummary = Partial<Record<Metric, MetricSummary>>;
export type ClusterContention = { cluster: string; vms: number; metrics: ContentionSummary };

export function summarise(rows: VmReading[]): ContentionSummary {
  const out: ContentionSummary = {};
  for (const m of METRICS) {
    const has = rows.filter((r) => Number.isFinite(r[m]));
    if (!has.length) continue;
    const worst = has.reduce((a, b) => (b[m] > a[m] ? b : a));
    const over = has.filter((r) => scoreFor(m, r[m]).breach).sort((a, b) => b[m] - a[m]);
    out[m] = { value: worst[m], vm: worst.vm, depth: averageOfWorsts(has.map((r) => r[m])), of: has.length, over: over.length, examples: over.slice(0, 5).map((r) => [r.vm, r[m]]) };
  }
  return out;
}

/** The readings rolled up by the cluster each names. */
export function summariseByCluster(rows: VmReading[]): ClusterContention[] {
  const by = new Map<string, VmReading[]>();
  for (const r of rows) {
    const list = by.get(r.cluster);
    if (list) list.push(r); else by.set(r.cluster, [r]);
  }
  return [...by].map(([cluster, rs]) => ({ cluster, vms: rs.length, metrics: summarise(rs) }));
}

// ---- the live link --------------------------------------------------------------------------------
// The MCP tool's result opens on the health check through a link whose fragment (#live=...) carries
// this payload, JSON, deflated, base64url. A fragment never reaches the server, so the VM names stay
// between the agent and the reader's browser. Anyone can craft a link, so it is parsed strictly.
export type LivePayload = { v: 1; at: string; source: string; clusters: ClusterContention[] };
export const LIVE_PREFIX = '#live=';
/** The most clusters a live result carries: the MCP tool refuses more, and the page rejects more. */
export const MAX_LIVE_CLUSTERS = 2000;

export function parseLive(json: unknown): LivePayload {
  const bad = (why: string): never => { throw new Error(`That live link is not a health-check result (${why}).`); };
  const o = json as Partial<LivePayload>;
  if (!o || typeof o !== 'object' || o.v !== 1) bad('unknown version');
  if (!Array.isArray(o.clusters) || !o.clusters.length) bad('no clusters');
  if (o.clusters!.length > MAX_LIVE_CLUSTERS) bad('too many clusters');
  const text = (v: unknown, max = 200) => (typeof v === 'string' ? v.slice(0, max) : '');
  const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : NaN);
  const clusters = o.clusters!.map((c): ClusterContention => {
    const metrics: ContentionSummary = {};
    for (const m of METRICS) {
      const s = (c?.metrics as Record<string, Partial<MetricSummary>> | undefined)?.[m];
      if (!s || !Number.isFinite(n(s.value))) continue;
      metrics[m] = {
        value: n(s.value), vm: text(s.vm), depth: Number.isFinite(n(s.depth)) ? n(s.depth) : n(s.value), of: Math.round(n(s.of)) || 0, over: Math.round(n(s.over)) || 0,
        examples: (Array.isArray(s.examples) ? s.examples : []).slice(0, 5)
          .filter((e): e is [string, number] => Array.isArray(e) && Number.isFinite(n(e[1])))
          .map((e) => [text(e[0]), n(e[1])]),
      };
    }
    return { cluster: text(c?.cluster) || 'Unnamed cluster', vms: Math.round(n(c?.vms)) || 0, metrics };
  }).filter((c) => Object.keys(c.metrics).length);
  if (!clusters.length) bad('no counters');
  const at = text(o.at, 40);
  return { v: 1, at: Number.isFinite(Date.parse(at)) ? at : '', source: text(o.source, 80) || 'VCF Operations', clusters };
}
