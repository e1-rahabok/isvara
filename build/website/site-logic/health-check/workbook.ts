// SheetJS workbook (an .xlsx or .xls RVTools export) into the engine's tables. The SheetJS module is
// passed in rather than imported, so the browser can load it on demand (it is ~400 kB) and the
// tests can hand in the Node build: both run exactly this code.
import type * as SheetJsModule from 'xlsx';
import type { Wording } from '@/site-logic/wording/WordingProvider';
import type { Table } from './parse';
import { TABS } from './schema';

type SheetJs = Pick<typeof SheetJsModule, 'read' | 'utils'>;

/** A file the engine cannot read, as an id of the wording file and its values: the engine may run in a worker, which carries
 *  no words, so the main thread writes the message with readErrorText. */
export class ReadError extends Error {
  constructor(readonly id: 'error-workbook-unreadable', readonly values: { name: string }) { super(id); }
}

export function readErrorText(wording: Wording, e: ReadError): string {
  const { name } = e.values;
  return wording('health-check', 'error-workbook-unreadable', { name });
}

/** Read only the tabs the engine uses (a big RVTools workbook has ~25), with real dates. */
export function workbookTables(XLSX: SheetJs, data: ArrayBuffer | Uint8Array, fileName: string): Table[] {
  // Listing the sheet names first is not possible for .xls, so ask for the known tab names; any
  // workbook whose sheets are named otherwise (a re-saved export) is read in full and classified by
  // its headers instead.
  const read = (opts: Record<string, unknown>) => {
    try {
      return XLSX.read(data, { type: 'array', cellDates: true, dense: true, ...opts });
    } catch {
      throw new ReadError('error-workbook-unreadable', { name: fileName });
    }
  };
  let wb = read({ sheets: [...TABS] });
  if (!wb.SheetNames.some((n) => (TABS as readonly string[]).includes(n))) wb = read({});
  // The workbook's own vCenter (vMetaData Server), for any tab that lacks the VI SDK Server column.
  const meta = wb.Sheets['vMetaData'] ? XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets['vMetaData'], { header: 1, raw: true, defval: null }) : [];
  const si = (meta[0] ?? []).findIndex((h) => /^server$/i.test(String(h ?? '').trim()));
  const server = si >= 0 && meta[1] ? String(meta[1][si] ?? '').trim() || undefined : undefined;
  return wb.SheetNames.filter((n) => wb.Sheets[n]).map((n) => ({
    server,
    name: wb.SheetNames.length === 1 && !(TABS as readonly string[]).includes(n) ? fileName : n,
    rows: XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[n], { header: 1, raw: true, defval: null, blankrows: false }),
  }));
}
