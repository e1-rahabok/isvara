// The RVTools engine off the main thread. Reading a large workbook (tens of MB of zipped XML) takes
// seconds, which would freeze the page; here it runs in a Web Worker and posts back the finished
// report. Same code as the main-thread fallback in readFiles.ts and the tests: workbookTables /
// csvRows -> parseInventory -> analyse (with the four counters, when they came too).
import * as XLSX from 'xlsx';
import { analyse, type Options } from '@/site-logic/health-check/analyse';
import { csvRows } from '@/site-logic/health-check/csv';
import { parseInventory, type Table } from '@/site-logic/health-check/parse';
import { workbookTables } from '@/site-logic/health-check/workbook';
import { decodeText, isBook } from './files';

type In = { files: { name: string; data: ArrayBuffer }[]; options: Options };
const ctx = self as unknown as { onmessage: ((e: MessageEvent<In>) => void) | null; postMessage: (m: unknown) => void };

ctx.onmessage = (e) => {
  try {
    const tables: Table[] = [];
    for (const f of e.data.files) {
      ctx.postMessage({ stage: `Reading ${f.name}` });
      if (isBook(f.name)) tables.push(...workbookTables(XLSX, new Uint8Array(f.data), f.name));
      else tables.push({ name: f.name, rows: csvRows(decodeText(f.data)) });
    }
    ctx.postMessage({ stage: 'Checking every cluster' });
    ctx.postMessage({ ok: true, report: analyse(parseInventory(tables), e.data.options) });
  } catch (err) {
    ctx.postMessage({ ok: false, error: err instanceof Error ? err.message : String(err) });
  }
};
