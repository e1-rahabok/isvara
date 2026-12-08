// Regression test for the RVTools health-check engine (site-logic/health-check). No test framework: it
// transpiles the engine with TypeScript's own API, writes RVTools-shaped exports in every format the
// site accepts (.xlsx, .xls, and per-tab .csv, comma and semicolon), reads each back through the
// same code the browser runs (workbookTables / csvRows -> parseInventory -> analyse), and asserts
// what comes out. Exit 1 on any failure.   Run: npm run test:rvtools
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const ts = req('typescript');
import zlib from 'node:zlib';
import { req } from './lib/website-modules.mjs'
import { fileWording as wording } from '../build/website/site-logic/infographics/diagramWords.mjs';
const XLSX = req('xlsx');

const ROOT = process.cwd();
const OUT = path.join(ROOT, '.tmp', 'test-rvtools');

// ---- transpile site-logic/health-check (and what it imports from lib/) to runnable .mjs -------------------------
function build(entry) {
  const done = new Set();
  const queue = [entry];
  while (queue.length) {
    const rel = queue.pop();
    if (done.has(rel)) continue;
    done.add(rel);
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    let js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
    js = js.replace(/from\s+['"]([^'"]+)['"]/g, (m, spec) => {
      let target;
      if (spec.startsWith('@/')) target = spec.slice(2);
      else if (spec.startsWith('.')) target = path.posix.join(path.posix.dirname(rel), spec);
      else return m;
      const file = ['.ts', '.tsx', '/index.ts'].map((e) => target + e).find((f) => fs.existsSync(path.join(ROOT, f)));
      if (!file) throw new Error(`cannot resolve ${spec} from ${rel}`);
      queue.push(file);
      const fromDir = path.posix.dirname(rel);
      let r = path.posix.relative(fromDir, file.replace(/\.tsx?$/, '.mjs'));
      if (!r.startsWith('.')) r = './' + r;
      return `from '${r}'`;
    });
    const dest = path.join(OUT, rel.replace(/\.tsx?$/, '.mjs'));
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, js);
  }
}
fs.rmSync(OUT, { recursive: true, force: true });
for (const f of ['site-logic/health-check/parse.ts', 'site-logic/health-check/workbook.ts', 'site-logic/health-check/csv.ts', 'site-logic/health-check/counters.ts', 'site-logic/health-check/analyse.ts', 'site-logic/health-check/sample.ts', 'site-logic/health-check/report.ts', 'site-logic/health-check/anonymise.ts', 'site-logic/health-check/names.ts', 'site-logic/answering/aliases.ts', 'site-logic/health-check/fleet.ts', 'site-logic/calculators/tcoEstate.ts']) {
  if (fs.existsSync(path.join(ROOT, f))) build(f);
}
const load = (rel) => import(pathToFileURL(path.join(OUT, rel.replace(/\.ts$/, '.mjs'))).href);
const { parseInventory, noteText } = await load('site-logic/health-check/parse.ts');
const { workbookTables, ReadError, readErrorText } = await load('site-logic/health-check/workbook.ts');
const { csvRows } = await load('site-logic/health-check/csv.ts');
const analyseMod = fs.existsSync(path.join(OUT, 'site-logic/health-check/analyse.mjs')) ? await load('site-logic/health-check/analyse.ts') : null;
const sampleMod = fs.existsSync(path.join(OUT, 'site-logic/health-check/sample.mjs')) ? await load('site-logic/health-check/sample.ts') : null;
const reportMod = fs.existsSync(path.join(OUT, 'site-logic/health-check/report.mjs')) ? await load('site-logic/health-check/report.ts') : null;
const { parseCounters, looksLikeCounters, summariseByCluster, parseLive, LIVE_PREFIX } = await load('site-logic/health-check/counters.ts');
const { anonymisedTables } = await load('site-logic/health-check/anonymise.ts');
const { estateNames } = await load('site-logic/health-check/names.ts');
const { nameBook } = await load('site-logic/answering/aliases.ts');
const { parseFleet, fleetExports } = await load('site-logic/health-check/fleet.ts');

// ---- assertions -------------------------------------------------------------------------------------
let failed = 0;
const ok = (cond, msg) => { if (cond) console.log(`  ok   ${msg}`); else { failed++; console.log(`  FAIL ${msg}`); } };

// ---- a small RVTools-shaped estate, written the way RVTools 4.x writes it ------------------------------
const exported = new Date(Date.UTC(2026, 9, 1, 9, 30));
const FIXTURE = {
  vInfo: [
    ['VM', 'Powerstate', 'Template', 'Connection state', 'Heartbeat', 'Consolidation Needed', 'CPUs', 'Memory', 'Provisioned MiB', 'In Use MiB', 'HW version', 'Datacenter', 'Cluster', 'Host', 'OS according to the VMware Tools'],
    ['app-01', 'poweredOn', 'False', 'connected', 'green', 'False', 4, 16384, 102400, 81920, 'vmx-19', 'DC1', 'prod', 'esx-01', 'Microsoft Windows Server 2022'],
    ['app-02', 'poweredOn', 'False', 'connected', 'green', 'True', 8, 32768, 204800, 150000, 'vmx-19', 'DC1', 'prod', 'esx-02', 'Ubuntu Linux (64-bit)'],
    ['old-01', 'poweredOff', 'False', 'connected', 'gray', 'False', 2, 4096, 51200, 51200, 'vmx-13', 'DC1', 'prod', 'esx-02', ''],
    ['tmpl-rhel', 'poweredOff', 'True', 'connected', 'gray', 'False', 2, 4096, 40960, 10240, 'vmx-19', 'DC1', 'prod', 'esx-01', ''],
    ['dev-01', 'poweredOn', 'False', 'connected', 'green', 'False', 16, 65536, 409600, 300000, 'vmx-17', 'DC1', 'dev', 'esx-03', 'Red Hat Enterprise Linux 9'],
  ],
  vCPU: [
    ['VM', 'Powerstate', 'CPUs', 'Reservation', 'Limit', 'Cluster', 'Host'],
    ['app-01', 'poweredOn', 4, 0, -1, 'prod', 'esx-01'],
    ['app-02', 'poweredOn', 8, 0, 4000, 'prod', 'esx-02'],
    ['dev-01', 'poweredOn', 16, 0, -1, 'dev', 'esx-03'],
  ],
  vMemory: [
    ['VM', 'Powerstate', 'Size MiB', 'Consumed', 'Active', 'Ballooned', 'Swapped', 'Reservation', 'Limit', 'Cluster', 'Host'],
    ['app-01', 'poweredOn', 16384, 16000, 4000, 0, 0, 0, -1, 'prod', 'esx-01'],
    ['app-02', 'poweredOn', 32768, 30000, 9000, 2048, 512, 0, -1, 'prod', 'esx-02'],
    ['dev-01', 'poweredOn', 65536, 60000, 30000, 0, 0, 0, 32768, 'dev', 'esx-03'],
  ],
  vSnapshot: [
    ['VM', 'Powerstate', 'Name', 'Description', 'Date / time', 'Filename', 'Size MiB (vmsn)', 'Size MiB (total)', 'Quiesced', 'State', 'Cluster', 'Host'],
    ['app-02', 'poweredOn', 'before-patch', '', new Date(Date.UTC(2026, 6, 1, 10, 0)), '[ds1] app-02/app-02-Snapshot1.vmsn', 10, 40960, 'False', 'poweredOn', 'prod', 'esx-02'],
  ],
  vTools: [
    ['VM', 'Powerstate', 'Template', 'VM Version', 'Tools', 'Tools Version', 'Required Version', 'Upgradeable', 'Cluster'],
    ['app-01', 'poweredOn', 'False', 'vmx-19', 'toolsOk', '12352', '12352', 'False', 'prod'],
    ['app-02', 'poweredOn', 'False', 'vmx-19', 'toolsOld', '11365', '12352', 'True', 'prod'],
    ['dev-01', 'poweredOn', 'False', 'vmx-17', 'toolsNotRunning', '12352', '12352', 'False', 'dev'],
  ],
  vPartition: [
    ['VM', 'Powerstate', 'Disk', 'Capacity MiB', 'Consumed MiB', 'Free MiB', 'Free %', 'Cluster'],
    ['app-01', 'poweredOn', 'C:\\', 102400, 97280, 5120, 5, 'prod'],
    ['dev-01', 'poweredOn', '/', 51200, 10240, 40960, 80, 'dev'],
  ],
  vHost: [
    ['Host', 'Datacenter', 'Cluster', 'Config status', 'in Maintenance Mode', 'CPU Model', 'Speed', '# CPU', 'Cores per CPU', '# Cores', 'CPU usage %', '# Memory', 'Memory usage %', '# VMs', '# vCPUs', 'vCPUs per Core', 'vRAM', 'VM Memory Swapped', 'VM Memory Ballooned', 'ESX Version'],
    ['esx-01', 'DC1', 'prod', 'green', 'False', 'Intel Xeon Gold 6330', 2000, 2, 28, 56, 42, 524288, 61, 2, 6, 0.11, 20480, 0, 0, 'VMware ESXi 8.0.3 build-24022510'],
    ['esx-02', 'DC1', 'prod', 'green', 'False', 'Intel Xeon Gold 6330', 2000, 2, 28, 56, 47, 524288, 72, 2, 10, 0.18, 36864, 512, 2048, 'VMware ESXi 8.0.3 build-24022510'],
    ['esx-03', 'DC1', 'dev', 'green', 'False', 'AMD EPYC 7313', 3000, 1, 16, 16, 88, 131072, 93, 1, 16, 1, 65536, 0, 0, 'VMware ESXi 8.0.2 build-23305546'],
  ],
  vCluster: [
    ['Name', 'Config status', 'OverallStatus', 'NumHosts', 'numEffectiveHosts', 'TotalCpu', 'NumCpuCores', 'NumCpuThreads', 'TotalMemory', 'HA enabled', 'Failover Level', 'AdmissionControlEnabled', 'DRS enabled', 'DRS default VM behavior'],
    ['prod', 'green', 'green', 2, 2, 224000, 112, 224, 1099511627776, 'True', 1, 'True', 'True', 'fullyAutomated'],
    ['dev', 'green', 'yellow', 1, 1, 48000, 16, 32, 137438953472, 'False', 0, 'False', 'False', 'manual'],
  ],
  vDatastore: [
    ['Name', 'Config status', 'Accessible', 'Type', '# VMs', 'Capacity MiB', 'Provisioned MiB', 'In Use MiB', 'Free MiB', 'Free %', 'Hosts', 'Cluster name'],
    ['ds-prod-01', 'green', 'True', 'VMFS', 4, 1048576, 1310720, 917504, 131072, 12.5, 'esx-01, esx-02', 'prod'],
    ['ds-dev-01', 'green', 'True', 'VMFS', 1, 1048576, 409600, 300000, 748576, 71.4, 'esx-03', 'dev'],
  ],
  vMetaData: [
    ['RVTools major version', 'RVTools version', 'xlsx creation datetime', 'Server'],
    ['4', '4.6.1', exported, 'vcenter.lab.local'],
  ],
};

function book() {
  const wb = XLSX.utils.book_new();
  for (const [name, rows] of Object.entries(FIXTURE)) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows, { cellDates: true }), name);
  return wb;
}

function checkInventory(label, inv) {
  console.log(`\n${label}`);
  ok(inv.vms.length === 5, `5 VMs read (got ${inv.vms.length})`);
  ok(inv.hosts.length === 3 && inv.clusters.length === 2 && inv.datastores.length === 2, `3 hosts, 2 clusters, 2 datastores (got ${inv.hosts.length}, ${inv.clusters.length}, ${inv.datastores.length})`);
  const a2 = inv.vms.find((v) => v.name === 'app-02');
  ok(a2 && a2.poweredOn && a2.cpus === 8 && a2.memMiB === 32768 && a2.cluster === 'prod', 'app-02: powered on, 8 vCPU, 32 GiB, cluster prod');
  ok(a2 && a2.balloonedMiB === 2048 && a2.swappedMiB === 512, `app-02 balloon 2048 / swap 512 from vMemory (got ${a2?.balloonedMiB} / ${a2?.swappedMiB})`);
  ok(a2 && a2.cpuLimitMHz === 4000 && a2.consolidationNeeded && a2.tools === 'toolsOld', 'app-02: CPU limit 4000 MHz, consolidation needed, tools old');
  const a1 = inv.vms.find((v) => v.name === 'app-01');
  ok(a1 && a1.cpuLimitMHz === null && a1.memLimitMiB === null, 'a limit of -1 reads as unlimited');
  const t = inv.vms.find((v) => v.name === 'tmpl-rhel');
  ok(t && t.template && !t.poweredOn, 'tmpl-rhel is a powered-off template');
  ok(inv.hosts.find((h) => h.name === 'esx-03')?.vcpusPerCore === 1, 'esx-03: 1 vCPU per core');
  const prod = inv.clusters.find((c) => c.name === 'prod');
  ok(prod && prod.haEnabled === true && prod.admissionControl === true && prod.drsEnabled === true, 'prod: HA, admission control and DRS on');
  ok(inv.clusters.find((c) => c.name === 'dev')?.haEnabled === false, 'dev: HA off');
  const ds = inv.datastores.find((d) => d.name === 'ds-prod-01');
  ok(ds && Math.abs(ds.freePct - 12.5) < 0.01 && ds.cluster === 'prod' && ds.hosts.length === 2, 'ds-prod-01: 12.5% free, cluster prod, 2 hosts');
  const snap = inv.snapshots[0];
  ok(snap && snap.date && snap.date.toISOString().startsWith('2026-07-01'), `snapshot dated 2026-07-01 (got ${snap?.date?.toISOString()})`);
  ok(inv.exportedAt && inv.exportedAt.toISOString().startsWith('2026-10-01'), `export date 2026-10-01 from vMetaData (got ${inv.exportedAt?.toISOString()})`);
  ok(inv.partitions.find((p) => p.vm === 'app-01')?.freePct === 5, 'app-01 C:\\ 5% free');
  ok(inv.tabs.length === 10, `10 tabs recognised (got ${inv.tabs.join(',')})`);
}

// 1. .xlsx and 2. .xls, through the browser's workbook reader
for (const type of ['xlsx', 'xls']) {
  const buf = XLSX.write(book(), { type: 'buffer', bookType: type === 'xls' ? 'biff8' : 'xlsx' });
  checkInventory(`.${type} (${(buf.length / 1024).toFixed(0)} KiB)`, parseInventory(workbookTables(XLSX, new Uint8Array(buf), `RVTools_export_all.${type}`)));
}

// 3. per-tab CSV, named as RVTools names them; 4. the same with ";" and European numbers, renamed
const sheetCsv = (rows, FS) => XLSX.utils.sheet_to_csv(XLSX.utils.aoa_to_sheet(rows.map((r) => r.map((c) => (c instanceof Date ? c.toISOString().replace('T', ' ').slice(0, 19) : c))), { cellDates: true }), { FS });
const csvTables = Object.entries(FIXTURE).map(([name, rows]) => ({ name: `RVTools_tab${name}.csv`, rows: csvRows(sheetCsv(rows, ',')) }));
checkInventory('.csv per tab (RVTools file names)', parseInventory(csvTables));
const euro = Object.entries(FIXTURE).map(([, rows], i) => ({
  name: `export-part-${i}.csv`, // names that say nothing: tabs found by their headers
  rows: csvRows(sheetCsv(rows, ';').replace(/(\d)\.(\d)/g, '$1,$2')),
}));
checkInventory('.csv with ";" separators, decimal commas and uninformative file names', parseInventory(euro));

// 5. the same VM name in two clusters: each row joins to its own VM (by host here; by UUID when present)
console.log('\nduplicate VM names across clusters');
const dup = parseInventory([
  { name: 'vInfo', rows: [['VM', 'Powerstate', 'CPUs', 'Memory', 'Cluster', 'Host'], ['web', 'poweredOn', 2, 4096, 'a', 'esx-a'], ['web', 'poweredOn', 4, 8192, 'b', 'esx-b']] },
  { name: 'vMemory', rows: [['VM', 'Size MiB', 'Ballooned', 'Swapped', 'Cluster', 'Host'], ['web', 8192, 900, 0, 'b', 'esx-b'], ['web', 4096, 0, 0, 'a', 'esx-a']] },
  { name: 'vSnapshot', rows: [['VM', 'Name', 'Date / time', 'Size MiB (total)', 'Cluster'], ['web', 'old', '2026/01/01 10:00', 100, 'b']] },
]);
ok(dup.vms.find((v) => v.cluster === 'a')?.balloonedMiB === 0 && dup.vms.find((v) => v.cluster === 'b')?.balloonedMiB === 900, 'each "web" gets its own vMemory row');
if (analyseMod) {
  const r = analyseMod.analyse(dup, {}, wording);
  const snapsIn = (c) => r.clusters.find((x) => x.name === c).checks.find((k) => k.id === 'snapshots');
  ok(snapsIn('a').title === 'No snapshots' && /older than a day/.test(snapsIn('b').title), "b's snapshot is not counted against a");
}

// 6. things that are not RVTools
console.log('\nnot RVTools');
const junk = parseInventory([{ name: 'budget.csv', rows: [['Item', 'Cost'], ['Servers', 1000]] }]);
ok(junk.vms.length === 0 && junk.notes.some((n) => /does not|looks like/i.test(noteText(wording, n))), 'an unrelated CSV is reported, not misread');
let damaged = '';
try { workbookTables(XLSX, new TextEncoder().encode('PK\x03\x04garbage'), 'broken.xlsx'); } catch (e) { damaged = e instanceof ReadError ? readErrorText(wording, e) : e.message; }
ok(/^broken\.xlsx could not be opened/.test(damaged) && /Excel workbook/.test(damaged), 'a damaged workbook gets a plain-English error');

// ---- the analysis, the sample and the report, once they exist ------------------------------------------
if (analyseMod) {
  console.log('\nanalyse');
  const inv = parseInventory(workbookTables(XLSX, new Uint8Array(XLSX.write(book(), { type: 'buffer', bookType: 'xlsx' })), 'x.xlsx'));
  const rep = analyseMod.analyse(inv, {}, wording);
  globalThis.__report = rep;
  ok(rep.clusters.length === 2, `2 clusters scored (got ${rep.clusters.length})`);
  for (const c of rep.clusters) ok(c.score >= 0 && c.score <= 100, `${c.name} score ${c.score} in 0..100`);
  ok(rep.findings.length > 0 && rep.findings.every((f, i, a) => i === 0 || a[i - 1].score <= f.score), 'findings ranked worst first');
  ok(rep.findings.every((f) => /^\/read\/[a-z0-9-]+\/[a-z0-9-]+(\/[a-z0-9-]+)?(#[a-z0-9-]+)?$/.test(f.cite.href)), 'every finding cites a /read/ chapter anchor');
  const dev = rep.clusters.find((c) => c.name === 'dev');
  ok(dev && rep.findings.some((f) => f.cluster === 'dev' && f.id === 'ha-drs' && f.score < 25), 'dev: HA off is a red finding');
  ok(rep.findings.some((f) => f.cluster === 'prod' && /balloon|swap/i.test(f.title)), 'prod: ballooning/swapping on app-02 is a finding');
  ok(rep.findings.some((f) => /snapshot/i.test(f.title) && /91 days/.test(f.title + ' ' + f.detail)), 'a snapshot 91 days old at export is aged from the export date, not today');
}
if (sampleMod && analyseMod) {
  console.log('\nsample estate');
  const inv = parseInventory(sampleMod.sampleTables(wording));
  const hosts = inv.hosts.length, vms = inv.vms.length;
  ok(inv.clusters.length === 4 && hosts === 21 && vms === 746, `4 clusters, 21 hosts, 746 VMs (got ${inv.clusters.length}, ${hosts}, ${vms})`);
  const rep = analyseMod.analyse(inv, {}, wording);
  ok(rep.findings.length >= 6, `the sample shows a spread of findings (got ${rep.findings.length})`);
  ok(new Set(rep.clusters.map((c) => c.band)).size >= 3, `the sample spans at least three bands (got ${rep.clusters.map((c) => c.name + ':' + c.band).join(', ')})`);
}
if (reportMod && analyseMod) {
  console.log('\nreport');
  const rep = globalThis.__report;
  const csv = reportMod.findingsCsv(rep, wording);
  ok(csv.split('\n')[0].toLowerCase().includes('cluster'), 'findings CSV has a header row');
  ok(!/\n[=+\-@]/.test(csv.replace(/\n-?\d/g, '\n0')), 'no CSV cell can start a spreadsheet formula');
  const sheets = reportMod.reportSheets(rep, wording);
  ok(['Summary', 'Clusters', 'Findings'].every((s) => sheets.some((x) => x.name === s)), 'the workbook has Summary, Clusters and Findings sheets');
  const wb = XLSX.utils.book_new();
  for (const s of sheets) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(s.rows), s.name);
  const back = XLSX.read(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }), { type: 'buffer' });
  ok(back.SheetNames.length === sheets.length, 'the report workbook writes and reads back');

  // A hostile VM name must come out as text in both downloads.
  const evil = '=HYPERLINK("http://example.invalid","x")';
  const hostile = analyseMod.analyse(parseInventory([
    { name: 'vInfo', rows: [['VM', 'Powerstate', 'CPUs', 'Memory', 'Cluster', 'Host'], [evil, 'poweredOn', 2, 4096, 'c', 'h']] },
    { name: 'vMemory', rows: [['VM', 'Size MiB', 'Ballooned', 'Swapped', 'Cluster', 'Host'], [evil, 4096, 512, 0, 'c', 'h']] },
  ]), {}, wording);
  const hcsv = reportMod.findingsCsv(hostile, wording);
  ok(hcsv.includes(`"'=HYPERLINK`) || hcsv.includes(`'=HYPERLINK`), 'a VM named "=HYPERLINK(...)" is written as text in the CSV');
  const vmSheet = reportMod.reportSheets(hostile, wording).find((s) => s.name === 'VMs');
  ok(vmSheet.rows[1][0] === `'${evil}`, 'and as text in the workbook');
}

// ---- several vCenters, the four counters, classes of service, the anonymised copy ---------------------
const xlsxOf = (tables) => {
  const wb = XLSX.utils.book_new();
  for (const t of tables) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(t.rows, { cellDates: true }), t.name);
  return new Uint8Array(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));
};

console.log('\ntwo vCenters, the same cluster name');
// Two RVTools workbooks, one per vCenter, each with a "Cluster01" and the same VM and host names.
// Neither tab carries the VI SDK Server column: the vCenter comes from each workbook's vMetaData.
const vcBook = (server, hosts, vms, ha) => xlsxOf([
  { name: 'vInfo', rows: [['VM', 'Powerstate', 'CPUs', 'Memory', 'Datacenter', 'Cluster', 'Host'], ...Array.from({ length: vms }, (_, i) => [`vm-${i}`, 'poweredOn', 4, 8192, 'DC1', 'Cluster01', `esx-${i % hosts}`])] },
  { name: 'vHost', rows: [['Host', 'Datacenter', 'Cluster', '# Cores', 'Cores per CPU', '# Memory', 'Memory usage %'], ...Array.from({ length: hosts }, (_, i) => [`esx-${i}`, 'DC1', 'Cluster01', 32, 16, 524288, 50])] },
  { name: 'vCluster', rows: [['Name', 'NumHosts', 'HA enabled', 'AdmissionControlEnabled', 'DRS enabled'], ['Cluster01', hosts, ha, ha, 'True']] },
  { name: 'vMetaData', rows: [['RVTools version', 'xlsx creation datetime', 'Server'], ['4.6.1', exported, server]] },
]);
const twoVc = parseInventory([
  ...workbookTables(XLSX, vcBook('vc-a.lab', 4, 40, 'True'), 'a.xlsx'),
  ...workbookTables(XLSX, vcBook('vc-b.lab', 2, 10, 'False'), 'b.xlsx'),
]);
ok(twoVc.servers.length === 2, `both vCenters read (got ${twoVc.servers.join(', ')})`);
const vcRep = analyseMod.analyse(twoVc, {}, wording);
const names = vcRep.clusters.map((c) => c.name).sort();
ok(vcRep.clusters.length === 2, `two clusters, not one merged (got ${vcRep.clusters.length})`);
ok(names[0] === 'Cluster01 (vc-a.lab)' && names[1] === 'Cluster01 (vc-b.lab)', `labelled by vCenter when the names collide (got ${names.join(' | ')})`);
const vcA = vcRep.clusters.find((c) => c.server === 'vc-a.lab'), vcB = vcRep.clusters.find((c) => c.server === 'vc-b.lab');
ok(vcA?.hosts === 4 && vcA?.vms === 40 && vcB?.hosts === 2 && vcB?.vms === 10, `each keeps its own hosts and VMs (got ${vcA?.hosts}/${vcA?.vms} and ${vcB?.hosts}/${vcB?.vms})`);
ok(vcB?.checks.find((k) => k.id === 'ha-drs')?.score < 25 && vcA?.checks.find((k) => k.id === 'ha-drs')?.score >= 75, "vc-b's HA-off does not leak into vc-a");
ok(analyseMod.analyse(parseInventory(workbookTables(XLSX, vcBook('vc-a.lab', 4, 40, 'True'), 'a.xlsx')), {}, wording).clusters[0].name === 'Cluster01', 'a single vCenter keeps the plain name');

console.log('\nthe four counters');
const countersCsv = [
  'Cluster,Host,VM Name,CPU|Ready (%),Memory Latency (%),Virtual Disk Latency (ms),Dropped Packets',
  'prod,esx-01,app-01,6.2,0.1,4,0',
  'prod,esx-02,app-02,1.0,0.2,31,0',
  'dev,esx-03,dev-01,0.5,0,3,0',
  'edge,esx-09,edge-9,0.2,0,2,5',
].join('\n');
ok(looksLikeCounters(countersCsv.split('\n')[0].split(',')), 'a VCF Operations header row is recognised as the counters');
ok(!looksLikeCounters(FIXTURE.vInfo[0]), 'an RVTools vInfo header is not');
const { rows: readings } = parseCounters(countersCsv, wording);
ok(readings.length === 4 && readings[0].cpu_ready === 6.2 && readings[1].disk_latency === 31, `four VMs parsed with loose headers (got ${readings.length})`);
const base = parseInventory(workbookTables(XLSX, new Uint8Array(XLSX.write(book(), { type: 'buffer', bookType: 'xlsx' })), 'x.xlsx'));
const both = analyseMod.analyse(base, { readings }, wording);
ok(both.contention?.vms === 4 && both.contention?.matched === 3, `3 of 4 readings matched to an RVTools VM (got ${both.contention?.matched})`);
ok(both.contention?.onlyInCounters.join() === 'edge', `"edge" is only in the counters (got ${both.contention?.onlyInCounters.join()})`);
const prodC = both.clusters.find((c) => c.name === 'prod');
ok(prodC?.lenses.contention && prodC.checks.find((k) => k.id === 'contention-cpu_ready')?.score < 50, 'prod: 6.2% CPU ready scores below yellow on the Operations Score curve');
ok(prodC?.signals.find((g) => g.metric === 'disk_latency')?.vm === 'app-02', "prod's worst disk latency is app-02");
ok(both.findings.some((f) => f.cluster === 'prod' && f.id === 'contention-cpu_ready' && /VCF Operations/.test(f.ask)), 'a contention finding, asked about as VCF Operations data');
ok(analyseMod.lensesIn(both, wording).map((l) => l.id).join() === 'contention,memory,cpu,storage,config', 'the Contention area shows when the counters are loaded');
ok(!analyseMod.lensesIn(analyseMod.analyse(base, {}, wording), wording).some((l) => l.id === 'contention'), 'and not when they are not');
const alone = analyseMod.analyse(parseInventory([]), { readings }, wording);
ok(alone.clusters.length === 3 && alone.totals.vms === 4 && alone.skipped.length === 0, `the counters alone score three clusters, nothing listed as skipped (got ${alone.clusters.length}, ${alone.skipped.length})`);
{
  const noted = analyseMod.withNotes(analyseMod.analyse(parseInventory([{ name: 'RVTools_tabvInfo.csv', rows: [['VM', 'Powerstate', 'CPUs', 'Memory', 'Cluster'], ['vm1', 'poweredOn', 2, 4096, 'c1']] }]), {}, wording), wording);
  ok(noted.notes.length > 0, 'a missing column is noted in words');
  ok(analyseMod.withClass(noted, 'c1', 'gold', wording).notes.length === noted.notes.length, 'choosing a class of service keeps the notes');
  ok(analyseMod.withReadings(noted, [], wording).notes.length === noted.notes.length, 'adding counters keeps the notes');
}
ok(analyseMod.withReadings(analyseMod.analyse(base, {}, wording), readings, wording).contention?.matched === 3, 'counters added to a report already showing');

console.log('\nclasses of service');
ok(analyseMod.classFromName('prod-gold-01') === 'gold' && analyseMod.classFromName('Silver') === 'silver' && analyseMod.classFromName('golden-gate') === null && analyseMod.classFromName('BRZ-SGP-DEV-1') === 'bronze', 'a class is read from a cluster name (the guide\'s GLD/SLV/BRZ too), whole words only');
const sampleRep = analyseMod.analyse(parseInventory(sampleMod.sampleTables(wording)), {}, wording);
const devKey = sampleRep.clusters.find((c) => c.name === 'dev-01').key;
const cpuOf = (r) => r.clusters.find((c) => c.key === devKey).checks.find((k) => k.id === 'cpu-overcommit');
const asGold = cpuOf(analyseMod.withClass(sampleRep, devKey, 'gold', wording)), asBronze = cpuOf(analyseMod.withClass(sampleRep, devKey, 'bronze', wording));
ok(asGold.score < 25 && asGold.basis === 'threshold' && /Gold/.test(asGold.rule), `dev-01 (${asGold.value}) is red as Gold (got ${asGold.score})`);
ok(asBronze.score >= 50 && asBronze.score > asGold.score, `and better graded as Bronze (got ${asBronze.score})`);
ok(analyseMod.withClass(sampleRep, devKey, 'gold', wording).clusters.find((c) => c.key === devKey).svc === 'gold', 'the chosen class is kept on the cluster');

console.log('\nthe sample with its counters');
const sReadings = sampleMod.sampleReadings(wording);
const sBoth = analyseMod.analyse(parseInventory(sampleMod.sampleTables(wording)), { readings: sReadings }, wording);
ok(sBoth.contention?.matched === sReadings.length, `every sample reading matches a sample VM (${sBoth.contention?.matched} of ${sReadings.length})`);
const sig = (c, m) => sBoth.clusters.find((x) => x.name === c).signals.find((g) => g.metric === m);
ok(sig('dev-01', 'cpu_ready')?.value === 7.8 && sig('prod-02', 'disk_latency')?.value === 38 && sig('edge-01', 'cpu_ready')?.score >= 75, 'the story holds: dev-01 7.8% ready, prod-02 38 ms disk, edge-01 clean');

console.log('\nthe anonymised copy');
const sInv = parseInventory(sampleMod.sampleTables(wording));
const anon = anonymisedTables(sInv, wording);
const text = JSON.stringify(anon);
ok(!/prod-0|dev-0|edge-0|DC-LON|vcenter\.sample|esx-|ds-prod/.test(text), 'no original VM, host, cluster, datacenter, vCenter or datastore name survives');
const back = analyseMod.analyse(parseInventory(workbookTables(XLSX, xlsxOf(anon), 'anon.xlsx')), {}, wording);
const orig = analyseMod.analyse(sInv, {}, wording);
const scores = (r) => r.clusters.map((c) => c.score).sort((a, b) => a - b).join();
ok(back.estateScore === orig.estateScore && scores(back) === scores(orig), `dropped back in, it scores the same (estate ${back.estateScore} vs ${orig.estateScore}; clusters ${scores(back)} vs ${scores(orig)})`);
ok(back.findings.length === orig.findings.length && back.totals.vms === orig.totals.vms, `same findings and VM count (${back.findings.length}/${orig.findings.length}, ${back.totals.vms}/${orig.totals.vms})`);
const gold = analyseMod.analyse(parseInventory(anonymisedTables(parseInventory([
  { name: 'vInfo', rows: [['VM', 'Powerstate', 'CPUs', 'Memory', 'Cluster', 'Host'], ['a', 'poweredOn', 2, 4096, 'Gold-Prod', 'h1']] },
  { name: 'vHost', rows: [['Host', 'Cluster', '# Cores', '# Memory'], ['h1', 'Gold-Prod', 8, 65536]] },
]), wording)), {}, wording).clusters[0];
ok(gold.svc === 'gold' && gold.svcFromName, `a class in a cluster name survives anonymising (got ${gold.name})`);
const withCounters = reportMod.reportSheets(both, wording);
ok(withCounters.some((x) => x.name === 'Contention by cluster') && withCounters.some((x) => x.name === 'Contention by VM') && reportMod.reportHtml(both, wording, 'x').html.includes('<th>Contention</th>'), 'the downloads carry the contention when it was loaded');

console.log('\nlive counters (the MCP health_check tool and its link)');
const scoresOf = (r) => r.clusters.map((c) => `${c.name}:${c.score}`).sort().join();
const viaRows = analyseMod.analyse(parseInventory([]), { readings: sReadings }, wording);
const viaSummary = analyseMod.analyse(parseInventory([]), { contention: summariseByCluster(sReadings), live: { at: '2026-10-06T10:00:00Z', source: 'VCF Operations' } }, wording);
ok(scoresOf(viaRows) === scoresOf(viaSummary) && viaRows.estateScore === viaSummary.estateScore, `per-cluster summaries score exactly as the per-VM rows (${scoresOf(viaSummary)})`);
ok(viaSummary.findings.length === viaRows.findings.length && viaSummary.contention?.live?.source === 'VCF Operations', 'the same findings, marked as live');
const partial = analyseMod.analyse(parseInventory([]), { readings: [{ vm: 'a', cluster: 'c', host: '', cpu_ready: 6, mem_latency: NaN, disk_latency: NaN, dropped_packets: NaN }] }, wording);
const pc = partial.clusters[0];
ok(pc.checks.find((k) => k.id === 'contention-cpu_ready')?.score < 50 && pc.checks.find((k) => k.id === 'contention-dropped_packets')?.score == null, 'a counter the agent could not read is not scored, rather than read as a perfect 0');
// The link: what the route writes (deflate-raw, base64url) and what the page reads back.
const payload = { v: 1, at: '2026-10-06T10:00:00.000Z', source: 'VCF Operations', clusters: summariseByCluster(sReadings) };
const frag = LIVE_PREFIX + zlib.deflateRawSync(Buffer.from(JSON.stringify(payload))).toString('base64url');
const back2 = parseLive(JSON.parse(zlib.inflateRawSync(Buffer.from(frag.slice(LIVE_PREFIX.length), 'base64url')).toString()), wording);
ok(scoresOf(analyseMod.analyse(parseInventory([]), { contention: back2.clusters, live: back2 }, wording)) === scoresOf(viaSummary), `the link round-trips (${frag.length} characters for ${sReadings.length} VMs)`);
let crafted = '';
try { parseLive({ v: 1, clusters: [{ cluster: 'x', metrics: { cpu_ready: { value: 'lots' } } }] }, wording); } catch (e) { crafted = e.message; }
ok(/not a health-check result/.test(crafted), 'a crafted link with no usable counters is refused');
const evil2 = parseLive({ v: 1, at: 'nonsense', source: 'x'.repeat(500), clusters: [{ cluster: 'c', vms: 3, metrics: { cpu_ready: { value: 9, vm: 'v', of: 3, over: 2, examples: [['v', 9], ['bad', 'x']] } } }] }, wording);
ok(evil2.at === '' && evil2.source.length === 80 && evil2.clusters[0].metrics.cpu_ready.examples.length === 1, 'link fields are bounded and type-checked');
const merged = analyseMod.analyse(sInv, { contention: summariseByCluster(sReadings), live: { at: payload.at, source: 'VCF Operations' } }, wording);
ok(merged.clusters.length === 4 && merged.clusters.every((c) => c.signals.length === 4) && merged.contention?.onlyInCounters.length === 0, 'a live result joins an RVTools export by cluster name');
ok(analyseMod.withReadings(merged, [], wording).contention?.live != null, 'and survives adding more files');

console.log('\nreview fixes (2026-10-09)');
const euroCtr = parseCounters(['Cluster;Host;VM;CPU Ready (%);Memory Latency (%);Disk Latency (ms);Dropped Packets', 'prod;esx-01;app-01;2,1;0,4;9,5;0', 'prod;esx-02;app-02;;N/A;12 ms;1.234.567', 'prod;esx-03;app-03;0.125;1,5%;7;2'].join('\n'), wording).rows;
ok(euroCtr[0].cpu_ready === 2.1 && euroCtr[0].mem_latency === 0.4 && euroCtr[0].disk_latency === 9.5, `decimal commas are read as decimals (got ${euroCtr[0].cpu_ready}, ${euroCtr[0].mem_latency}, ${euroCtr[0].disk_latency})`);
ok(Number.isNaN(euroCtr[1].cpu_ready) && Number.isNaN(euroCtr[1].mem_latency) && euroCtr[1].disk_latency === 12 && euroCtr[1].dropped_packets === 1234567, 'a blank or N/A counter is NaN, not a perfect 0; units and thousands are read');
ok(euroCtr[2].cpu_ready === 0.125 && euroCtr[2].mem_latency === 1.5, `0.125 stays 0.125 (got ${euroCtr[2].cpu_ready})`);
const bare = analyseMod.analyse(parseInventory([{ name: 'vInfo', rows: [['VM', 'Powerstate', 'CPUs', 'Memory', 'Cluster', 'Host'], ['a', 'poweredOn', 2, 4096, 'c1', 'h1']] }]), {}, wording);
ok(bare.clusters.length === 1 && bare.clusters[0].scored === 0, `a cluster no check could score says so (scored ${bare.clusters[0]?.scored})`);
const twinDc = analyseMod.analyse(parseInventory([
  { name: 'vInfo', rows: [['VM', 'Powerstate', 'CPUs', 'Memory', 'Datacenter', 'Cluster', 'Host'], ['l1', 'poweredOn', 2, 4096, 'DC-LON', 'Cluster01', 'hl'], ['n1', 'poweredOn', 2, 4096, 'DC-NYC', 'Cluster01', 'hn']] },
  { name: 'vHost', rows: [['Host', 'Datacenter', 'Cluster', '# Cores', '# Memory'], ['hl', 'DC-LON', 'Cluster01', 16, 131072], ['hn', 'DC-NYC', 'Cluster01', 16, 131072]] },
  { name: 'vCluster', rows: [['Name', 'HA enabled', 'AdmissionControlEnabled', 'DRS enabled'], ['Cluster01', 'False', 'False', 'False']] },
]), {}, wording);
ok(twinDc.clusters.length === 2 && twinDc.clusters.every((c) => c.checks.find((k) => k.id === 'ha-drs').score == null), 'a vCluster row that fits two same-named clusters (no Datacenter column) is placed in neither');
const loose = analyseMod.analyse(parseInventory([
  { name: 'vInfo', rows: [['VM', 'Powerstate', 'CPUs', 'Memory', 'Cluster', 'Host'], ['a', 'poweredOn', 2, 4096, 'prod', 'h1'], ['w', 'poweredOn', 2, 4096, '', 'witness']] },
  { name: 'vHost', rows: [['Host', 'Cluster', '# Cores', '# Memory', 'Memory usage %'], ['h1', 'prod', 16, 131072, 40], ['h2', 'prod', 16, 131072, 40], ['witness', '', 4, 16384, 30]] },
]), {}, wording);
const sa = loose.clusters.find((c) => c.name === 'Standalone hosts');
ok(sa && sa.checks.find((k) => k.id === 'n1-memory').score == null && !loose.review.some((x) => x.cluster === 'Standalone hosts' && x.kind === 'ha-overhead'), 'standalone hosts get no failover check and no HA-overhead line');
const elsewhere = analyseMod.analyse(parseInventory(sampleMod.sampleTables(wording)), { readings: [{ vm: sampleMod.sampleReadings(wording)[0].vm, cluster: 'dr-site', host: '', cpu_ready: 1, mem_latency: 0, disk_latency: 1, dropped_packets: 0 }] }, wording);
ok(elsewhere.contention?.matched === 0 && elsewhere.contention?.onlyInCounters.length === 1, 'a reading for a cluster the export lacks is not matched to a same-named VM elsewhere');
const ukDates = parseInventory([
  { name: 'vSnapshot', rows: [['VM', 'Name', 'Date / time', 'Cluster'], ['a', 's1', '01/07/2026 10:00', 'c'], ['a', 's2', '13/07/2026 10:00', 'c']] },
  { name: 'vMetaData', rows: [['RVTools version', 'xlsx creation datetime', 'Server'], ['4.6.1', '01/10/2026 09:00', 'vc']] },
]);
ok(ukDates.snapshots[0].date?.getUTCMonth() === 6 && ukDates.exportedAt?.getUTCMonth() === 9, `day-first dates are read day-first throughout (got month ${ukDates.snapshots[0].date?.getUTCMonth()}, export month ${ukDates.exportedAt?.getUTCMonth()})`);
const swapInv = parseInventory([
  { name: 'vInfo', rows: [['VM', 'Powerstate', 'CPUs', 'Memory', 'Cluster', 'Host'], ['a', 'poweredOn', 2, 4096, 'c', 'h']] },
  { name: 'vPartition', rows: [['VM', 'Disk', 'Capacity MiB', 'Free MiB', 'Free %', 'Cluster'], ['a', '/', 10000, 6000, 60, 'c'], ['a', '/swap', 4000, 40, 1, 'c']] },
]);
const disk = (r) => r.clusters[0].checks.find((k) => k.id === 'guest-disk').score;
ok(disk(analyseMod.analyse(parseInventory(anonymisedTables(swapInv, wording)), {}, wording)) === disk(analyseMod.analyse(swapInv, {}, wording)), 'a swap partition stays out of the guest-disk check after anonymising');
const ctrOnly = analyseMod.analyse(parseInventory(sampleMod.sampleTables(wording)), { readings: [{ vm: 'x', cluster: 'dr-site', host: '', cpu_ready: 1, mem_latency: 0, disk_latency: 1, dropped_packets: 0 }] }, wording);
ok(ctrOnly.clusters.find((c) => c.name === 'dr-site').checks.find((k) => k.id === 'snapshots').score == null, 'a cluster known only from the counters gets no snapshot verdict');

console.log('\nnames stay in the browser (what Ask sends)');
const nb = nameBook();
const named = analyseMod.analyse(parseInventory(sampleMod.sampleTables(wording)), { readings: sampleMod.sampleReadings(wording) }, wording);
nb.add(estateNames(named));
const realNames = [...new Set([...named.inventory.vms.map((v) => v.name), ...named.inventory.hosts.map((h) => h.name), ...named.inventory.datastores.map((d) => d.name), ...named.clusters.map((c) => c.name)])];
const asks = named.findings.map((f) => f.ask);
const leaked = asks.flatMap((q) => realNames.filter((n) => new RegExp(`(^|[^A-Za-z0-9_.-])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z0-9_-])`).test(nb.hide(q))));
ok(leaked.length === 0, `no cluster, VM, host or datastore name is left in the ${asks.length} questions sent (${leaked.slice(0, 3).join(', ') || 'none'})`);
ok(asks.every((q) => nb.show(nb.hide(q)) === q), 'and each reads back exactly as the reader asked it');
const firstVm = named.inventory.vms[0].name;
const reply = `Start with ${nb.hide(named.clusters[0].name)}: ${nb.hide(firstVm).toUpperCase()} is the worst. See /read/part-3/cpu.`;
ok(nb.show(reply) === `Start with ${named.clusters[0].name}: ${firstVm} is the worst. See /read/part-3/cpu.`, `an answer's stand-ins come back as the names (${reply.slice(0, 40)}...)`);
const nb2 = nameBook();
nb2.add([['datacenter', 'Datacenter'], ['cluster', 'dev-01'], ['cluster', 'prod-02'], ['cluster', '7']]);
ok(nb2.hide('Datacenter dev-01,prod-02 has 7 hosts') === 'Datacenter cluster-x01,cluster-x02 has 7 hosts', `generic and numeric names stay; back-to-back names both go (${nb2.hide('Datacenter dev-01,prod-02 has 7 hosts')})`);
ok(nb2.hide('prod-02-old and dev-011') === 'prod-02-old and dev-011', 'a name inside a longer name is left alone');

console.log('\nthe fleet view from VCF Operations (fleet_view)');
const fleetIn = parseFleet({
  vcenters: [{ name: 'vc-a', version: '8.0.3' }, { name: 'vc-b' }],
  clusters: [{ name: 'prod', vcenter: 'vc-a', datacenter: 'DC1', ha_enabled: false, drs_enabled: true }, { name: 'edge', vcenter: 'vc-b', ha_enabled: true, admission_control: true }],
  hosts: [
    { name: 'h1', vcenter: 'vc-a', cluster: 'prod', cores: 32, sockets: 2, memory_gb: 256, memory_usage_pct: 97, esxi_version: '8.0.3' },
    { name: 'h2', vcenter: 'vc-a', cluster: 'prod', cores: 32, sockets: 2, memory_gb: 256, memory_usage_pct: 60 },
    { name: 'e1', vcenter: 'vc-b', cluster: 'edge', cores: 16, memory_gb: 128 },
  ],
  vms: [
    { name: 'app', vcenter: 'vc-a', cluster: 'prod', host: 'h1', powered_on: true, vcpus: 8, memory_gb: 64, cpu_ready: 7.5, disk_latency: 4 },
    { name: 'old', vcenter: 'vc-a', cluster: 'prod', host: 'h2', powered_on: false, vcpus: 2, memory_gb: 8, provisioned_gb: 100 },
    { name: 'gw', vcenter: 'vc-b', cluster: 'edge', host: 'e1', powered_on: true, vcpus: 2, memory_gb: 4 },
    { name: '', cluster: 'x' }, { name: 'bad', vcpus: -4, memory_gb: 'lots' },
  ],
  datastores: [{ name: 'ds1', vcenter: 'vc-a', cluster: 'prod', capacity_gb: 1000, free_gb: 50 }],
}, wording);
ok(fleetIn.vms.length === 4 && fleetIn.vms.find((v) => v.name === 'bad').vcpus === undefined && fleetIn.vms.find((v) => v.name === 'bad').memory_gb === undefined, 'a fleet payload is bounded: unnamed VMs dropped, negative or non-numeric values left out, never guessed');
let noVms = '';
try { parseFleet({ hosts: [{ name: 'h' }] }, wording); } catch (e) { noVms = e.message; }
ok(/No VMs/.test(noVms), 'a payload with no VMs is refused');
const fx = fleetExports(fleetIn, wording);
ok(fx.length === 3 && fx.map((x) => x.vcenter).sort().join() === 'vCenter,vc-a,vc-b', `one export per vCenter, rows naming none under a fallback (got ${fx.map((x) => x.vcenter).join(', ')})`);
const fa = fx.find((x) => x.vcenter === 'vc-a');
ok(['vInfo', 'vHost', 'vCluster', 'vDatastore', 'vMetaData', 'vSource'].every((t) => fa.raw.sheets[t]) && fa.raw.sheets.vInfo.cols.includes('Powerstate') && fa.raw.sheets.vHost.cols.includes('# Cores'), 'each export carries RVTools-shaped tabs, with the headers both engines read');
const fInv = parseInventory(fa.tables);
ok(fInv.vms.length === 2 && fInv.hosts.length === 2 && fInv.datastores[0].freePct === 5 && fInv.vms.find((v) => v.name === 'old').poweredOn === false, `the health check reads them back (${fInv.vms.length} VMs, ${fInv.hosts.length} hosts, datastore ${fInv.datastores[0]?.freePct}% free)`);
const fRep = analyseMod.analyse(parseInventory(fx.flatMap((x) => x.tables)), { readings: fx.flatMap((x) => x.readings) }, wording);
const fProd = fRep.clusters.find((c) => c.name === 'prod');
ok(fRep.contention?.vms === 1 && fProd.checks.find((k) => k.id === 'contention-cpu_ready').score < 50 && fProd.checks.find((k) => k.id === 'ha-drs').score < 25 && fProd.checks.find((k) => k.id === 'datastore-space').score < 25, 'and scores them: contention from the counters, HA off and a full datastore from the inventory');
ok(fx.find((x) => x.vcenter === 'vc-b').readings.length === 0 && fa.readings[0].mem_latency !== fa.readings[0].mem_latency, 'a counter not sent is NaN (not scored), and a vCenter without counters has no readings');

console.log('\ncluster depth: the guide\'s average of worsts');
const { scoreFor } = await load('site-logic/calculators/opsScore.ts');
// 40 VMs: one outlier at 9% CPU ready, one at 3%, the rest at 1%. The top 5% is 2 VMs: depth 6%.
const aowRows = Array.from({ length: 40 }, (_, i) => ({ vm: `v${i}`, cluster: 'big', host: 'h', cpu_ready: i === 0 ? 9 : i === 1 ? 3 : 1, mem_latency: NaN, disk_latency: NaN, dropped_packets: NaN }));
const aow = summariseByCluster(aowRows)[0].metrics.cpu_ready;
ok(aow.value === 9 && aow.vm === 'v0' && aow.depth === 6, `depth averages the worst 5% of VMs, and the worst VM is still named (worst ${aow.value} on ${aow.vm}, depth ${aow.depth})`);
const small = summariseByCluster(aowRows.slice(0, 20))[0].metrics.cpu_ready;
ok(small.depth === 9, 'a cluster of 20 VMs or fewer takes its worst VM, as before');
const aowRep = analyseMod.analyse(parseInventory([]), { readings: aowRows }, wording);
const aowCheck = aowRep.clusters[0].checks.find((k) => k.id === 'contention-cpu_ready');
ok(aowCheck.score === scoreFor('cpu_ready', 6).score && aowCheck.score > scoreFor('cpu_ready', 9).score && /worst 9% on v0/.test(aowCheck.title) && /The worst 2 average 6%/.test(aowCheck.detail), 'the check scores the depth and says so, naming the worst VM');
const oldLink = parseLive({ v: 1, clusters: [{ cluster: 'c', vms: 3, metrics: { cpu_ready: { value: 9, vm: 'v', of: 3, over: 2, examples: [] } } }] }, wording);
ok(oldLink.clusters[0].metrics.cpu_ready.depth === 9, 'a live link from before depth existed scores on its worst VM');


// T-TOOL-013a (R-TOOL-013): the TCO calculator reads the estate with the health check's reader and its class-from-name rule
const { estateFromInventory } = await load('site-logic/calculators/tcoEstate.ts');
const estateInv = parseInventory([
  { name: 'vInfo', rows: [['VM', 'Powerstate', 'Template', 'CPUs', 'Memory', 'Provisioned MiB', 'Cluster', 'Host'],
    ['a', 'poweredOn', 'False', 4, 16384, 524288, 'silver-02', 'h1'], ['b', 'poweredOn', 'False', 2, 8192, 524288, 'gold-01', 'h1'],
    ['c', 'poweredOn', 'False', 6, 24576, 524288, 'prod', 'h2'], ['d', 'poweredOff', 'False', 8, 32768, 524288, 'prod', 'h2'], ['t', 'poweredOn', 'True', 8, 32768, 524288, 'prod', 'h2']] },
  { name: 'vHost', rows: [['Host', 'Cluster', '# CPU', 'Cores per CPU', '# Cores', '# Memory'], ['h1', 'prod', 2, 32, 64, 786432], ['h2', 'prod', 2, 32, 64, 786432], ['h3', 'prod', 1, 16, 16, 131072]] },
]);
const est = estateFromInventory(estateInv, analyseMod.classFromName, 'silver');
ok(est.vms === 3, `the powered-on VMs that are not templates are counted (got ${est?.vms})`);
ok(est.counts.join() === '1,2,0', `a cluster "silver-02" is Silver, "gold-01" is Gold, the rest take the chosen class (got ${est.counts})`);
ok(est.vcpu === 4 && est.memoryGB === 16 && est.diskTB === 0.5, `the averages: 4 vCPU, 16 GB, 0.5 TB (got ${est.vcpu}, ${est.memoryGB}, ${est.diskTB})`);
ok(est.host && est.host.cores === 64 && est.host.sockets === 2 && est.host.memoryGB === 768, 'the most common host: 64 cores in 2 sockets, 768 GB');
ok(estateFromInventory(estateInv, analyseMod.classFromName, 'bronze').counts.join() === '1,1,1', 'the chosen class for VMs with no class in the cluster name changes the split');

console.log(failed ? `\n${failed} check(s) FAILED` : '\nall checks passed');
process.exit(failed ? 1 : 0);
