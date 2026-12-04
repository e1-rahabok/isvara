// Failover Capacity: the pure maths behind /tools/failover-capacity. Kept apart from the layout
// (user-interface/tools) and free of React, so the maths can be reused (an MCP tool, a test) without
// dragging the UI along. vSphere HA N+1/N+2 with the default "cluster resource percentage"
// admission-control policy.

// Broadcom techdocs pages, each fetched and verified live (vSphere 9.0 availability guide, the vSphere inside VCF 9.x).
import { esc, fmt } from './format';
import { NOT_OFFICIAL } from '../common/notOfficial';

/** The sections of the Book this tool cites (R-TOOL-003). */
export const READS = [
  { label: 'vSphere Availability dashboard', href: '/read/part-2/availability#vsphere-availability' },
  { label: 'Cluster configuration: HA admission control', href: '/read/part-2/configuration#cluster-configuration' },
];

export const TECHDOCS: { label: string; url: string }[] = [
  { label: 'vSphere HA Admission Control (the three policies)', url: 'https://techdocs.broadcom.com/us/en/vmware-cis/vsphere/vsphere/9-0/vsphere-availability/creating-and-using-vsphere-ha-clusters/vsphere-ha-admission-control.html' },
  { label: 'Cluster Resources Percentage admission control (the policy this tool models)', url: 'https://techdocs.broadcom.com/us/en/vmware-cis/vsphere/vsphere/9-0/vsphere-availability/creating-and-using-vsphere-ha-clusters/vsphere-ha-admission-control/cluster-resources-percentage-admission-control.html' },
  { label: 'Slot Policy admission control', url: 'https://techdocs.broadcom.com/us/en/vmware-cis/vsphere/vsphere/9-0/vsphere-availability/creating-and-using-vsphere-ha-clusters/vsphere-ha-admission-control/slot-policy-admission-control.html' },
  { label: 'Dedicated Failover Hosts admission control', url: 'https://techdocs.broadcom.com/us/en/vmware-cis/vsphere/vsphere/9-0/vsphere-availability/creating-and-using-vsphere-ha-clusters/vsphere-ha-admission-control/dedicated-failover-hosts-admission-control.html' },
  { label: 'Configure Admission Control (vSphere Client procedure)', url: 'https://techdocs.broadcom.com/us/en/vmware-cis/vsphere/vsphere/9-0/vsphere-availability/creating-and-using-vsphere-ha-clusters/configuring-cluster-settings/configure-admission-control.html' },
];

export type Verdict = { band: 'green' | 'amber' | 'red'; word: string; note: string };

export function verdictFor(postFailurePct: number): Verdict {
  if (postFailurePct > 100)
    return { band: 'red', word: 'over capacity', note: 'the surviving hosts cannot carry today’s load: some VMs will not restart, or everything runs contended' };
  if (postFailurePct > 90)
    return { band: 'amber', word: 'tight', note: 'everything restarts, but the survivors run hot: expect contention (watch CPU ready and memory latency) until the host returns' };
  return { band: 'green', word: 'protected', note: 'the surviving hosts absorb the failed host’s load with headroom to spare' };
}

/** Post-failure load as a % of the survivors (999 when nothing survives). */
export const postPct = (consumed: number, surviving: number) => (surviving > 0 ? (consumed / surviving) * 100 : 999);

export type FailoverInput = {
  hosts: number; ftt: number; coresPerHost: number; ghzPerCore: number; ramPerHost: number;
  /** % of cluster CPU / RAM consumed at peak */
  cpuUtil: number; ramUtil: number;
};

export function computeFailover({ hosts, ftt, coresPerHost, ghzPerCore, ramPerHost, cpuUtil, ramUtil }: FailoverInput) {
  const n = Math.max(2, Math.round(hosts));
  const f = Math.min(Math.max(1, Math.round(ftt)), n - 1);
  const cpuTotal = n * coresPerHost * ghzPerCore; // GHz
  const ramTotal = n * ramPerHost; // GB
  const reserveFrac = f / n; // vSphere HA "cluster resource percentage" auto value
  const cpuReserved = cpuTotal * reserveFrac;
  const ramReserved = ramTotal * reserveFrac;
  const cpuConsumed = (cpuUtil / 100) * cpuTotal;
  const ramConsumed = (ramUtil / 100) * ramTotal;
  const cpuSurviving = (n - f) * coresPerHost * ghzPerCore;
  const ramSurviving = (n - f) * ramPerHost;
  const cpuPost = postPct(cpuConsumed, cpuSurviving);
  const ramPost = postPct(ramConsumed, ramSurviving);
  const worstPost = Math.max(cpuPost, ramPost);
  const worstResource = cpuPost >= ramPost ? 'CPU' : 'memory';
  // Admission control: does today's consumption already eat into the reserve?
  const acBreachCpu = cpuConsumed > cpuTotal - cpuReserved;
  const acBreachRam = ramConsumed > ramTotal - ramReserved;
  // Max cluster utilisation that keeps the survivors green, i.e. post-failure <= 90% (the green/amber
  // boundary in verdictFor). post = util * n / (n - f), so util = ((n - f) / n) * 90.
  const maxGreenUtil = ((n - f) / n) * 90;
  return {
    n, f, cpuTotal, ramTotal, reserveFrac, cpuReserved, ramReserved, cpuConsumed, ramConsumed,
    cpuSurviving, ramSurviving, cpuPost, ramPost, worstPost, worstResource,
    acBreach: acBreachCpu || acBreachRam, verdict: verdictFor(worstPost), maxGreenUtil,
  };
}

/** The host-grid visual: tiles capped at 32 so huge clusters stay legible (tiles then represent pairs). */
export function hostTiles(n: number, f: number) {
  const tileCount = n <= 32 ? n : 32;
  const perTile = n / tileCount;
  const failedTiles = Math.max(1, Math.round(f / perTile));
  return { tileCount, perTile, failedTiles };
}

/** The question handed to Ask from either layout. */
export const failoverSeed = (m: ReturnType<typeof computeFailover>, cpuUtil: number, ramUtil: number) =>
  `My ${m.n}-host cluster runs at ${cpuUtil}% CPU and ${ramUtil}% RAM at peak. After losing ${m.f} host${m.f > 1 ? 's' : ''} the survivors would sit at ${Math.round(m.worstPost)}% ${m.worstResource}. What should I check or change?`;


const pctWord = (p: number) => (p > 400 ? '>400' : fmt.num(p, 0));

/** The result as Markdown, for a document or a ticket. */
export function failoverMarkdown(m: ReturnType<typeof computeFailover>, cpuUtil: number, ramUtil: number): string {
  return [
    `# Failover capacity: ${m.n} hosts, N+${m.f}`, '',
    `Verdict: ${m.verdict.word}. After losing ${m.f} of ${m.n} hosts the ${m.worstResource} of the survivors sits at ${pctWord(m.worstPost)}%: ${m.verdict.note}.`, '',
    '| Resource | Peak use | Total | HA reserve | Survivors | After the failure |', '| --- | --- | --- | --- | --- | --- |',
    `| CPU | ${cpuUtil}% | ${fmt.num(m.cpuTotal, 0)} GHz | ${fmt.num(m.cpuReserved, 0)} GHz | ${fmt.num(m.cpuSurviving, 0)} GHz | ${pctWord(m.cpuPost)}% |`,
    `| Memory | ${ramUtil}% | ${fmt.num(m.ramTotal, 0)} GB | ${fmt.num(m.ramReserved, 0)} GB | ${fmt.num(m.ramSurviving, 0)} GB | ${pctWord(m.ramPost)}% |`, '',
    `Stay at or below ${Math.floor(m.maxGreenUtil)}% of the full cluster to stay green after ${m.f} failure${m.f > 1 ? 's' : ''}. HA reserve: ${fmt.num(m.reserveFrac * 100, 0)}% (the default cluster resource percentage).`, '',
    'In the guide:', ...READS.map((r) => `- [${r.label}](https://isvara.io${r.href})`), '',
    'Failover capacity tool: https://isvara.io/tools/failover-capacity', '',
    NOT_OFFICIAL,
  ].join('\n');
}

/** The result as a printable report: the same content as the Markdown. */
export function failoverPdf(m: ReturnType<typeof computeFailover>, cpuUtil: number, ramUtil: number) {
  const row = (a: string[]) => `<tr>${a.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`;
  const H = [
    `<h1>Failover capacity: ${m.n} hosts, N+${m.f}</h1>`,
    `<p>Verdict: ${esc(m.verdict.word)}. After losing ${m.f} of ${m.n} hosts the ${esc(m.worstResource)} of the survivors sits at ${pctWord(m.worstPost)}%: ${esc(m.verdict.note)}.</p>`,
    '<table><tr><th>Resource</th><th>Peak use</th><th>Total</th><th>HA reserve</th><th>Survivors</th><th>After the failure</th></tr>',
    row(['CPU', `${cpuUtil}%`, `${fmt.num(m.cpuTotal, 0)} GHz`, `${fmt.num(m.cpuReserved, 0)} GHz`, `${fmt.num(m.cpuSurviving, 0)} GHz`, `${pctWord(m.cpuPost)}%`]),
    row(['Memory', `${ramUtil}%`, `${fmt.num(m.ramTotal, 0)} GB`, `${fmt.num(m.ramReserved, 0)} GB`, `${fmt.num(m.ramSurviving, 0)} GB`, `${pctWord(m.ramPost)}%`]),
    '</table>',
    `<p>Stay at or below ${Math.floor(m.maxGreenUtil)}% of the full cluster to stay green after ${m.f} failure${m.f > 1 ? 's' : ''}. HA reserve: ${fmt.num(m.reserveFrac * 100, 0)}% (the default cluster resource percentage).</p>`,
    '<h2>In the guide</h2>', `<ul>${READS.map((r) => `<li><a href="https://isvara.io${esc(r.href)}">${esc(r.label)}</a></li>`).join('')}</ul>`,
  ];
  return { title: 'Failover Capacity', subtitle: `${m.n} hosts, N+${m.f}`, html: H.join(''), note: NOT_OFFICIAL };
}
