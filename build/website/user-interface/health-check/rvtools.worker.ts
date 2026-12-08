// The RVTools engine off the main thread. Reading a large workbook (tens of MB of zipped XML) takes
// seconds, which would freeze the page; here it runs in a Web Worker and posts back the finished
// report. Same code as the main-thread fallback in readFiles.ts and the tests: workbookTables /
// csvRows -> parseInventory -> analyse (with the four counters, when they came too).
import * as XLSX from 'xlsx';
import { analyse, type Options } from '@/site-logic/health-check/analyse';
import { csvRows } from '@/site-logic/health-check/csv';
import { parseInventory, type Table } from '@/site-logic/health-check/parse';
import { ReadError, workbookTables } from '@/site-logic/health-check/workbook';
import { wordingOf } from '@/site-logic/wording/fill';
import type { WordingFiles } from '@/site-logic/wording/load';
import { decodeText, isBook } from './files';

// `words` is a copy of the health check's wording entries: the worker has no page to read them from.
type In = { files: { name: string; data: ArrayBuffer }[]; options: Options; words: WordingFiles };
const ctx = self as unknown as { onmessage: ((e: MessageEvent<In>) => void) | null; postMessage: (m: unknown) => void };

ctx.onmessage = (e) => {
  try {
    const tables: Table[] = [];
    for (const f of e.data.files) {
      ctx.postMessage({ stage: 'read', name: f.name });
      if (isBook(f.name)) tables.push(...workbookTables(XLSX, new Uint8Array(f.data), f.name));
      else tables.push({ name: f.name, rows: csvRows(decodeText(f.data)) });
    }
    ctx.postMessage({ stage: 'check' });
    ctx.postMessage({ ok: true, report: analyse(parseInventory(tables), e.data.options, wordingOf(e.data.words)) });
  } catch (err) {
    if (err instanceof ReadError) ctx.postMessage({ ok: false, readError: { id: err.id, values: err.values } });
    else ctx.postMessage({ ok: false, error: err instanceof Error ? err.message : String(err) });
  }
};
