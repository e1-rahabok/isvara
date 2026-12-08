// What the health check does with dropped files. Everything happens in the browser; nothing is
// uploaded. Two kinds of file, in any mix: an RVTools export (.xlsx, .xls, or one or more of its
// per-tab .csv files), read in a Web Worker so a large workbook does not freeze the page; and a CSV of
// the four contention counters per VM (a VCF Operations view export), which RVTools cannot carry.
// Both go into one report: the counters add a Contention area to the clusters RVTools describes. The
// counters on their own score clusters too, and dropped onto a report already showing, they are added
// to it.
import { withNotes, withReadings, type Options, type Report } from '@/site-logic/health-check/analyse';
import { looksLikeCounters, parseCounters, type VmReading } from '@/site-logic/health-check/counters';
import { csvRows } from '@/site-logic/health-check/csv';
import { ReadError, readErrorText } from '@/site-logic/health-check/workbook';
import { tabFromHeaders, tabFromName } from '@/site-logic/health-check/schema';
import { wordingOf } from '@/site-logic/wording/fill';
import type { WordingFiles } from '@/site-logic/wording/load';
import type { Wording } from '@/site-logic/wording/WordingProvider';
import { decodeText, isBook, isCsv } from './files';

const MAX_BYTES = 200 * 1024 * 1024;

/** `words` is the wording the page was given: the health check's entries are read here and copied to the worker. */
export async function readFiles(files: File[], onStage: (s: string) => void, words: WordingFiles, base?: Report | null): Promise<Report> {
  const wording = wordingOf(words);
  if (!files.length) throw new Error(wording('health-check', 'read-no-file'));
  const unknown = files.filter((f) => !isBook(f.name) && !isCsv(f.name));
  if (unknown.length) {
    const names = unknown.map((f) => f.name).join(', ');
    throw new Error(wording('health-check', 'read-unknown-type', { names }));
  }
  const total = files.reduce((a, f) => a + f.size, 0);
  if (total > MAX_BYTES) {
    const size = Math.round(total / 1048576), limit = MAX_BYTES / 1048576;
    throw new Error(wording('health-check', 'read-too-big', { size, limit }));
  }

  // Sort the CSVs: an RVTools tab (by its name or its columns), the four counters, or neither.
  const rvtools: File[] = [];
  const readings: VmReading[] = [];
  for (const f of files) {
    if (isBook(f.name)) { rvtools.push(f); continue; }
    const text = decodeText(await f.arrayBuffer());
    const head = csvRows(text.slice(0, 8192))[0] ?? [];
    if (tabFromName(f.name) || tabFromHeaders(head)) { rvtools.push(f); continue; }
    if (!looksLikeCounters(head)) throw new Error(wording('health-check', 'read-unrecognised-csv', { name: f.name }));
    onStage(wording('health-check', 'stage-reading', { name: f.name }));
    try {
      readings.push(...parseCounters(text, wording).rows);
    } catch (e) {
      const reason = e instanceof Error ? e.message : String(e);
      throw new Error(wording('health-check', 'read-counters-error', { name: f.name, reason }));
    }
  }

  if (!rvtools.length) {
    // Counters only: added to the report on screen, or scored on their own.
    if (base) return withReadings(base, [...base.readings, ...readings], wording);
    const [{ parseInventory }, { analyse }] = await Promise.all([import('@/site-logic/health-check/parse'), import('@/site-logic/health-check/analyse')]);
    return analyse(parseInventory([]), { readings }, wording);
  }

  // One RVTools export per report: several are combined by dropping them together, not added later.
  if (base && (base.inventory.vms.length || base.inventory.hosts.length)) {
    throw new Error(wording('health-check', 'read-second-export'));
  }
  // An export added to a report of counters (from a CSV or a live link) keeps them.
  const options: Options = { ...base?.options, readings: [...(base?.readings ?? []), ...readings] };
  // Each path reads the files itself: the worker takes ownership of the buffers it is sent, so a
  // fallback after a failed worker needs fresh ones.
  const read = () => Promise.all(rvtools.map(async (f) => ({ name: f.name, data: await f.arrayBuffer() })));
  const report = withNotes(await inWorker(await read(), options, onStage, words).catch(async (err: unknown) => {
    if (!(err instanceof WorkerUnavailable)) throw err;
    return onMainThread(await read(), options, onStage, wording);
  }).catch((err: unknown) => {
    throw err instanceof ReadError ? new Error(readErrorText(wording, err)) : err;
  }), wording);
  if (!report.inventory.vms.length && !report.inventory.hosts.length) {
    throw new Error(report.notes[0] ?? wording('health-check', 'read-empty'));
  }
  return report;
}

class WorkerUnavailable extends Error {}

function inWorker(files: { name: string; data: ArrayBuffer }[], options: Options, onStage: (s: string) => void, words: WordingFiles): Promise<Report> {
  const wording = wordingOf(words);
  return new Promise((resolve, reject) => {
    let w: Worker;
    try {
      w = new Worker(new URL('./rvtools.worker.ts', import.meta.url), { type: 'module' });
    } catch {
      reject(new WorkerUnavailable());
      return;
    }
    w.onmessage = (e: MessageEvent<{ stage?: 'read' | 'check'; name?: string; ok?: boolean; report?: Report; error?: string; readError?: { id: ReadError['id']; values: ReadError['values'] } }>) => {
      const m = e.data;
      if (m.stage === 'read') { onStage(wording('health-check', 'stage-reading', { name: m.name ?? '' })); return; }
      if (m.stage === 'check') { onStage(wording('health-check', 'stage-checking')); return; }
      w.terminate();
      if (m.ok && m.report) resolve(m.report);
      else if (m.readError) reject(new ReadError(m.readError.id, m.readError.values));
      else reject(new Error(m.error || wording('health-check', 'error-file')));
    };
    w.onerror = (e) => { w.terminate(); e.preventDefault(); reject(new WorkerUnavailable(e.message)); };
    w.postMessage({ files, options, words: { 'health-check': words['health-check'] } }, files.map((f) => f.data));
  });
}

async function onMainThread(files: { name: string; data: ArrayBuffer }[], options: Options, onStage: (s: string) => void, wording: Wording): Promise<Report> {
  const [XLSX, { workbookTables }, { parseInventory }, { analyse }] = await Promise.all([
    import('xlsx'), import('@/site-logic/health-check/workbook'), import('@/site-logic/health-check/parse'), import('@/site-logic/health-check/analyse'),
  ]);
  const tables = [];
  for (const f of files) {
    onStage(wording('health-check', 'stage-reading', { name: f.name }));
    await new Promise((r) => setTimeout(r, 30)); // let the stage paint before the long read
    if (isBook(f.name)) tables.push(...workbookTables(XLSX, new Uint8Array(f.data), f.name));
    else tables.push({ name: f.name, rows: csvRows(decodeText(f.data)) });
  }
  return analyse(parseInventory(tables), options, wording);
}
