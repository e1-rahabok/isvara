// The health check's downloads: the findings as CSV, the whole analysis as workbook sheets (the
// browser writes them with SheetJS), and the HTML body of the printable PDF. Pure: rows and strings.
import { esc } from '@/site-logic/calculators/format';
import { NOT_OFFICIAL } from '@/site-logic/common/notOfficial';
import { contentionNames, METRICS } from './counters';
import type { Wording } from '@/site-logic/wording/WordingProvider';
import { lensesIn, type Report } from './analyse';

type Cell = string | number | null;
export type Sheet = { name: string; rows: Cell[][] };

const SITE = 'https://isvara.io';
const gib = (mib: number | null) => (mib == null ? null : Math.round((mib / 1024) * 10) / 10);
const day = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : null);
const basisLabel = (b: string, wording: Wording) => (b === 'threshold' ? wording('health-check', 'report-basis-threshold') : wording('health-check', 'report-basis-principle'));
const svcLabel = (s: string | null) => (s ? s[0].toUpperCase() + s.slice(1) : '');
/** What the report could and could not see, in one sentence for each download. */
/** Where the counters came from: a CSV, or read live by an agent through the MCP server. */
export const countersFrom = (r: Report, wording: Wording) => {
  const live = r.contention?.live;
  if (!live) return wording('health-check', 'counters-from-export');
  if (!live.at) return wording('health-check', 'counters-from-live', { source: live.source });
  const at = live.at.slice(0, 16).replace('T', ' ');
  return wording('health-check', 'counters-from-live-at', { source: live.source, at });
};
const scopeNote = (r: Report, wording: Wording) => {
  if (!r.contention) return wording('health-check', 'report-scope-snapshot');
  const vms = r.contention.vms.toLocaleString('en-GB'), where = countersFrom(r, wording);
  return wording('health-check', 'report-scope-contention', { vms, where });
};
const utc = (iso: string, wording: Wording) => {
  const time = iso.slice(0, 16).replace('T', ' ');
  return wording('health-check', 'report-utc', { time });
};

/** A spreadsheet treats a cell starting with = + - @ (or a tab/CR) as a formula. Values here come from
 *  an uploaded file, so a VM named "=HYPERLINK(...)" must stay text: prefix it with a quote. */
const safe = (v: Cell): Cell => (typeof v === 'string' && /^[=+\-@\t\r]/.test(v) ? `'${v}` : v);
const csvCell = (v: Cell) => {
  const s = v == null ? '' : String(safe(v));
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export const toCsv = (rows: Cell[][]) => rows.map((r) => r.map(csvCell).join(',')).join('\n') + '\n';

const FINDING_HEAD = ['Rank', 'Cluster', 'Area', 'Check', 'Score', 'Band', 'Finding', 'Detail', 'Affected', 'Of', 'Examples', 'Basis', 'Rule', 'Read in the guide'];
const areas = (wording: Wording): Record<string, string> => ({
  contention: wording('health-check', 'report-area-contention'), memory: wording('health-check', 'report-area-memory'), cpu: wording('health-check', 'report-area-cpu'),
  storage: wording('health-check', 'report-area-storage'), config: wording('health-check', 'report-area-config'),
});
const findingRows = (r: Report, wording: Wording): Cell[][] => r.findings.map((f, i) => [
  i + 1, f.cluster, areas(wording)[f.lens] ?? f.lens, f.label, f.score, f.band, f.title, f.detail, f.affected, f.of,
  f.examples.join('; '), basisLabel(f.basis, wording), f.rule, `${SITE}${f.cite.href}`,
]);

export function findingsCsv(r: Report, wording: Wording): string {
  return toCsv([FINDING_HEAD, ...findingRows(r, wording), [], [NOT_OFFICIAL]]);
}

/** Every sheet of the downloadable report: the analysis first, then the parsed inventory. */
export function reportSheets(r: Report, wording: Wording, source = wording('health-check', 'report-default-source')): Sheet[] {
  const inv = r.inventory;
  const missing = wording('health-check', 'report-not-in-export');
  // The contention columns only when the counters were loaded.
  const shown = (k: { lens: string }) => k.lens !== 'contention' || r.contention != null;
  const servers = r.servers.join(', ');
  const ctrVms = r.contention?.vms.toLocaleString('en-GB') ?? '', where = r.contention ? countersFrom(r, wording) : '', matched = r.contention?.matched.toLocaleString('en-GB') ?? '';
  const counterLine = !r.contention ? '' : r.contention.live ? wording('health-check', 'report-counters-live', { vms: ctrVms, where }) : wording('health-check', 'report-counters-matched', { vms: ctrVms, where, matched });
  const summary: Cell[][] = [
    [wording('health-check', 'report-summary-title'), source],
    [NOT_OFFICIAL],
    [wording('health-check', 'report-label-exported'), r.exportedAt ? utc(r.exportedAt, wording) : missing],
    [wording('health-check', 'report-label-rvtools-version'), r.rvtoolsVersion ?? missing],
    [r.servers.length > 1 ? wording('health-check', 'report-label-vcenters') : wording('health-check', 'report-label-vcenter'), servers || missing],
    [wording('health-check', 'report-label-tabs'), r.tabs.join(', ') || wording('health-check', 'report-none')],
    ...(r.contention ? [[wording('health-check', 'report-label-counters'), counterLine]] : []),
    [],
    [wording('health-check', 'report-label-estate-score'), r.estateScore], [wording('health-check', 'report-label-estate-band'), r.estateBand],
    [wording('health-check', 'report-label-clusters'), r.totals.clusters], [wording('health-check', 'report-label-hosts'), r.totals.hosts], [wording('health-check', 'report-label-vms'), r.totals.vms], [wording('health-check', 'report-label-powered-on'), r.totals.vmsOn],
    [wording('health-check', 'report-label-templates'), r.totals.templates], [wording('health-check', 'report-label-datastores'), r.totals.datastores], [wording('health-check', 'report-label-snapshots'), r.totals.snapshots], [wording('health-check', 'report-label-findings'), r.findings.length],
    [],
    [wording('health-check', 'report-how-title')],
    [wording('health-check', 'report-how-checks')],
    [wording('health-check', 'report-how-weightage')],
    [wording('health-check', 'report-how-overcommit')],
    [wording('health-check', 'report-how-basis')],
    [scopeNote(r, wording)],
    ...(r.skipped.length ? [[], [wording('health-check', 'report-not-checked')], ...r.skipped.map((s) => [s])] : []),
    ...(r.notes.length ? [[], [wording('health-check', 'report-notes-title')], ...r.notes.map((s) => [s])] : []),
  ];
  const clusters: Cell[][] = [
    ['Cluster', 'vCenter', 'Datacenter', 'Class of service', 'Score', 'Band', 'Hosts', 'VMs', 'Powered on', 'Templates', 'vCPUs (on)', 'Threads', 'vRAM on (GiB)', 'Physical RAM (GiB)',
      ...(r.clusters[0]?.checks.filter(shown).flatMap((k) => [`${k.label} · score`, `${k.label} · reading`]) ?? [])],
    ...r.clusters.map((c) => [c.name, c.server, c.datacenter, svcLabel(c.svc), c.scored ? c.score : '', c.scored ? c.band : wording('health-check', 'report-not-scored'), c.hosts, c.vms, c.vmsOn, c.templates, c.vcpusOn, c.threads, c.vramOnGiB, c.physGiB,
      ...c.checks.filter(shown).flatMap((k) => [k.score, k.value])]),
  ];
  const review: Cell[][] = [['Cluster', 'Item', 'Detail', 'Count', 'Read in the guide'], ...r.review.map((x) => [x.cluster, x.title, x.detail, x.count, `${SITE}${x.cite.href}`])];
  const vms: Cell[][] = [
    ['VM', 'vCenter', 'Datacenter', 'Cluster', 'Host', 'Power', 'Template', 'vCPU', 'Memory GiB', 'Provisioned GiB', 'In use GiB', 'HW version', 'OS', 'Tools', 'Ballooned MiB', 'Swapped MiB', 'Compressed MiB', 'CPU limit MHz', 'Memory limit MiB', 'Consolidation needed'],
    ...inv.vms.map((v) => [v.name, v.server, v.datacenter, v.cluster, v.host, v.poweredOn ? 'on' : 'off', v.template ? 'yes' : 'no', v.cpus, gib(v.memMiB), gib(v.provisionedMiB), gib(v.inUseMiB), v.hwVersion, v.os,
      v.tools, v.balloonedMiB, v.swappedMiB, v.compressedMiB, v.cpuLimitMHz, v.memLimitMiB, v.consolidationNeeded ? 'yes' : 'no']),
  ];
  const hosts: Cell[][] = [
    ['Host', 'vCenter', 'Datacenter', 'Cluster', 'Maintenance', 'CPU model', 'ESXi', 'Cores', 'Cores per socket', 'HT active', 'Memory GiB', 'CPU usage %', 'Memory usage %', 'VMs', 'vCPUs', 'vCPUs per core', 'VM memory ballooned MiB', 'VM memory swapped MiB'],
    ...inv.hosts.map((h) => [h.name, h.server, h.datacenter, h.cluster, h.maintenance ? 'yes' : 'no', h.cpuModel, h.esxVersion, h.cores, h.coresPerSocket, h.htActive == null ? null : h.htActive ? 'yes' : 'no', gib(h.memMiB), h.cpuUsagePct, h.memUsagePct, h.vms, h.vcpus, h.vcpusPerCore, h.vmBalloonedMiB, h.vmSwappedMiB]),
  ];
  const datastores: Cell[][] = [
    ['Datastore', 'vCenter', 'Cluster', 'Type', 'Capacity GiB', 'Free GiB', 'Free %', 'Provisioned GiB', 'Provisioned % of capacity', 'Hosts'],
    ...inv.datastores.map((d) => [d.name, d.server, d.cluster, d.type, gib(d.capacityMiB), gib(d.freeMiB), d.freePct == null ? null : Math.round(d.freePct * 10) / 10, gib(d.provisionedMiB),
      d.provisionedMiB != null && d.capacityMiB ? Math.round((d.provisionedMiB / d.capacityMiB) * 100) : null, d.hosts.join(', ')]),
  ];
  const at = inv.exportedAt ?? new Date();
  const snapshots: Cell[][] = [
    ['VM', 'vCenter', 'Cluster', 'Snapshot', 'Taken', 'Age (days)', 'Size GiB'],
    ...inv.snapshots.map((s) => [s.vm, s.server, s.cluster, s.name, day(s.date), s.date ? Math.floor((at.getTime() - s.date.getTime()) / 86400000) : null, gib(s.sizeMiB)]),
  ];
  const names = contentionNames(wording);
  // Each cluster per counter: its worst VM and its depth (the average of worsts, which scores).
  const byCluster: Cell[][] = [
    ['Cluster', 'Counter', 'Worst VM', 'Reading', 'Depth (average of worsts)', 'Score', 'VMs over the threshold', 'VMs with the counter'],
    ...r.clusters.flatMap((c) => c.signals.map((g) => [c.name, names[g.metric], g.vm, g.value, Math.round(g.depth * 100) / 100, g.score, g.over, g.of])),
  ];
  const counters: Cell[][] = [
    ['VM', 'Cluster (as read)', 'Host', ...METRICS.map((m) => names[m])],
    ...r.readings.map((x) => [x.vm, x.cluster, x.host, ...METRICS.map((m) => x[m])]),
  ];
  const clean = (rows: Cell[][]) => rows.map((row) => row.map(safe));
  const hasInventory = inv.vms.length > 0 || inv.hosts.length > 0;
  return [
    { name: 'Summary', rows: summary }, { name: 'Clusters', rows: clusters }, { name: 'Findings', rows: [FINDING_HEAD, ...findingRows(r, wording)] },
    { name: 'Review', rows: review },
    ...(hasInventory ? [{ name: 'VMs', rows: vms }, { name: 'Hosts', rows: hosts }, { name: 'Datastores', rows: datastores }, { name: 'Snapshots', rows: snapshots }] : []),
    ...(r.contention ? [{ name: 'Contention by cluster', rows: byCluster }] : []),
    ...(r.readings.length ? [{ name: 'Contention by VM', rows: counters }] : []),
  ].map((s) => ({ ...s, rows: clean(s.rows) }));
}

const BAND_INK: Record<string, string> = { green: '#17915a', yellow: '#a87c00', orange: '#c8601a', red: '#c8362f' };

/** The body of the printable report (user-interface/tools/report.ts wraps it with the header). */
export function reportHtml(r: Report, wording: Wording, source: string): { title: string; subtitle: string; html: string } {
  const date = (r.exportedAt ?? '').slice(0, 10);
  const exported = r.exportedAt ? wording('health-check', 'report-pdf-exported', { date }) : wording('health-check', 'report-pdf-no-date');
  const na = `<span style="color:#858a92">${wording('health-check', 'report-na')}</span>`;
  const chip = (score: number | null, band: string | null) => (score == null ? na : `<b style="color:${BAND_INK[band ?? 'green']}">${score}</b>`);
  const areas = lensesIn(r, wording);
  const clusterRows = r.clusters.map((c) => {
    const size = c.vms || c.hosts ? wording('health-check', 'report-pdf-size', { hosts: c.hosts, vms: c.vms }) : wording('health-check', 'report-pdf-size-counters', { readings: c.readings });
    return `<tr><td><b>${esc(c.name)}</b><br><span style="color:#5a5f68">${size}${c.svc ? ` · ${svcLabel(c.svc)}` : ''}</span></td>${areas.map((l) => {
      const k = c.lenses[l.id];
      return `<td>${k ? `${chip(k.score, k.band)} · ${esc(k.value)}` : na}</td>`;
    }).join('')}<td>${c.scored ? chip(c.score, c.band) : `<span style="color:#858a92">${wording('health-check', 'report-not-scored')}</span>`}</td></tr>`;
  }).join('');
  const findings = r.findings.slice(0, 40).map((f, i) => {
    const score = wording('health-check', 'report-pdf-score', { score: String(f.score), band: esc(f.band ?? '') });
    return `<h3>${i + 1}. ${esc(f.cluster)} · ${esc(f.title)} <span style="font-weight:400;color:${BAND_INK[f.band ?? 'red']}">${score}</span></h3>
<p>${esc(f.detail)}${f.examples.length ? `<br><span style="color:#5a5f68">${esc(f.examples.join(' · '))}</span>` : ''}</p>
<p style="font-size:8.5pt;color:#5a5f68">${esc(basisLabel(f.basis, wording))}: ${esc(f.rule)} <a href="${SITE}${f.cite.href}">${esc(f.cite.label)}</a></p>`;
  }).join('');
  const review = r.review.length ? `<h2>${wording('health-check', 'report-pdf-review')}</h2><ul>${r.review.map((x) => `<li><b>${esc(x.cluster)}</b>: ${esc(x.title)}. ${esc(x.detail)}</li>`).join('')}</ul>` : '';
  const totals = wording('health-check', 'report-pdf-totals', { clusters: r.totals.clusters, hosts: r.totals.hosts, vms: r.totals.vms.toLocaleString('en-GB') });
  const estateScore = `<b style="color:${BAND_INK[r.estateBand]}">${r.estateScore}/100 (${r.estateBand})</b>`;
  const estate = wording('health-check', 'report-pdf-estate', { score: estateScore, findings: r.findings.length });
  const more = r.findings.length > 40 ? `<p>${wording('health-check', 'report-pdf-more', { count: r.findings.length - 40 })}</p>` : '';
  const title = wording('health-check', 'report-title');
  const scope = esc(scopeNote(r, wording));
  const about = wording('health-check', 'report-pdf-about', { scope });
  const html = `<h1>${title}</h1>
<p>${esc(source)} · ${esc(exported)}${r.servers.length ? ` · ${esc(r.servers.join(', '))}` : ''} · ${totals}</p>
<p>${estate}</p>
<h2>${wording('health-check', 'report-pdf-clusters')}</h2><table><thead><tr><th>${wording('health-check', 'report-pdf-th-cluster')}</th>${areas.map((l) => `<th>${l.label}</th>`).join('')}<th>${wording('health-check', 'report-pdf-th-score')}</th></tr></thead><tbody>${clusterRows}</tbody></table>
<h2>${wording('health-check', 'report-pdf-fix-order')}</h2>${findings || `<p>${wording('health-check', 'report-pdf-no-findings')}</p>`}${more}
${review}
<h2>${wording('health-check', 'report-pdf-about-title')}</h2><p>${about}</p>`;
  return { title, subtitle: `${source} · ${exported}`, html };
}
