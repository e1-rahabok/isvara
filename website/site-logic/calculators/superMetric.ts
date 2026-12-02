// Super Metric Builder: the data and the syntax generator behind /tools/super-metric. Kept apart
// from the layout (user-interface/tools) and free of React, so the maths can be reused (an MCP tool, a
// test) without dragging the UI along.
//
// Every function, metric key and pattern below is drawn verbatim from part-4's Super Metrics chapter
// (the ONLY place the book shows ${...} syntax). The generated formulas use straight ASCII quotes and
// the explicit where=($value > N) form (the book's Where Clause example), so they paste and run.
// Metric keys offered here are the ones the book actually names; others (co-stop, contention, disk
// latency, dropped packets) are NOT in this chapter, so the tool lets you type any key rather than
// invent one, and points to the product metric reference.

export type Obj = { key: string; plural: string };
export const OBJECTS: Obj[] = [
  { key: 'VirtualMachine', plural: 'VMs' },
  { key: 'HostSystem', plural: 'hosts' },
];

export type Pattern = {
  id: string;
  name: string;
  fn: 'max' | 'min' | 'avg' | 'sum' | 'count';
  dim: 'depth' | 'breadth' | 'total';
  needsWhere: boolean;
  isPct: boolean;
  reads: (metric: string, plural: string, thr: number) => string;
};

export const PATTERNS: Pattern[] = [
  {
    id: 'worst', name: 'Worst in the population', fn: 'max', dim: 'depth', needsWhere: false, isPct: false,
    reads: (m, p) => `The single worst (highest) ${m} among all ${p} in the population. This is the depth of the problem, the exact pattern the cluster KPI uses for its "worst VM" signals.`,
  },
  {
    id: 'average', name: 'Average across the population', fn: 'avg', dim: 'breadth', needsWhere: false, isPct: false,
    reads: (m, p) => `The average ${m} across all ${p}. This is the breadth: the cluster KPI scores the average, not the worst.`,
  },
  {
    id: 'sum', name: 'Sum across the population', fn: 'sum', dim: 'total', needsWhere: false, isPct: false,
    reads: (m, p) => `The total ${m} summed across all ${p}.`,
  },
  {
    id: 'count', name: 'Count above a threshold', fn: 'count', dim: 'breadth', needsWhere: true, isPct: false,
    reads: (m, p, t) => `How many ${p} have ${m} above ${t}. The where clause filters the population; specify the raw value (${t}, not ${t}% or a fraction).`,
  },
  {
    id: 'pct', name: 'Percentage above a threshold', fn: 'count', dim: 'breadth', needsWhere: true, isPct: true,
    reads: (m, p, t) => `The percentage of running ${p} whose ${m} is above ${t}. Breadth as a share of the population: count the offenders, divide by the running count, multiply by 100.`,
  },
];

export type Metric = { key: string; label: string };
export const CUSTOM = '__custom__';
/** What the formula shows while the custom key field is still empty. */
export const CUSTOM_PLACEHOLDER = 'metricGroup|metricKey';
// Metric keys the book names, each with the example it appears in.
export const METRICS: Metric[] = [
  { key: 'cpu|readyPct', label: 'CPU Ready (%)' },
  { key: 'mem|balloonPct', label: 'Memory Balloon (%)' },
  { key: 'cpu|usage_average', label: 'CPU Usage (avg %)' },
  { key: 'mem|usage_average', label: 'Memory Usage (avg %)' },
  { key: 'cpu|iowaitAvg', label: 'CPU IO Wait (avg %)' },
  { key: 'cpu|corecount_provisioned', label: 'Provisioned vCPUs' },
];

/** The metric selection resolved: the key that goes in the formula, its label for the reading, and
 *  where the book uses it (null for a custom key, which the book does not name). */
export function resolveMetric(metricSel: string, customKey: string): { key: string; label: string } {
  const key = metricSel === CUSTOM ? (customKey.trim() || CUSTOM_PLACEHOLDER) : metricSel;
  const label = metricSel === CUSTOM ? key : METRICS.find((mm) => mm.key === metricSel)?.label ?? key;
  return { key, label };
}

export type Preset = { name: string; note: string; pattern: string; obj: string; key: string; depth: number; thr: number };
// These reproduce the book's own worked examples exactly.
export const PRESETS: Preset[] = [
  { name: 'Worst VM CPU Ready', note: 'Example 1: max CPU Ready among VMs', pattern: 'worst', obj: 'VirtualMachine', key: 'cpu|readyPct', depth: 3, thr: 1 },
  { name: '% of VMs, CPU Ready > 1%', note: 'Where Clause: the breadth super metric', pattern: 'pct', obj: 'VirtualMachine', key: 'cpu|readyPct', depth: 8, thr: 1 },
  { name: 'Average CPU Usage', note: 'Example 2: avg across a custom group', pattern: 'average', obj: 'VirtualMachine', key: 'cpu|usage_average', depth: 3, thr: 0 },
  { name: 'Worst Memory Balloon', note: 'Example 1: max Balloon among VMs', pattern: 'worst', obj: 'VirtualMachine', key: 'mem|balloonPct', depth: 3, thr: 0 },
  { name: 'Sum of provisioned vCPUs', note: 'Example 2: sum at depth 1', pattern: 'sum', obj: 'VirtualMachine', key: 'cpu|corecount_provisioned', depth: 1, thr: 0 },
];

/** The inventory ladder the depth hint draws: Group to VM is depth 3. */
export const HIER = ['Group', 'Cluster', 'ESXi Host', 'VM'];

/** The super metric itself, ready to paste into VCF Operations. */
export function codeString(p: Pattern, obj: string, key: string, depth: number, thr: number): string {
  const where = p.needsWhere ? ', where=($value > ' + thr + ')' : '';
  const ref = '${adaptertype=VMWARE, objecttype=' + obj + ', metric=' + key + ', depth=' + depth + where + '}';
  if (p.isPct) return 'count( ' + ref + ' )\n/ ${this, metric=summary|running_vms}\n* 100';
  return p.fn + '( ' + ref + ' )';
}

/** The question handed to Ask with the formula. */
export const superMetricSeed = (code: string) =>
  `Explain and, if needed, correct this VCF Operations super metric, and tell me how to enable it as a KPI:\n\n${code}`;

// The articles this tool draws on, credited on its page. Author names are as printed on each page.
export const SOURCES: { t: string; by: string; where: string; h: string }[] = [
  { t: 'VMware Aria Operations Super Metrics', by: 'Brock Peterson', where: 'brockpeterson.com', h: 'https://www.brockpeterson.com/post/vmware-aria-operations-super-metrics' },
  { t: 'My Top 15 vRealize Operations Super Metrics', by: 'Varghese Philipose', where: 'VMware Cloud Foundation Blog', h: 'https://blogs.vmware.com/cloud-foundation/2020/09/15/my-top-15-vrealize-operations-super-metrics/' },
  { t: 'Using Claude for VCF Operations Super Metrics', by: 'Brock Peterson', where: 'brockpeterson.com', h: 'https://www.brockpeterson.com/post/using-claude-for-vcf-operations-super-metrics' },
  { t: 'Aria Operations Super Metrics on Properties', by: 'Brock Peterson', where: 'brockpeterson.com', h: 'https://www.brockpeterson.com/post/aria-operations-super-metrics-on-properties' },
];

// Broadcom techdocs pages, each fetched and verified (VCF Operations 9.1).
export const TECHDOCS: { label: string; url: string }[] = [
  { label: 'Configuring super metrics', url: 'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/infrastructure-operations/configuring-super-metrics.html' },
  { label: 'Create a super metric (and enable it in a policy)', url: 'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/infrastructure-operations/configuring-super-metrics/create-a-super-metric.html' },
  { label: 'Super metric functions and operators', url: 'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/infrastructure-operations/configuring-super-metrics/super-metrics-tab/super-metric-functions-and-operators.html' },
  { label: 'Virtual Machine metrics (find any metric key)', url: 'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/infrastructure-operations/metric-property-and-alert-definitions/metrics-definitions-in-vrealize-operations-manager/metrics-for-vcenter-server-components/virtual-machine-metrics.html' },
];
/** The VM metric reference, where a key the book does not name is found. */
export const METRIC_REFERENCE = TECHDOCS[3];

export const TECHDOCS_NOTE =
  'VCF Operations 9.1 documentation, each page verified. A super metric can loop across children with avg / sum / max / min / count; it cannot iterate or look back in time, so it computes the present value only.';
