// Super Metric Builder: the data and the syntax generator behind /tools/super-metric. Kept apart
// from the layout (user-interface/tools) and free of React, so the maths can be reused (an MCP tool, a
// test) without dragging the UI along.
//
// The syntax of the generated formulas is drawn from part-4's Super Metrics chapter (the ONLY place the book shows ${...} syntax). The generated formulas use straight ASCII quotes and
// the explicit where=($value > N) form (the book's Where Clause example), so they paste and run.
// The metric keys come from Agent E2's files; any other key can be typed, and the product metric reference lists them all.

import keyFile from './super-metric-keys.json';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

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
  reads: (metric: string, plural: string, thr: number) => string;
};

export const PATTERNS: Pattern[] = [
  {
    id: 'worst', name: 'Worst in the population', fn: 'max', dim: 'depth', needsWhere: false,
    reads: (m, p) => `The single worst (highest) ${m} among all ${p} in the population. This is the depth of the problem: the worst VM, which Agent E2's KPI scores as the depth of a cluster.`,
  },
  {
    id: 'average', name: 'Average across the population', fn: 'avg', dim: 'breadth', needsWhere: false,
    reads: (m, p) => `The average ${m} across all ${p}. Good for a total or a trend. For the breadth of a KPI the average reacts too late: Agent E2 reads the 90th percentile of the VMs instead.`,
  },
  {
    id: 'sum', name: 'Sum across the population', fn: 'sum', dim: 'total', needsWhere: false,
    reads: (m, p) => `The total ${m} summed across all ${p}.`,
  },
  {
    id: 'count', name: 'Count above a threshold', fn: 'count', dim: 'breadth', needsWhere: true,
    reads: (m, p, t) => `How many ${p} have ${m} above ${t}. The where clause filters the population; specify the raw value (${t}, not ${t}% or a fraction).`,
  },
];

export type Metric = { key: string; label: string; files: string[] };
export const CUSTOM = '__custom__';
/** What the formula shows while the custom key field is still empty. */
export const CUSTOM_PLACEHOLDER = 'metricGroup|metricKey';
// The keys Agent E2's knowledge files name (R-TOOL-004), cut from the export by scripts/gen-super-metric-keys.mjs. The tool
// holds no key of its own; a key no file names can still be typed.
export const METRICS: Metric[] = keyFile.keys.map((k) => ({ key: k.key, label: k.key.replace(/\|/g, ' | ').replace(/_/g, ' '), files: k.files }));

/** The metric selection resolved: the key that goes in the formula, its label for the reading, and
 *  where the book uses it (null for a custom key, which the book does not name). */
export function resolveMetric(metricSel: string, customKey: string): { key: string; label: string } {
  const key = metricSel === CUSTOM ? (customKey.trim() || CUSTOM_PLACEHOLDER) : metricSel;
  const label = metricSel === CUSTOM ? key : METRICS.find((mm) => mm.key === metricSel)?.label ?? key;
  return { key, label };
}

export type Preset = { name: string; note: string; pattern: string; obj: string; key: string; depth: number; thr: number };
// Worked examples built only from keys of METRICS, each tied to the knowledge file that names its key. They carry no threshold:
// a threshold is the reader's to set.
export const PRESETS: Preset[] = [
  { name: 'Worst VM memory usage', note: 'max across VMs, key named in the memory usage file', pattern: 'worst', obj: 'VirtualMachine', key: 'mem|usage_average', depth: 3, thr: 0 },
  { name: 'Worst VM peak vCPU queue', note: 'max across VMs, guest run queue', pattern: 'worst', obj: 'VirtualMachine', key: 'guest|20_sec_peak_cpu_queue', depth: 3, thr: 0 },
  { name: 'Total VM memory demand', note: 'sum across VMs, the capacity reading of a VM', pattern: 'sum', obj: 'VirtualMachine', key: 'mem|vmMemoryDemand', depth: 3, thr: 0 },
  { name: 'Average VM memory usage', note: 'average across VMs, which shows a trend and is no measure of breadth', pattern: 'average', obj: 'VirtualMachine', key: 'mem|usage_average', depth: 3, thr: 0 },
];

/** The inventory ladder the depth hint draws: Group to VM is depth 3. */
export const HIER = ['Group', 'Cluster', 'ESXi Host', 'VM'];

/** The super metric itself, ready to paste into VCF Operations. */
export function codeString(p: Pattern, obj: string, key: string, depth: number, thr: number): string {
  const where = p.needsWhere ? ', where=($value > ' + thr + ')' : '';
  const ref = '${adaptertype=VMWARE, objecttype=' + obj + ', metric=' + key + ', depth=' + depth + where + '}';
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


/** The knowledge files that name the selected key: each is a page of the site (R-TOOL-003). A key typed by hand has none. */
export function metricCitations(metricSel: string): { label: string; href: string }[] {
  const m = METRICS.find((x) => x.key === metricSel);
  return (m?.files ?? []).map((f) => ({ label: (keyFile.titles as Record<string, string>)[f] ?? f, href: `/knowledge/${f}` }));
}

/** The result as Markdown, for a document or a ticket. */
export function superMetricMarkdown(code: string, patternName: string, metricLabel: string, objectPlural: string, cites: { label: string; href: string }[]): string {
  const L = [`# Super metric: ${patternName}`, '', `Metric: ${metricLabel}. Objects: ${objectPlural}.`, '', '```', code, '```', ''];
  if (cites.length) L.push('Knowledge behind the metric key:', ...cites.map((c) => `- [${c.label}](https://isvara.io${c.href})`), '');
  L.push('Paste it into a VCF Operations super metric: https://isvara.io/tools/super-metric');
  return L.join('\n');
}

/** The result as a printable report: the same content as the Markdown. */
export function superMetricPdf(code: string, patternName: string, metricLabel: string, objectPlural: string, cites: { label: string; href: string }[]) {
  const H = [
    `<h1>Super metric: ${esc(patternName)}</h1>`,
    `<p>Metric: ${esc(metricLabel)}. Objects: ${esc(objectPlural)}.</p>`,
    '<h2>The formula</h2>',
    `<p><code>${esc(code)}</code></p>`,
  ];
  if (cites.length) H.push('<h2>Knowledge behind the metric key</h2>', `<ul>${cites.map((c) => `<li><a href="https://isvara.io${esc(c.href)}">${esc(c.label)}</a></li>`).join('')}</ul>`);
  H.push('<h2>Build it in VCF Operations (official docs)</h2>', `<ul>${TECHDOCS.slice(0, 3).map((t) => `<li><a href="${esc(t.url)}">${esc(t.label)}</a></li>`).join('')}</ul>`);
  return { title: 'Super Metric Builder', subtitle: `${patternName}, ${metricLabel}`, html: H.join('') };
}
