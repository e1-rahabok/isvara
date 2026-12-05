// The saved date and revision of a Word file, read from docProps/core.xml inside it (R-DEPLOY-005,
// T-DEPLOY-005j). The reader takes `readRange(start, end)` (end exclusive) and `size`, so it works on a
// local file and on a file in the store, where only the ends of the zip are fetched.
import { inflateRawSync } from 'node:zlib';

const u16 = (b, o) => b.readUInt16LE(o);
const u32 = (b, o) => b.readUInt32LE(o);

/** The bytes of one entry of a zip, or null when it has none by that name. */
export async function readZipEntry(readRange, size, name) {
  const tailLen = Math.min(size, 65557);
  const tail = await readRange(size - tailLen, size);
  let eocd = -1;
  for (let i = tail.length - 22; i >= 0; i--) if (u32(tail, i) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('not a zip file');
  const cdSize = u32(tail, eocd + 12);
  const cdOffset = u32(tail, eocd + 16);
  const cd = await readRange(cdOffset, cdOffset + cdSize);
  for (let p = 0; p + 46 <= cd.length && u32(cd, p) === 0x02014b50;) {
    const method = u16(cd, p + 10);
    const compressed = u32(cd, p + 20);
    const nameLen = u16(cd, p + 28);
    const extraLen = u16(cd, p + 30);
    const commentLen = u16(cd, p + 32);
    const localOffset = u32(cd, p + 42);
    if (cd.toString('utf8', p + 46, p + 46 + nameLen) === name) {
      const local = await readRange(localOffset, localOffset + 30);
      const start = localOffset + 30 + u16(local, 26) + u16(local, 28);
      const data = await readRange(start, start + compressed);
      return method === 0 ? data : inflateRawSync(data);
    }
    p += 46 + nameLen + extraLen + commentLen;
  }
  return null;
}

/** `{ modified: Date, revision: number|null }` of a Word file, or null when it records no saved date. */
export async function docxSaved(readRange, size) {
  const xml = await readZipEntry(readRange, size, 'docProps/core.xml');
  if (!xml) return null;
  const text = xml.toString('utf8');
  const modified = /<dcterms:modified[^>]*>([^<]+)</.exec(text)?.[1];
  if (!modified || Number.isNaN(Date.parse(modified))) return null;
  const revision = /<cp:revision>(\d+)</.exec(text)?.[1];
  return { modified: new Date(modified), revision: revision ? Number(revision) : null };
}
