// Data and pure helpers for the Signal design. Ported from the Claude Design file
// "Isvara Signal v3", with its mock maths swapped for the real thing: every score here comes from
// site-logic/calculators/opsScore.ts (the one curve the site, iO and the MCP server share), chapter counts come from
// the generated page manifest, download sizes from the Blob manifest, and every /read link is
// checked by `npm run check-links`. The one sample left is the health-check estate, which says so
// on screen and is replaced by any per-VM counter export the reader loads.
import books from '@/book/books.json';
import blobVersions from '@/site-logic/common/downloads-version.json';
import { pagesForBook, type BookPage } from '@/site-logic/book-reading/bookPages';
import { THRESHOLDS, scoreFor, type Metric } from '@/site-logic/calculators/opsScore';
import type { Report } from '@/site-logic/health-check/analyse';

// ---- Routes ------------------------------------------------------------------------------------
// Every screen is a real route inside one persistent shell (app/layout.tsx -> Shell), so state
// survives moving between them and every screen has a shareable URL.
export type Page =
  | 'home' | 'assess' | 'result' | 'healthCheck' | 'map' | 'ask' | 'guide' | 'read' | 'tools' | 'tool' | 'score'
  | '2am' | 'mcp' | 'download' | 'team' | 'fleet' | 'applications'
  // Anything else (a 404, the admin digest): no screen of the design.
  | 'other';
export const PATH: Record<Exclude<Page, 'read' | 'tool' | 'other'>, string> = {
  home: '/', assess: '/assess', result: '/result', healthCheck: '/health-check', map: '/guide#map',
  ask: '/ask', guide: '/guide', tools: '/tools', score: '/tools/ops-score',
  '2am': '/2am', mcp: '/mcp', download: '/download', team: '/team', fleet: '/fleet', applications: '/applications',
};
export function pageOf(pathname: string | null): Page {
  const [a, b] = (pathname ?? '').replace(/^\//, '').split('/');
  if (!a) return 'home';
  if (a === 'tools') return b === 'ops-score' ? 'score' : b ? 'tool' : 'tools';
  if (a === 'read') return 'read';
  return (Object.keys(PATH) as Page[]).includes(a as Page) ? (a as Page) : 'other';
}

/** Where a button leads: a screen, a book's overview (`book:<id>`), or any site path. */
export type Target = Exclude<Page, 'read' | 'tool' | 'other'> | `book:${string}` | `/${string}`;

/** The URL for a target. Site paths (/read/..., /tools/..., assets, APIs) pass through unchanged. */
export function hrefFor(t: Target | string): string {
  if (t.startsWith('book:')) return `/guide/${t.slice(5)}`;
  if (!t.startsWith('/')) return PATH[t as keyof typeof PATH] ?? '/';
  return t;
}

// ---- Questions ---------------------------------------------------------------------------------
// The four "Try asking" questions. These are byte-identical to the keys of
// site-logic/answering/sample-answers.json, so the chat route answers them from its cache at no model cost.
export const QUESTIONS = [
  'How do I quantify a VM’s performance?',
  'How do I quantify a vSphere cluster’s performance?',
  'Why is my ESXi CPU Usage (%) higher than CPU Utilization (%)?',
  'Why does the VM memory differ from the one shown in the Guest OS?',
];

// ---- The four service-level indicators ---------------------------------------------------------
export const METRICS: Metric[] = ['cpu_ready', 'mem_latency', 'disk_latency', 'dropped_packets'];

type SliMeta = { name: string; max: number; step: number; def: number; desc: string; hint: string; read: `/read/${string}`; node: string };
export const SLI: Record<Metric, SliMeta> = {
  cpu_ready: {
    name: 'CPU ready', max: 12, step: 0.1, def: 2.2, node: 'cpu',
    desc: 'Time a vCPU was ready to run but waited for a physical core. The first sign a cluster is queueing.',
    hint: 'Share of time a vCPU was ready to run but waited for a physical core.',
    read: '/read/part-3/cpu#contention-metrics',
  },
  mem_latency: {
    name: 'Memory latency', max: 5, step: 0.1, def: 0.6, node: 'mem',
    desc: 'Time a VM waited on memory that was swapped or compressed. Free memory is not fast memory.',
    hint: 'Share of time the VM waited on swapped or compressed memory.',
    read: '/read/part-3/memory#contention-metrics',
  },
  disk_latency: {
    name: 'Disk latency', max: 50, step: 1, def: 14, node: 'disk',
    desc: 'Round-trip time for a VM’s storage I/O. The counter behind complaints that arrive in waves.',
    hint: 'Peak storage round-trip time seen by the VM.',
    read: '/read/part-3/storage#storage',
  },
  dropped_packets: {
    name: 'Dropped packets', max: 10, step: 1, def: 0, node: 'score',
    desc: 'Packets dropped at the VM’s virtual NIC. Pings sample the path; this counts every packet.',
    hint: 'Packets dropped at the VM’s virtual NIC in each sample period. Zero tolerance.',
    read: '/read/part-3/network#network',
  },
};

/** A reading's unit as people read it: the packet counter's axis unit is "count", shown as packets. */
export const unitOf = (m: Metric): string => (THRESHOLDS[m].unit === 'count' ? 'packets' : THRESHOLDS[m].unit);
export const scoreOf = (m: Metric, v: number) => scoreFor(m, v).score;
export const fmtValue = (m: Metric, v: number) => (SLI[m].step < 1 ? Number(v).toFixed(1) : String(Math.round(v)));

export type BandName = 'green' | 'yellow' | 'orange' | 'red';
export function bandOf(score: number): [BandName, string] {
  return score >= 75 ? ['green', 'var(--green)'] : score >= 50 ? ['yellow', 'var(--yellow)'] : score >= 25 ? ['orange', 'var(--orange)'] : ['red', 'var(--red)'];
}

const trim = (n: number) => String(Math.round(n * 100) / 100);
/** The legend's "where each band ends" column for the dial. */
export function bandLimits(m: Metric): string[] {
  const u = unitOf(m);
  if (m === 'dropped_packets') return ['= 0 ' + u, '·', '·', '≥ 1 ' + u + ' → 0'];
  const t = THRESHOLDS[m].limit;
  return [1, 2, 3, 4].map((k) => '≤ ' + trim(k * t) + ' ' + u + (k === 4 ? ' → 0' : ''));
}

// ---- The guide ---------------------------------------------------------------------------------
type BookRow = { id: string; title: string; altitude: string; byline: string; words: number };
export type Part = BookRow & { n: string; name: string; desc: string; pages: BookPage[]; first: string };
const PART_DESC: Record<string, string> = {
  'exec-summary': 'The whole idea in one sitting, for IT leaders.',
  'part-1': 'The pillars of IT operations management, and a paradigm that corrects decade-old ‘best practice’.',
  'part-2': 'Dashboards, alerts and reports that put the concepts to work, for each persona.',
  'part-3': 'The reference: the metrics behind Part 2’s dashboards, reports and alerts.',
  'part-4': 'Super metrics, automation and the terms of the trade: building your own metrics and views.',
};
export const PARTS: Part[] = (books as BookRow[]).map((b, i) => {
  const pages = pagesForBook(b.id);
  return {
    ...b, n: '0' + i, name: b.id === 'exec-summary' ? b.title : b.altitude, desc: PART_DESC[b.id] ?? '',
    pages, first: `/read/${b.id}/${pages[0]?.slug ?? ''}`,
  };
});
export const partById = (id: string) => PARTS.find((p) => p.id === id) ?? PARTS[1];
/** Parts 1-4 (the Executive Summary is the way in, not a Part). */
export const NUMBERED = PARTS.filter((p) => p.id !== 'exec-summary');
export const CHAPTERS = NUMBERED.reduce((a, p) => a + p.pages.length, 0);
export const readTime = (words: number) => {
  const min = words / 240;
  return min < 90 ? `about ${Math.round(min)} min` : `about ${(min / 60).toFixed(1)} h`;
};

// ---- Tools -------------------------------------------------------------------------------------
type ToolRow = [n: string, kicker: string, name: string, desc: string, cta: string, slug: string];
export const TOOL_GROUPS: { name: string; short: string; color: string; tools: ToolRow[] }[] = [
  { name: 'Define good', short: 'Set the standard, and know where you stand against it.', color: 'var(--yellow)', tools: [
    ['01', 'The agreement', 'SLA Builder', 'Set your service classes and indicators, and export the SLA.', 'Build an SLA', 'sla-builder'],
    ['02', 'The assessment', 'Operations Maturity', 'Fifteen questions across the guide\'s five SP5 areas.', 'Assess your operations', 'maturity']] },
  { name: 'Measure & operate', short: 'Put a number on contention, then run by the right screen.', color: 'var(--accent)', tools: [
    ['03', 'The dial', 'Operations Score', 'Score a measured signal against its indicator.', 'Open the dial', 'ops-score'],
    ['04', 'The instrument', 'Cluster KPI', 'Depth and breadth in one score: one red weighs as much as eight greens.', 'Simulate the KPI', 'cluster-kpi'],
    ['05', 'The formula', 'Super Metric Builder', 'Copy the exact VCF Operations super-metric syntax.', 'Compose a super metric', 'super-metric'],
    ['06', 'The screens', 'Dashboard Blueprint', 'The dashboards, alerts and reports for each persona.', 'Design the dashboards', 'dashboard-blueprint']] },
  { name: 'Plan & prove', short: 'Size it, survive a host loss, and fund it.', color: 'var(--green)', tools: [
    ['07', 'Capacity', 'Capacity Planner', 'Size Gold, Silver and Bronze classes on your hosts.', 'Open the Planner', 'capacity-planner'],
    ['08', 'Resilience', 'Failover Capacity', 'What is left when hosts fail.', 'Model a host loss', 'failover-capacity'],
    ['09', 'Cost & price', 'Cost & Price Calculator', 'Private-cloud cost and savings against the public cloud.', 'Open the calculator', 'cost-calculator']] },
  { name: 'Diagnose & prevent', short: 'The finite list of checks when it is slow anyway.', color: 'var(--orange)', tools: [
    ['10', 'The method', 'Advanced Troubleshooting', 'The five checks any slowness reduces to.', 'Walk the map', 'advanced-troubleshooting']] },
];
export const TOOL_OUT: Record<string, [string, string]> = {
  '01': ['SLA document', 'guide'], '02': ['Maturity level', 'guide'], '03': ['0-100 score', 'guide'], '04': ['Cluster KPI', 'guide + docs'],
  '05': ['Super-metric syntax', 'guide + docs'], '06': ['Dashboard set', 'guide + docs'], '07': ['Capacity plan', 'guide'],
  '08': ['Failover verdict', 'guide + docs'], '09': ['Business case', 'guide'], '10': ['Troubleshooting map', 'guide'],
};
/** Every tool's route: the dial (03) is its own screen, the other eight calculators are Signal
 *  layouts over the maths in site-logic/calculators/* (user-interface/tools), and the troubleshooting canvas (10)
 *  is drawn in the older tool primitives, re-skinned in place (see screens/ToolFrame). */
export const toolTarget = (slug: string): Target => `/tools/${slug}`;
export const TOOL_SLUGS = TOOL_GROUPS.flatMap((g) => g.tools.map((t) => t[5]));

// ---- Self-assessment ---------------------------------------------------------------------------
export type Area = { key: string; area: string; q: string; reads: [string, Target][] };
export const AREAS: Area[] = [
  { key: 'define', area: 'Define good', q: 'Do your tenants have an agreed SLA with measurable indicators?', reads: [['Part 1 · Concepts', 'book:part-1'], ['Tool 01 · SLA Builder', '/tools/sla-builder']] },
  { key: 'measure', area: 'Measure', q: 'Do you measure contention per VM, not only utilisation per host?', reads: [['Part 3 · Counters', 'book:part-3'], ['Tool 03 · Operations Score', 'score']] },
  { key: 'operate', area: 'Operate', q: 'Does each persona have its own dashboards, alerts and reports?', reads: [['Part 2 · Consumption', 'book:part-2'], ['Tool 06 · Dashboard Blueprint', '/tools/dashboard-blueprint']] },
  { key: 'plan', area: 'Plan & prove', q: 'Can you say whether each cluster survives losing a host at peak?', reads: [['Tool 08 · Failover Capacity', '/tools/failover-capacity'], ['Tool 07 · Capacity Planner', '/tools/capacity-planner']] },
  { key: 'diagnose', area: 'Diagnose', q: 'When something is slow, do you work from a fixed list of checks?', reads: [['Tool 10 · Advanced Troubleshooting', '/tools/advanced-troubleshooting'], ['Part 4 · Miscellaneous', 'book:part-4']] },
];
export const PERF_READS: [string, Target][] = [['Part 1 · Concepts', 'book:part-1'], ['Tool 03 · Operations Score', 'score']];

// ---- The guide map -----------------------------------------------------------------------------
export type MapNode = { l: string; x: number; y: number; part?: string; d: string; to: Target };
export const MAP_NODES: Record<string, MapNode> = {
  exec: { l: 'Executive Summary', x: 500, y: 60, part: '00', d: 'The whole idea in one sitting, for IT leaders.', to: 'book:exec-summary' },
  p1: { l: 'Concepts', x: 230, y: 210, part: '01', d: `The pillars of IT operations management, and a paradigm that corrects decade-old ‘best practice’. ${partById('part-1').pages.length} chapters.`, to: 'book:part-1' },
  p2: { l: 'Consumption', x: 790, y: 210, part: '02', d: `Dashboards, alerts and reports that put the concepts to work, for each persona. ${partById('part-2').pages.length} chapters.`, to: 'book:part-2' },
  p3: { l: 'Counters', x: 500, y: 450, part: '03', d: `The reference: the metrics behind the dashboards, reports and alerts. ${partById('part-3').pages.length} chapters.`, to: 'book:part-3' },
  p4: { l: 'Miscellaneous', x: 880, y: 420, part: '04', d: `Super metrics, automation and terminology: building your own metrics and views. ${partById('part-4').pages.length} chapters.`, to: 'book:part-4' },
  good: { l: 'Defining good', x: 95, y: 90, d: 'Until you’ve defined good, every complaint is a crisis.', to: '/read/exec-summary/what-does-good-look-like#what-does-good-look-like' },
  sli: { l: 'Service-level indicators', x: 330, y: 110, d: 'One agreed threshold per resource, set with the tenant before anything goes wrong.', to: '/read/part-1/service-level-agreement#service-level-agreement' },
  contention: { l: 'Contention', x: 300, y: 340, d: 'Contention is proof of slowness: the time a VM waits for a resource it asked for.', to: '/read/part-1/performance--capacity#contention-vs-consumption' },
  score: { l: 'Operations Score', x: 560, y: 285, d: 'The four-band 0-100 score for one measured signal.', to: 'score' },
  depth: { l: 'Depth & breadth', x: 725, y: 345, d: 'How bad the worst VM is, and how many VMs are affected.', to: '/read/part-4/part-4' },
  dash: { l: 'Persona dashboards', x: 905, y: 90, d: 'The right screen for the right person.', to: '/read/part-2/the-art-of-dashboard#the-art-of-dashboard' },
  usage: { l: 'Usage vs Utilization', x: 120, y: 470, d: 'Why the two CPU counters disagree, and which to use for what.', to: '/read/part-3/ms-windows#usage--utilization--time' },
  cpu: { l: 'CPU ready', x: 320, y: 560, d: 'Time a vCPU was ready to run but waited for a physical core.', to: '/read/part-3/cpu#contention-metrics' },
  mem: { l: 'Memory latency', x: 500, y: 570, d: 'Time a VM waited on memory that was swapped or compressed.', to: '/read/part-3/memory#contention-metrics' },
  disk: { l: 'Disk latency', x: 680, y: 560, d: 'Round-trip time for a VM’s storage I/O.', to: '/read/part-3/storage#storage' },
  superm: { l: 'Super metrics', x: 890, y: 540, d: 'Formulas that roll VM signals up to cluster KPIs.', to: '/read/part-4/part-4' },
};
export const MAP_EDGES: [string, string][] = [
  ['exec', 'p1'], ['exec', 'p2'], ['exec', 'good'], ['p1', 'good'], ['p1', 'sli'], ['p1', 'contention'], ['sli', 'score'], ['contention', 'score'],
  ['score', 'depth'], ['depth', 'p2'], ['p2', 'dash'], ['p2', 'superm'], ['p4', 'superm'], ['p3', 'usage'], ['usage', 'cpu'], ['p3', 'cpu'],
  ['p3', 'mem'], ['p3', 'disk'], ['contention', 'cpu'], ['contention', 'mem'], ['contention', 'disk'], ['p3', 'score'],
];
/** Which Part each concept hangs off, for the compact (phone) map. */
export const MAP_GROUP: Record<string, string> = { good: 'p1', sli: 'p1', contention: 'p1', score: 'p1', depth: 'p2', dash: 'p2', superm: 'p4', usage: 'p3', cpu: 'p3', mem: 'p3', disk: 'p3' };
export const QUESTION_ROUTES: Record<string, { label: string; nodes: string[] }> = {
  q0: { label: QUESTIONS[0], nodes: ['p1', 'contention', 'cpu', 'mem', 'disk', 'p3', 'score'] },
  q1: { label: QUESTIONS[1], nodes: ['p1', 'contention', 'score', 'depth', 'p2'] },
  q2: { label: QUESTIONS[2], nodes: ['p3', 'usage', 'cpu', 'contention'] },
  q3: { label: QUESTIONS[3], nodes: ['p3', 'mem', 'contention', 'p1'] },
};

// ---- The sample estate (health check) ----------------------------------------------------------
// Invented clusters, labelled "sample estate" on screen. Each signal is [peak, worst VM, VMs affected].
type Sig = [number, string, number];
const RAW_CLUSTERS: [string, number, number, Record<Metric, Sig>][] = [
  ['prod-01', 8, 312, { cpu_ready: [3.1, 'vm-app-114', 28], mem_latency: [0.4, 'vm-app-009', 3], disk_latency: [9, 'vm-db-021', 11], dropped_packets: [0, '', 0] }],
  ['prod-02', 6, 214, { cpu_ready: [1.4, 'vm-web-031', 6], mem_latency: [0.2, 'vm-web-012', 1], disk_latency: [38, 'vm-sql-03', 14], dropped_packets: [3, 'vm-web-007', 2] }],
  ['dev-01', 4, 180, { cpu_ready: [7.8, 'vm-ci-runner-12', 74], mem_latency: [2.9, 'vm-ci-runner-04', 22], disk_latency: [12, 'vm-build-02', 9], dropped_packets: [0, '', 0] }],
  ['edge-01', 3, 40, { cpu_ready: [0.6, 'vm-edge-02', 0], mem_latency: [0, '', 0], disk_latency: [4, 'vm-edge-05', 0], dropped_packets: [0, '', 0] }],
];
export type ClusterSignal = { k: Metric; v: number; vm: string; aff: number; sc: number };
export type Cluster = { name: string; hosts: number; vms: number; sigs: ClusterSignal[]; worst: ClusterSignal; score: number };
export const CLUSTERS: Cluster[] = RAW_CLUSTERS.map(([name, hosts, vms, sig]) => {
  const sigs = METRICS.map((k) => { const [v, vm, aff] = sig[k]; return { k, v, vm, aff, sc: scoreOf(k, v) }; });
  const worst = sigs.reduce((a, b) => (b.sc < a.sc ? b : a));
  return { name, hosts, vms, sigs, worst, score: worst.sc };
});

/** Every route the map can trace: the four questions, plus one per loaded cluster's worst signal. */
export function routesFor(clusters: Cluster[]): Record<string, { label: string; nodes: string[] }> {
  return {
    ...QUESTION_ROUTES,
    ...Object.fromEntries(clusters.map((c) => [
      'c_' + c.name,
      // Deduped: dropped packets has no counter node of its own, so it routes through the score node.
      { label: c.name + ' · ' + SLI[c.worst.k].name.toLowerCase(), nodes: [...new Set(['p3', SLI[c.worst.k].node, 'contention', 'score', 'depth', 'p2'])] },
    ])),
  };
}

/** The clusters of a health-check report that carry the four counters, as the guide map traces
 *  them: each scored on its worst signal. */
export function clustersFromReport(r: Report): Cluster[] {
  return r.clusters.filter((c) => c.signals.length).map((c) => {
    const sigs = c.signals.map((g) => ({ k: g.metric, v: g.value, vm: g.over ? g.vm : '', aff: g.over, sc: g.score }));
    const worst = sigs.reduce((a, b) => (b.sc < a.sc ? b : a));
    return { name: c.name, hosts: c.hosts, vms: c.vms || c.readings, sigs, worst, score: worst.sc };
  });
}

// ---- The hero dial -----------------------------------------------------------------------------
// Questions the dial cycles through, each tagged with the Part (0-3 = Parts 1-4) it routes to. Ordered
// so neighbours (and the last and first) sit in different Parts: the needle moves on every step, rather
// than standing still for every other one.
export const DIAL_QUESTIONS: [string, number][] = [
  [QUESTIONS[0], 0], [QUESTIONS[2], 2], ['Which dashboards does a capacity planner need?', 1], ['How do I build my own metrics and views?', 3],
  [QUESTIONS[1], 0], [QUESTIONS[3], 2], ['Why is a cluster not the average of its VMs?', 0], ['What is a healthy CPU ready percentage, and why does it matter?', 2],
];

/** Static dial geometry: one arc per Part, its sweep proportional to the Part's real chapter count. */
export const DIAL = (() => {
  const P = (a: number, r: number) => { const t = (a * Math.PI) / 180; return [200 + r * Math.cos(t), 200 + r * Math.sin(t)]; };
  const f = (n: number) => n.toFixed(2);
  const chs = NUMBERED.map((p) => p.pages.length);
  const total = chs.reduce((a, b) => a + b, 0);
  const gap = 4, avail = 270 - gap * 3;
  let cur = 135;
  const arcs = chs.map((c) => {
    const a0 = cur, a1 = cur + (c / total) * avail, mid = (a0 + a1) / 2;
    const p0 = P(a0, 150), p1 = P(a1, 150), q = P(mid, 222);
    cur = a1 + gap;
    return { d: `M${f(p0[0])} ${f(p0[1])}A150 150 0 0 1 ${f(p1[0])} ${f(p1[1])}`, mid, lx: f(((q[0] + 70) / 540) * 100), ly: f(((q[1] + 30) / 460) * 100) };
  });
  let ticks = '';
  for (let a = 0; a < 360; a += 5) { const p0 = P(a, 188), p1 = P(a, a % 30 === 0 ? 198 : 193); ticks += `M${f(p0[0])} ${f(p0[1])}L${f(p1[0])} ${f(p1[1])}`; }
  return { arcs, ticks, chs, names: NUMBERED.map((p) => p.altitude) };
})();

// ---- Downloads ---------------------------------------------------------------------------------
// Size and upload time of each file as it sits in the Blob store, read from
// site-logic/common/downloads-version.json (`<path>: "<bytes>@<iso time>"`), which the weekly refresh
// workflow rewrites whenever a download changes. The slug -> Blob path pairs mirror FILES in
// app/api/download/[slug]/route.ts (a route module cannot export them).
const BLOB_PATH: Record<string, string> = {
  'exec-summary': 'Executive Summary.pdf', 'part-1': 'PART 1 - Concepts.pdf', 'part-2': 'PART 2 - Consumption.pdf',
  'part-3': 'PART 3 - Counters.pdf', 'part-4': 'PART 4 - Miscellaneous.pdf',
  'capacity-planner': 'Capacity Planning worksheet.xlsx', 'cost-calculator': 'Cost and Price calculator.xlsx',
  'diagram-capacity-framework': 'Diagrams/Capacity Management Framework.drawio', 'diagram-vm-cpu': 'Diagrams/Single VM CPU.drawio',
  'diagram-vm-memory': 'Diagrams/Single VM Memory.drawio', 'diagram-two-realms': 'Diagrams/The 2 Realms.drawio',
  'diagram-vsphere-cluster': 'Diagrams/vSphere Cluster.drawio',
  'report-capacity': 'Reports/Capacity.pdf', 'report-configuration': 'Reports/Configuration.pdf', 'report-exec-summary': 'Reports/Executive Summary.pdf',
  'report-inventory': 'Reports/Inventory.pdf', 'report-performance': 'Reports/Performance.pdf',
};
export function blobMeta(slug: string): { bytes: number; date: string } | null {
  const v = (blobVersions as Record<string, string>)[`downloads/${BLOB_PATH[slug] ?? ''}`];
  if (!v) return null;
  const [bytes, date] = v.split('@');
  return { bytes: Number(bytes), date };
}

// ---- Chat --------------------------------------------------------------------------------------
/** The distinct /read/... citations in an answer, numbered in order of first appearance. */
export type Cite = { n: number; label: string; href: string };
export function citesOf(text: string): Cite[] {
  const out: Cite[] = [];
  for (const m of text.matchAll(/\[([^\]]+)\]\((\/read\/[^)\s]+)\)/g)) {
    if (!out.some((c) => c.href === m[2])) out.push({ n: out.length + 1, label: m[1], href: m[2] });
  }
  return out;
}

export const MCP_URL = 'https://isvara.io/api/mcp';
export const MCP_CFG = '{\n  "mcpServers": {\n    "isvara": {\n      "command": "npx",\n      "args": ["-y", "mcp-remote", "https://isvara.io/api/mcp"]\n    }\n  }\n}';
