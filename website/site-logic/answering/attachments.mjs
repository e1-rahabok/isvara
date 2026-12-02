// What a visitor may attach to a question (R-ASK-003). Plain JavaScript used by the Ask screen, which checks a file before it is
// read, and by the Ask route, which checks again before anything reaches Agent E2.

export const ATTACH = { images: 5, imageBytes: 5 * 1024 * 1024, csvs: 3, csvBytes: 2 * 1024 * 1024 };

const IP = /\b(?:\d{1,3}\.){3}\d{1,3}\b/;

/** True when a CSV's text seems to hold an IPv4 address (R-ASK-003, the reminder). */
export function csvHasAddress(text) {
  return IP.test(String(text ?? ''));
}

/** The kind of a file by its name and its first bytes: 'png', 'jpeg', 'csv' or null. `bytes` is a Uint8Array of the start. */
export function kindOf(name, bytes) {
  const b = bytes ?? [];
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'png';
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpeg';
  if (/\.csv$/i.test(String(name ?? '')) && !b.some((x) => x === 0)) return 'csv';
  return null;
}

/**
 * Checks a list of attachments, each { name, kind, size }: the reason for the first one refused, or null.
 * Refuses with the file's name so the visitor sees which one.
 */
export function refuseAttachments(list) {
  let images = 0;
  let csvs = 0;
  for (const f of list) {
    if (f.kind === 'png' || f.kind === 'jpeg') {
      if (f.size > ATTACH.imageBytes) return `${f.name} is over 5 MB. Images may be at most 5 MB each.`;
      if (++images > ATTACH.images) return `${f.name} is a sixth image. Attach at most 5 images.`;
    } else if (f.kind === 'csv') {
      if (f.size > ATTACH.csvBytes) return `${f.name} is over 2 MB. CSV files may be at most 2 MB each.`;
      if (++csvs > ATTACH.csvs) return `${f.name} is a fourth CSV file. Attach at most 3 CSV files.`;
    } else {
      return `${f.name} is not a PNG or JPEG image or a CSV file, so it is not attached.`;
    }
  }
  return null;
}

/** Decodes the base64 of an attachment sent to the route and checks it as above: { reason } or { files }. */
export function readSent(list) {
  const files = [];
  for (const a of Array.isArray(list) ? list : []) {
    const name = String(a?.name ?? 'file').slice(0, 120);
    let buf;
    try { buf = Buffer.from(String(a?.data ?? ''), 'base64'); } catch { return { reason: `${name} cannot be read.` }; }
    files.push({ name, kind: kindOf(name, buf.subarray(0, 16)), size: buf.length, data: String(a?.data ?? '') });
  }
  const reason = refuseAttachments(files);
  return reason ? { reason } : { files };
}
