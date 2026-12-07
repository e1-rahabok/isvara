// Cluster KPI: the data and maths the health check scores clusters with. Kept apart from the layout
// (user-interface/tools) and free of React, so the maths can be reused (an MCP tool, a test) without
// dragging the UI along.
//
// The book's cluster KPI engine, faithfully: each signal carries its own four-band 0-100 score;
// they combine as a PROGRESSIVELY WEIGHTED average (green x1, yellow x2, orange x4, red x8,
// normalised - the book: "a single red has equal weightage with 8 green... 1 perfect red and
// 8 perfect green will result in the score of 50"), and ESXi error packets sit in a second table
// that can only pull the result DOWN (the override pattern for rare-but-severe signals).
// The guide defines this engine and the input list in text; the exact per-metric cluster
// thresholds live in its screenshots, so this simulator scores signals, not raw values.
import { band, type Band } from '@/site-logic/calculators/opsScore';

export type Signal = {
  id: string;
  label: string;
  dim: 'depth' | 'breadth' | 'secondary' | 'leading';
  hint: string;
};

// The text-confirmed cluster KPI inputs (part-3, Cluster Performance (%)). Depth = the worst VM
// (or worst host); breadth = the cluster-wide AVERAGE (the book deliberately excludes the
// "% of VMs above threshold" counters from the score as redundant with the average).
export const SIGNALS: Signal[] = [
  { id: 'readyWorst', label: 'CPU ready · worst VM', dim: 'depth', hint: 'the deepest CPU queue any one VM suffers' },
  { id: 'readyAvg', label: 'CPU ready · cluster average', dim: 'breadth', hint: 'how widespread CPU queuing is' },
  { id: 'costopWorst', label: 'CPU co-stop · worst VM', dim: 'depth', hint: 'multi-vCPU scheduling pain, at its worst' },
  { id: 'costopAvg', label: 'CPU co-stop · cluster average', dim: 'breadth', hint: 'co-stop across the population' },
  { id: 'ramWorst', label: 'RAM contention · worst VM', dim: 'depth', hint: 'the worst memory latency any VM sees' },
  { id: 'ramAvg', label: 'RAM contention · cluster average', dim: 'breadth', hint: 'memory pressure across the population' },
  { id: 'reclaim', label: 'Ballooned / swapped / zipped', dim: 'secondary', hint: 'sticky reclamation signals; balloon gets 4x the threshold of swap+zip' },
  { id: 'dropped', label: 'Dropped packets · worst ESXi', dim: 'depth', hint: 'read for the host as a whole, with no per-VM reading; green is deliberately not zero' },
  { id: 'vmotion', label: 'VMs being vMotioned (%)', dim: 'leading', hint: 'the cluster shuffling VMs to cope is a leading indicator' },
];

export const DIM_LABEL: Record<Signal['dim'], string> = {
  depth: 'depth',
  breadth: 'breadth',
  secondary: 'secondary',
  leading: 'leading',
};

export type Preset = { name: string; note: string; values: Record<string, number>; err: number };

export const PRESETS: Preset[] = [
  {
    name: 'Healthy cluster',
    note: 'everything comfortably green',
    values: { readyWorst: 92, readyAvg: 96, costopWorst: 94, costopAvg: 97, ramWorst: 93, ramAvg: 97, reclaim: 95, dropped: 90, vmotion: 95 },
    err: 100,
  },
  {
    name: 'One VM in trouble',
    note: 'depth red, breadth still green: the average alone would hide it',
    values: { readyWorst: 12, readyAvg: 88, costopWorst: 70, costopAvg: 92, ramWorst: 85, ramAvg: 95, reclaim: 90, dropped: 90, vmotion: 88 },
    err: 100,
  },
  {
    name: 'The book’s example',
    note: '1 perfect red among 8 perfect green scores 50, where an average would give 89',
    values: { readyWorst: 0, readyAvg: 100, costopWorst: 100, costopAvg: 100, ramWorst: 100, ramAvg: 100, reclaim: 100, dropped: 100, vmotion: 100 },
    err: 100,
  },
  {
    name: 'Memory pressure building',
    note: 'reclamation sticky-signals and averages sliding together',
    values: { readyWorst: 70, readyAvg: 78, costopWorst: 72, costopAvg: 80, ramWorst: 38, ramAvg: 55, reclaim: 30, dropped: 85, vmotion: 60 },
    err: 100,
  },
];

/** The preset both layouts open on. */
export const DEFAULT_PRESET = PRESETS[1];

// Broadcom techdocs pages, each fetched and verified live (VCF Operations 9.1).
export const TECHDOCS: { label: string; url: string }[] = [
  { label: 'Cluster Compute Resource metrics (the full cluster metric reference)', url: 'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/infrastructure-operations/metric-property-and-alert-definitions/metrics-definitions-in-vrealize-operations-manager/metrics-for-vcenter-server-components/cluster-compute-resource-metrics.html' },
  { label: 'Virtual Machine metrics, incl. the 20-second peak definitions', url: 'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/infrastructure-operations/metric-property-and-alert-definitions/metrics-definitions-in-vrealize-operations-manager/metrics-for-vcenter-server-components/virtual-machine-metrics.html' },
  { label: 'Configuring super metrics (the KPI implementation vehicle)', url: 'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/infrastructure-operations/configuring-super-metrics.html' },
  { label: 'Create a super metric (and enable it in a policy)', url: 'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/infrastructure-operations/configuring-super-metrics/create-a-super-metric.html' },
  { label: 'Super metric functions and operators (max, avg, count)', url: 'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/infrastructure-operations/configuring-super-metrics/super-metrics-tab/super-metric-functions-and-operators.html' },
];

export const TECHDOCS_NOTE =
  'VCF Operations 9.1 documentation, each page verified. The guide notes the exact per-metric cluster thresholds are shown in its screenshots; the engine here (bands, weighting, override) is what the text specifies.';

// The chapters the tool cites, each verified against book/chapter-index.json.
export const READS: { t: string; h: string }[] = [
  { t: 'Cluster Performance (%): the KPI, its inputs and exclusions', h: '/read/part-3/provider-objects/performance#cluster-performance-' },
  { t: 'Calculation: the four bands and progressive weightage', h: '/read/part-3/the-world-of-metrics/modeling#calculation' },
  { t: 'Aggregation: depth vs breadth', h: '/read/part-3/the-world-of-metrics/metric-mastery#aggregation' },
  { t: 'VM Performance (%): the 20-second peak metrics', h: '/read/part-3/consumer-objects/performance-guest-os--vm' },
];

// Progressive weightage: the band decides how loudly a signal counts.
export const WEIGHT: Record<Band, number> = { green: 1, yellow: 2, orange: 4, red: 8 };

export type ClusterKpiRow = Signal & { v: number; b: Band; w: number; drag: number };
export type ClusterKpiResult = {
  rows: ClusterKpiRow[];
  weighted: number;
  naive: number;
  kpi: number;
  kpiBand: Band;
  overrideActive: boolean;
  dragSorted: ClusterKpiRow[];
};

/** The engine: per-signal scores, progressively weighted and normalised, then the error-packet override. */
export function computeClusterKpi(values: Record<string, number>, errPackets: number): ClusterKpiResult {
  let wSum = 0;
  let wTotal = 0;
  const rows = SIGNALS.map((s) => {
    const v = Math.min(100, Math.max(0, values[s.id] ?? 100));
    const b = band(v);
    const w = WEIGHT[b];
    wSum += w * v;
    wTotal += w;
    return { ...s, v, b, w, drag: w * (100 - v) };
  });
  const weighted = wTotal > 0 ? wSum / wTotal : 100;
  const naive = rows.reduce((a, r) => a + r.v, 0) / rows.length;
  // The second table: error packets can only pull the KPI down (the override pattern).
  const overridden = Math.min(weighted, errPackets);
  const kpi = Math.round(overridden);
  const dragSorted = [...rows].sort((a, b2) => b2.drag - a.drag).filter((r) => r.drag > 0).slice(0, 3);
  return { rows, weighted, naive: Math.round(naive), kpi, kpiBand: band(kpi), overrideActive: errPackets < weighted, dragSorted };
}

/** The Ask hand-off both layouts send. */
export function clusterKpiSeed(m: Pick<ClusterKpiResult, 'kpi' | 'kpiBand' | 'dragSorted'>): string {
  return `My cluster KPI works out at ${m.kpi} (${m.kpiBand}); the biggest drag is ${m.dragSorted[0] ? m.dragSorted[0].label + ' at ' + m.dragSorted[0].v : 'nothing'}. Walk me through what to investigate first, per the guide's cluster performance method.`;
}
