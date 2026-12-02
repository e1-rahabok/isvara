// SLA Builder: the data, the downtime arithmetic and the two document generators behind
// /tools/sla-builder. Kept apart from the layout (user-interface/tools) and free of React, so the
// maths can be reused (an MCP tool, a test) without dragging the UI along.
//
// Everything here follows Part 1's Service Level Agreement chapter and the executive summary:
// - at least two SLAs (Availability measures downtime, Performance measures slow time), plus
//   Compliance; the SLO is binary, black and white
// - the four SLIs with the book thresholds, measured per VM as 5-minute (300-second) averages
// - the Performance SLA is the percentage of TIME per VM per month within threshold
// - tiers share ONE threshold ("2.5% will serve all classes"): they differ by price, overcommit
//   and the number of nines - never by threshold (the book explicitly rejects per-tier thresholds)
// - the typical remedy is a credit on the next billing cycle.

import { fmt } from '@/site-logic/calculators/format';
import { esc } from '@/site-logic/calculators/format';

export type Tier = {
  id: string;
  name: string;
  on: boolean;
  price: number; // relative price multiplier
  cpuOc: string; // CPU overcommit
  avail: number; // availability SLA %
  perf: number; // performance SLA %
};

// The book's recommended per-tier numbers (part-1, Class of Service).
export const DEFAULT_TIERS: Tier[] = [
  { id: 'gold', name: 'Gold', on: true, price: 1.0, cpuOc: '1:1', avail: 99.975, perf: 99.9 },
  { id: 'silver', name: 'Silver', on: true, price: 0.5, cpuOc: '1:2', avail: 99.95, perf: 99.8 },
  { id: 'bronze', name: 'Bronze', on: true, price: 0.25, cpuOc: '1:4', avail: 99.9, perf: 99.6 },
];

export const AVAIL_OPTIONS = [99.99, 99.98, 99.975, 99.97, 99.96, 99.95, 99.9, 99.8];
export const PERF_OPTIONS = [99.95, 99.9, 99.8, 99.6, 99.5, 99.0];
export const CPU_OC_OPTIONS = ['1:1', '1:2', '1:3', '1:4', '1:8'];
export const COMPLIANCE_OPTIONS = [100, 99.95, 99.9];
export const DEFAULT_COMPLIANCE = 99.95;

// The four service-level indicators (exec-summary, Performance SLA). One benchmark for all tiers.
export const DEFAULT_SLIS = [
  { id: 'cpu', resource: 'CPU', counter: 'Ready', limit: 2.5, unit: '%' },
  { id: 'mem', resource: 'Memory', counter: 'Contention (latency)', limit: 1.0, unit: '%' },
  { id: 'disk', resource: 'Disk', counter: 'Latency (read & write avg)', limit: 10, unit: 'ms' },
  { id: 'net', resource: 'Network', counter: 'Transmit dropped packets', limit: 0, unit: '%' },
];
export type Sli = (typeof DEFAULT_SLIS)[number];

/** Fresh, editable copies of the defaults (state must never alias the constants). */
export const freshTiers = (): Tier[] => DEFAULT_TIERS.map((t) => ({ ...t }));
export const freshSlis = (): typeof DEFAULT_SLIS => DEFAULT_SLIS.map((s) => ({ ...s }));

/** True while every threshold still matches the guide's. */
export const isBookSlis = (slis: typeof DEFAULT_SLIS) => slis.every((s, i) => s.limit === DEFAULT_SLIS[i].limit);

/** Minutes of failure window per 30-day month for a given percentage. */
export const windowMinutes = (pct: number) => ((100 - pct) / 100) * 30 * 24 * 60;

// Downtime per 30-day month for a given percentage.
export function windowFor(pct: number): string {
  const mins = windowMinutes(pct);
  if (mins < 1) return `${Math.round(mins * 60)} s/month`;
  if (mins < 90) return `${fmt.num(mins, 1)} min/month`;
  return `${fmt.num(mins / 60, 1)} h/month`;
}

/** An SLI as the documents phrase it: "cpu ready ≤ 2.5%" (the counter up to its bracket). */
export const sliPhrase = (s: Sli) => `${s.resource.toLowerCase()} ${s.counter.toLowerCase().split(' (')[0]} ≤ ${s.limit}${s.unit}`;

/** The guide's chapters both layouts cite. */
export const READS: { label: string; href: string }[] = [
  { label: 'Service Level Agreement: the what before the how', href: '/read/part-1/service-level-agreement#service-level-agreement' },
  { label: 'Class of Service: tiers, prices, overcommit and the nines', href: '/read/part-1/service-level-agreement#class-of-service' },
  { label: 'The metrics of SLAs: the formulas and the failure windows', href: '/read/part-1/service-level-agreement#the-metrics-of-slas' },
  { label: 'Performance SLA: the four thresholds, % of time per VM', href: '/read/exec-summary/service-level-agreements#performance-sla' },
];

export function slaMarkdown(org: string, tiers: Tier[], slis: typeof DEFAULT_SLIS, compliance: number): string {
  const on = tiers.filter((t) => t.on);
  const L: string[] = [];
  L.push(`# ${org || 'Private Cloud'} - IaaS Service Level Agreement`, '');
  L.push('> Drafted with the Isvara SLA Builder, following the Isvara private-cloud guide: define good, measure per VM, differentiate tiers by price and nines - never by threshold. https://isvara.io/tools/sla-builder', '');
  L.push('## 1. Service classes', '');
  L.push('| Class | Relative price | CPU overcommit | Availability SLA | Performance SLA |');
  L.push('|---|---|---|---|---|');
  for (const t of on) L.push(`| ${t.name} | ${t.price.toFixed(2)}x | ${t.cpuOc} | ${t.avail}% | ${t.perf}% |`);
  L.push('', 'All classes are measured against the same service-level indicators below. The classes differ in price, overcommit and the percentage of time promised - not in the threshold itself.', '');
  L.push('## 2. Performance SLA (slow time)', '');
  L.push('Each VM is scored every 5 minutes against four service-level indicators, measured at VM level as 300-second averages:', '');
  L.push('| Resource | Counter | Threshold |');
  L.push('|---|---|---|');
  for (const s of slis) L.push(`| ${s.resource} | ${s.counter} | ${s.limit}${s.unit} |`);
  L.push('', 'A 5-minute interval passes when the VM is at or under all four thresholds. The monthly Performance SLA is the percentage of intervals that pass, per VM, per calendar month. Crossing any one indicator fails the interval; failures are binary, with no partial or severe failure.', '');
  L.push('## 3. Availability SLA (downtime)', '');
  L.push('| Class | Availability | Allowed downtime |');
  L.push('|---|---|---|');
  for (const t of on) L.push(`| ${t.name} | ${t.avail}% | ${windowFor(t.avail)} |`);
  L.push('', 'Availability is measured per VM by Guest OS response (a running but isolated VM fails the test). Operational availability - actual availability minus the agreed exclusions - is the number used in this SLA.', '');
  L.push('**Exclusions:** customer-initiated reboots; downtime caused by the guest or application; scheduled maintenance executed within the agreed window. There is no scheduled window for performance: slow time has no maintenance window.', '');
  L.push('## 4. Compliance SLA', '');
  L.push(`All classes: ${compliance}%. Compliance is not tiered - it is in the provider's interest to secure every class equally.`, '');
  L.push('## 5. Remedy', '');
  L.push('A breach in a calendar month is remedied as a credit on the next billing cycle.', '');
  L.push('## 6. Also part of this agreement', '');
  L.push('- VM resource size and hardware capabilities per class', '- Backup and disaster recovery arrangements', '- Patching schedule and maintenance windows (availability only)', '- Support response times per class', '');
  L.push('---', 'References: the Isvara guide - Service Level Agreement (https://isvara.io/read/part-1/service-level-agreement#service-level-agreement), Class of Service (https://isvara.io/read/part-1/service-level-agreement#class-of-service), Performance SLA (https://isvara.io/read/exec-summary/service-level-agreements#performance-sla).');
  return L.join('\n');
}

export function slaReportHtml(org: string, tiers: Tier[], slis: typeof DEFAULT_SLIS, compliance: number): string {
  const on = tiers.filter((t) => t.on);
  const classRows = on.map((t) => `<tr><td><strong>${esc(t.name)}</strong></td><td>${t.price.toFixed(2)}x</td><td>${t.cpuOc}</td><td>${t.avail}%</td><td>${t.perf}%</td></tr>`).join('');
  const availRows = on.map((t) => `<tr><td><strong>${esc(t.name)}</strong></td><td>${t.avail}%</td><td>${windowFor(t.avail)}</td></tr>`).join('');
  const sliList = slis.map((s) => `<strong>${esc(s.resource.toLowerCase())} ${esc(s.counter.toLowerCase().split(' (')[0])} &le; ${s.limit}${esc(s.unit)}</strong>`).join(', ');
  return (
    `<h1>${esc(org || 'Private Cloud')} &middot; IaaS Service Level Agreement</h1>` +
    `<h2>1 &middot; Service classes</h2>` +
    `<table><thead><tr><th>Class</th><th>Price</th><th>CPU</th><th>Availability</th><th>Performance</th></tr></thead><tbody>${classRows}</tbody></table>` +
    `<p>All classes are measured against the same service-level indicators below. The classes differ in price, overcommit and the percentage of time promised. The threshold is the same for every class.</p>` +
    `<h2>2 &middot; Performance SLA (slow time)</h2>` +
    `<p>Each VM is scored every 5 minutes against ${sliList}, measured at VM level as 300-second averages. The monthly Performance SLA is the percentage of intervals that pass, per VM. Crossing any one indicator fails the interval; failures are binary.</p>` +
    `<h2>3 &middot; Availability SLA (downtime)</h2>` +
    `<table><thead><tr><th>Class</th><th>Availability</th><th>Allowed downtime</th></tr></thead><tbody>${availRows}</tbody></table>` +
    `<p>Availability is measured per VM by Guest OS response; a running but isolated VM fails the test. Customer-initiated reboots, guest-caused downtime and in-window maintenance are excluded. Performance has no maintenance window: there is no scheduled slow time.</p>` +
    `<h2>4 &middot; Compliance and remedy</h2>` +
    `<p>Compliance: <strong>${compliance}% for every class</strong>, since it is in the provider's interest to secure every class equally. A breached calendar month is remedied as a credit on the next billing cycle.</p>` +
    `<h2>Also part of this agreement</h2>` +
    `<ul><li>VM resource size and hardware capabilities per class</li><li>Backup and disaster recovery arrangements</li><li>Patching schedule and maintenance windows (availability only)</li><li>Support response times per class</li></ul>`
  );
}

/** The PDF both layouts print (title, subtitle and the report body). */
export const slaPdf = (org: string, tiers: Tier[], slis: typeof DEFAULT_SLIS, compliance: number) => ({
  title: 'SLA Builder',
  subtitle: `${org || 'Private Cloud'} service level agreement`,
  html: slaReportHtml(org, tiers, slis, compliance),
});

/** The question handed to iO from either layout (onTiers: the classes switched on). */
export const slaSeed = (onTiers: Tier[], slis: typeof DEFAULT_SLIS) =>
  `Review this SLA draft for my private cloud: ${onTiers.map((t) => `${t.name} at ${t.price.toFixed(2)}x price, ${t.cpuOc} CPU overcommit, ${t.avail}% availability, ${t.perf}% performance`).join('; ')}; shared SLIs ${slis.map((s) => `${s.resource} ${s.limit}${s.unit}`).join(', ')}. What would the guide challenge or improve?`;
