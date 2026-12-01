// Small helpers shared by the worker and the main-thread loader: which files are workbooks, and
// how to decode a CSV (UTF-8, with or without a byte-order mark, or UTF-16 as some Windows tools
// write it).
export const ACCEPT = '.xlsx,.xlsm,.xls,.csv,.txt,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
export const isBook = (name: string) => /\.(xlsx|xlsm|xls)$/i.test(name);
export const isCsv = (name: string) => /\.(csv|txt)$/i.test(name);

export function decodeText(data: ArrayBuffer): string {
  const b = new Uint8Array(data, 0, Math.min(2, data.byteLength));
  if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(data);
  if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder('utf-16be').decode(data);
  return new TextDecoder('utf-8').decode(data);
}
