// The health check's downloads: the findings as CSV, the whole analysis as workbook sheets (the
// browser writes them with SheetJS), and the HTML body of the printable PDF. Pure: rows and strings.
import { esc } from '@/site-logic/calculators/format';
import { NOT_OFFICIAL } from '@/site-logic/common/notOfficial';
import { CONTENTION_NAME, METRICS } from './counters';
import { lensesIn, type Report } from './analyse';

type Cell = string | number | null;
export type Sheet = { name: string; rows: Cell[][] };

const SITE = 'https://isvara.io';
const gib = (mib: number | null) => (mib == null ? null : Math.round((mib / 1024) * 10) / 10);
const day = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : null);
const basisLabel = (b: string) => (b === 'threshold' ? "guide's threshold" : "guide's principle, Isvara's bands");
const svcLabel = (s: string | null) => (s ? s[0].toUpperCase() + s.slice(1) : '');
/** What the report could and could not see, in one sentence for each download. */
/** Where the counters came from: a CSV, or read live by an agent through the MCP server. */
export const countersFrom = (r: Report) => {
  const live = r.contention?.live;
  return live ? `read live from ${live.source}${live.at ? ` at ${live.at.slice(0, 16).replace('T', ' ')} UTC` : ''}` : 'from a VCF Operations export';
};
const scopeNote = (r: Report) => r.contention
  ? `Contention (CPU ready, memory and disk latency, dropped packets) is scored on the Operations Score curve from the counters for ${r.contention.vms.toLocaleString('en-GB')} VMs, ${countersFrom(r)}. RVTools figures are read at export time.`
  : 'RVTools is one snapshot of inventory and configuration, read at export time. It carries no contention counters (CPU ready, memory and disk latency, dropped packets), so this is not an Operations Score: add a VCF Operations export of the four counters for that.';

/** A spreadsheet treats a cell starting with = + - @ (or a tab/CR) as a formula. Values here come from
 *  an uploaded file, so a VM named "=HYPERLINK(...)" must stay text: prefix it with a quote. */
const safe = (v: Cell): Cell => (typeof v === 'string' && /^[=+\-@\t\r]/.test(v) ? `'${v}` : v);
const csvCell = (v: Cell) => {
  const s = v == null ? '' : String(safe(v));
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export const toCsv = (rows: Cell[][]) => rows.map((r) => r.map(csvCell).join(',')).join('\n') + '\n';

const FINDING_HEAD = ['Rank', 'Cluster', 'Area', 'Check', 'Score', 'Band', 'Finding', 'Detail', 'Affected', 'Of', 'Examples', 'Basis', 'Rule', 'Read in the guide'];
const AREA: Record<string, string> = { contention: 'Contention', memory: 'Memory', cpu: 'CPU', storage: 'Storage', config: 'Configuration' };
const findingRows = (r: Report): Cell[][] => r.findings.map((f, i) => [
  i + 1, f.cluster, AREA[f.lens] ?? f.lens, f.label, f.score, f.band, f.title, f.detail, f.affected, f.of,
  f.examples.join('; '), basisLabel(f.basis), f.rule, `${SITE}${f.cite.href}`,
]);

export function findingsCsv(r: Report): string {
  return toCsv([FINDING_HEAD, ...findingRows(r), [], [NOT_OFFICIAL]]);
}

/** Every sheet of the downloadable report: the analysis first, then the parsed inventory. */
export function reportSheets(r: Report, source = 'RVTools export'): Sheet[] {
  const inv = r.inventory;
  // The contention columns only when the counters were loaded.
  const shown = (k: { lens: string }) => k.lens !== 'contention' || r.contention != null;
  const summary: Cell[][] = [
    ['Isvara health check', source],
    [NOT_OFFICIAL],
    ['Exported (vMetaData)', r.exportedAt ? r.exportedAt.slice(0, 16).replace('T', ' ') + ' UTC' : 'not in the export'],
    ['RVTools version', r.rvtoolsVersion ?? 'not in the export'],
    [r.servers.length > 1 ? 'vCenters' : 'vCenter', r.servers.join(', ') || 'not in the export'],
    ['Tabs read', r.tabs.join(', ') || 'none'],
    ...(r.contention ? [['Contention counters', `${r.contention.vms.toLocaleString('en-GB')} VMs, ${countersFrom(r)}${r.contention.live ? '' : `, ${r.contention.matched.toLocaleString('en-GB')} matched to the RVTools inventory`}`]] : []),
    [],
    ['Estate score (VM-weighted)', r.estateScore], ['Estate band', r.estateBand],
    ['Clusters', r.totals.clusters], ['Hosts', r.totals.hosts], ['VMs', r.totals.vms], ['Powered on', r.totals.vmsOn],
    ['Templates', r.totals.templates], ['Datastores', r.totals.datastores], ['Snapshots', r.totals.snapshots], ['Findings', r.findings.length],
    [],
    ['How to read this'],
    ['Each check applies a rule from the private-cloud guide at isvara.io. Scores use the site\'s four bands: green 75-100, yellow 50-74, orange 25-49, red 0-24.'],
    ['A cluster\'s score combines its checks with the guide\'s progressive weightage (green x1, yellow x2, orange x4, red x8). The estate score weights clusters by VM count.'],
    ['Overcommit is graded against the cluster\'s class of service when it has one (Gold, Silver or Bronze, set on the screen or read from the cluster\'s name); otherwise against the guide\'s general levels.'],
    ['"Basis" says whether the guide gives the number used for red, or only the principle (the band edges are then Isvara\'s).'],
    [scopeNote(r)],
    ...(r.skipped.length ? [[], ['Not checked (tab missing from the export)'], ...r.skipped.map((s) => [s])] : []),
    ...(r.notes.length ? [[], ['Notes from reading the file'], ...r.notes.map((s) => [s])] : []),
  ];
  const clusters: Cell[][] = [
    ['Cluster', 'vCenter', 'Datacenter', 'Class of service', 'Score', 'Band', 'Hosts', 'VMs', 'Powered on', 'Templates', 'vCPUs (on)', 'Threads', 'vRAM on (GiB)', 'Physical RAM (GiB)',
      ...(r.clusters[0]?.checks.filter(shown).flatMap((k) => [`${k.label} · score`, `${k.label} · reading`]) ?? [])],
    ...r.clusters.map((c) => [c.name, c.server, c.datacenter, svcLabel(c.svc), c.scored ? c.score : '', c.scored ? c.band : 'not scored', c.hosts, c.vms, c.vmsOn, c.templates, c.vcpusOn, c.threads, c.vramOnGiB, c.physGiB,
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
  // Each cluster per counter: its worst VM and its depth (the average of worsts, which scores).
  const byCluster: Cell[][] = [
    ['Cluster', 'Counter', 'Worst VM', 'Reading', 'Depth (average of worsts)', 'Score', 'VMs over the threshold', 'VMs with the counter'],
    ...r.clusters.flatMap((c) => c.signals.map((g) => [c.name, CONTENTION_NAME[g.metric], g.vm, g.value, Math.round(g.depth * 100) / 100, g.score, g.over, g.of])),
  ];
  const counters: Cell[][] = [
    ['VM', 'Cluster (as read)', 'Host', ...METRICS.map((m) => CONTENTION_NAME[m])],
    ...r.readings.map((x) => [x.vm, x.cluster, x.host, ...METRICS.map((m) => x[m])]),
  ];
  const clean = (rows: Cell[][]) => rows.map((row) => row.map(safe));
  const hasInventory = inv.vms.length > 0 || inv.hosts.length > 0;
  return [
    { name: 'Summary', rows: summary }, { name: 'Clusters', rows: clusters }, { name: 'Findings', rows: [FINDING_HEAD, ...findingRows(r)] },
    { name: 'Review', rows: review },
    ...(hasInventory ? [{ name: 'VMs', rows: vms }, { name: 'Hosts', rows: hosts }, { name: 'Datastores', rows: datastores }, { name: 'Snapshots', rows: snapshots }] : []),
    ...(r.contention ? [{ name: 'Contention by cluster', rows: byCluster }] : []),
    ...(r.readings.length ? [{ name: 'Contention by VM', rows: counters }] : []),
  ].map((s) => ({ ...s, rows: clean(s.rows) }));
}

const BAND_INK: Record<string, string> = { green: '#17915a', yellow: '#a87c00', orange: '#c8601a', red: '#c8362f' };

/** The body of the printable report (user-interface/tools/report.ts wraps it with the header). */
export function reportHtml(r: Report, source: string): { title: string; subtitle: string; html: string } {
  const exported = r.exportedAt ? `exported ${r.exportedAt.slice(0, 10)}` : 'export date not recorded';
  const chip = (score: number | null, band: string | null) => (score == null ? '<span style="color:#858a92">n/a</span>' : `<b style="color:${BAND_INK[band ?? 'green']}">${score}</b>`);
  const areas = lensesIn(r);
  const clusterRows = r.clusters.map((c) => `<tr><td><b>${esc(c.name)}</b><br><span style="color:#5a5f68">${c.vms || c.hosts ? `${c.hosts} hosts · ${c.vms} VMs` : `${c.readings} VMs (counters)`}${c.svc ? ` · ${svcLabel(c.svc)}` : ''}</span></td>${areas.map((l) => {
    const k = c.lenses[l.id];
    return `<td>${k ? `${chip(k.score, k.band)} · ${esc(k.value)}` : '<span style="color:#858a92">n/a</span>'}</td>`;
  }).join('')}<td>${c.scored ? chip(c.score, c.band) : '<span style="color:#858a92">not scored</span>'}</td></tr>`).join('');
  const findings = r.findings.slice(0, 40).map((f, i) => `<h3>${i + 1}. ${esc(f.cluster)} · ${esc(f.title)} <span style="font-weight:400;color:${BAND_INK[f.band ?? 'red']}">${f.score}/100 ${esc(f.band ?? '')}</span></h3>
<p>${esc(f.detail)}${f.examples.length ? `<br><span style="color:#5a5f68">${esc(f.examples.join(' · '))}</span>` : ''}</p>
<p style="font-size:8.5pt;color:#5a5f68">${esc(basisLabel(f.basis))}: ${esc(f.rule)} <a href="${SITE}${f.cite.href}">${esc(f.cite.label)}</a></p>`).join('');
  const review = r.review.length ? `<h2>To review</h2><ul>${r.review.map((x) => `<li><b>${esc(x.cluster)}</b>: ${esc(x.title)}. ${esc(x.detail)}</li>`).join('')}</ul>` : '';
  const html = `<h1>Health check</h1>
<p>${esc(source)} · ${esc(exported)}${r.servers.length ? ` · ${esc(r.servers.join(', '))}` : ''} · ${r.totals.clusters} clusters, ${r.totals.hosts} hosts, ${r.totals.vms.toLocaleString('en-GB')} VMs</p>
<p>Estate score <b style="color:${BAND_INK[r.estateBand]}">${r.estateScore}/100 (${r.estateBand})</b>, VM-weighted. ${r.findings.length} findings, worst first below.</p>
<h2>Clusters</h2><table><thead><tr><th>Cluster</th>${areas.map((l) => `<th>${l.label}</th>`).join('')}<th>Score</th></tr></thead><tbody>${clusterRows}</tbody></table>
<h2>Fix in this order</h2>${findings || '<p>No findings: every check is green.</p>'}${r.findings.length > 40 ? `<p>${r.findings.length - 40} more in the workbook download.</p>` : ''}
${review}
<h2>About this report</h2><p>Each check applies a rule from the guide; "guide's principle" means the guide gives the rule but not the number, and the band edges are Isvara's. ${esc(scopeNote(r))}</p>`;
  return { title: 'Health check', subtitle: `${source} · ${exported}`, html };
}
