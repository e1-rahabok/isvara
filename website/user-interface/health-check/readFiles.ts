// What the health check does with dropped files. Everything happens in the browser; nothing is
// uploaded. Two kinds of file, in any mix: an RVTools export (.xlsx, .xls, or one or more of its
// per-tab .csv files), read in a Web Worker so a large workbook does not freeze the page; and a CSV of
// the four contention counters per VM (a VCF Operations view export), which RVTools cannot carry.
// Both go into one report: the counters add a Contention area to the clusters RVTools describes. The
// counters on their own score clusters too, and dropped onto a report already showing, they are added
// to it.
import { withReadings, type Options, type Report } from '@/site-logic/health-check/analyse';
import { looksLikeCounters, parseCounters, type VmReading } from '@/site-logic/health-check/counters';
import { csvRows } from '@/site-logic/health-check/csv';
import { tabFromHeaders, tabFromName } from '@/site-logic/health-check/schema';
import { decodeText, isBook, isCsv } from './files';

const MAX_BYTES = 200 * 1024 * 1024;

export async function readFiles(files: File[], onStage: (s: string) => void, base?: Report | null): Promise<Report> {
  if (!files.length) throw new Error('No file chosen.');
  const unknown = files.filter((f) => !isBook(f.name) && !isCsv(f.name));
  if (unknown.length) throw new Error(`${unknown.map((f) => f.name).join(', ')}: expected an RVTools export (.xlsx, .xls or .csv) or a CSV of the four counters.`);
  const total = files.reduce((a, f) => a + f.size, 0);
  if (total > MAX_BYTES) throw new Error(`That is ${Math.round(total / 1048576)} MB; the health check reads up to 200 MB in the browser. Export the vInfo, vCPU, vMemory, vHost, vCluster, vDatastore, vSnapshot, vTools and vPartition tabs only.`);

  // Sort the CSVs: an RVTools tab (by its name or its columns), the four counters, or neither.
  const rvtools: File[] = [];
  const readings: VmReading[] = [];
  for (const f of files) {
    if (isBook(f.name)) { rvtools.push(f); continue; }
    const text = decodeText(await f.arrayBuffer());
    const head = csvRows(text.slice(0, 8192))[0] ?? [];
    if (tabFromName(f.name) || tabFromHeaders(head)) { rvtools.push(f); continue; }
    if (!looksLikeCounters(head)) throw new Error(`${f.name} is neither an RVTools tab (vInfo, vHost, vCluster, ...) nor a per-VM export of the four counters (CPU ready, memory latency, disk latency, dropped packets).`);
    onStage(`Reading ${f.name}`);
    try {
      readings.push(...parseCounters(text).rows);
    } catch (e) {
      throw new Error(`${f.name}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  if (!rvtools.length) {
    // Counters only: added to the report on screen, or scored on their own.
    if (base) return withReadings(base, [...base.readings, ...readings]);
    const [{ parseInventory }, { analyse }] = await Promise.all([import('@/site-logic/health-check/parse'), import('@/site-logic/health-check/analyse')]);
    return analyse(parseInventory([]), { readings });
  }

  // One RVTools export per report: several are combined by dropping them together, not added later.
  if (base && (base.inventory.vms.length || base.inventory.hosts.length)) {
    throw new Error('This report already has an RVTools export. To combine exports, choose "Check another export" and drop them together.');
  }
  // An export added to a report of counters (from a CSV or a live link) keeps them.
  const options: Options = { ...base?.options, readings: [...(base?.readings ?? []), ...readings] };
  // Each path reads the files itself: the worker takes ownership of the buffers it is sent, so a
  // fallback after a failed worker needs fresh ones.
  const read = () => Promise.all(rvtools.map(async (f) => ({ name: f.name, data: await f.arrayBuffer() })));
  const report = await inWorker(await read(), options, onStage).catch(async (err: unknown) => {
    if (!(err instanceof WorkerUnavailable)) throw err;
    return onMainThread(await read(), options, onStage);
  });
  if (!report.inventory.vms.length && !report.inventory.hosts.length) {
    throw new Error(report.notes[0] ?? 'No VMs or hosts found. The health check needs at least the vInfo or vHost tab of an RVTools export.');
  }
  return report;
}

class WorkerUnavailable extends Error {}

function inWorker(files: { name: string; data: ArrayBuffer }[], options: Options, onStage: (s: string) => void): Promise<Report> {
  return new Promise((resolve, reject) => {
    let w: Worker;
    try {
      w = new Worker(new URL('./rvtools.worker.ts', import.meta.url), { type: 'module' });
    } catch {
      reject(new WorkerUnavailable());
      return;
    }
    w.onmessage = (e: MessageEvent<{ stage?: string; ok?: boolean; report?: Report; error?: string }>) => {
      const m = e.data;
      if (m.stage) { onStage(m.stage); return; }
      w.terminate();
      if (m.ok && m.report) resolve(m.report);
      else reject(new Error(m.error || 'That file could not be read.'));
    };
    w.onerror = (e) => { w.terminate(); e.preventDefault(); reject(new WorkerUnavailable(e.message)); };
    w.postMessage({ files, options }, files.map((f) => f.data));
  });
}

async function onMainThread(files: { name: string; data: ArrayBuffer }[], options: Options, onStage: (s: string) => void): Promise<Report> {
  const [XLSX, { workbookTables }, { parseInventory }, { analyse }] = await Promise.all([
    import('xlsx'), import('@/site-logic/health-check/workbook'), import('@/site-logic/health-check/parse'), import('@/site-logic/health-check/analyse'),
  ]);
  const tables = [];
  for (const f of files) {
    onStage(`Reading ${f.name}`);
    await new Promise((r) => setTimeout(r, 30)); // let the stage paint before the long read
    if (isBook(f.name)) tables.push(...workbookTables(XLSX, new Uint8Array(f.data), f.name));
    else tables.push({ name: f.name, rows: csvRows(decodeText(f.data)) });
  }
  return analyse(parseInventory(tables), options);
}
