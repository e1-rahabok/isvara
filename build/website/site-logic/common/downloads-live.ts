import books from '@/book/books.json';
import { downloadUrl } from '@/site-logic/common/store-address.mjs';
import { GROUPS, PACK_FILES, PACK_NAME, PACK_SIZE, type DownloadGroup } from '@/site-logic/common/downloads';
import { blobMeta } from '@/user-interface/frame/model';

// What the Downloads page shows, read from the files in the media store (R-SITE-023), so a size, a date, a page count
// and the number of files in a folder are the files' own. The date of a file is the date inside the complete pack's
// index (the date the file had when it went in). A book's PDF has no date of its own that the store keeps, so it takes
// the date of the Word file it is made from. When the store cannot be read, the page falls back to the manifest
// committed in this repository (site-logic/common/downloads-version.json).

export type LiveRow = { name: string; href: string; slug: string; kind: string; bytes: number; date: string; pages?: number };
export type LiveGroup = { id: DownloadGroup['id']; label: string; folder: string; rows: LiveRow[] };
export type LiveDownloads = { groups: LiveGroup[]; packSize: string; packFiles: number; live: boolean };

type ZipEntry = { path: string; bytes: number; date: string };

const REVALIDATE = 3600;
const BOOK_PDF: Record<string, string> = {
  'exec-summary': 'Executive Summary',
  'part-1': 'PART 1 - Concepts',
  'part-2': 'PART 2 - Consumption',
  'part-3': 'PART 3 - Counters',
  'part-4': 'PART 4 - Miscellaneous',
};
const FOLDER_OF_ZIP: Record<string, DownloadGroup['id']> = { Calculators: 'tools', Diagrams: 'diagrams', Reports: 'reports' };

const sizeText = (b: number) => (b >= 1048576 ? `${Math.round(b / 1048576)} MB` : `${Math.round(b / 1024)} KB`);
const kindOf = (name: string) => {
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  return ext === 'drawio' ? 'draw.io' : ext.toUpperCase();
};
const stem = (file: string) => file.replace(/\.[^.]+$/, '');

async function get(url: string, headers: Record<string, string>): Promise<Response> {
  const r = await fetch(url, { headers, next: { revalidate: REVALIDATE }, signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r;
}

/** The entries of the pack's index (the end of the zip file), with each file's size and date. */
export async function readPackIndex(base: string): Promise<{ entries: ZipEntry[]; total: number }> {
  const url = downloadUrl(base, PACK_NAME);
  let r = await get(url, { Range: 'bytes=-262144' });
  const total = Number(/\/(\d+)$/.exec(r.headers.get('content-range') ?? '')?.[1]);
  let buf = Buffer.from(await r.arrayBuffer());
  const eocd = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (!total || eocd < 0) throw new Error('the pack has no index');
  const count = buf.readUInt16LE(eocd + 10);
  const size = buf.readUInt32LE(eocd + 12);
  const offset = buf.readUInt32LE(eocd + 16);
  if (offset === 0xffffffff || count === 0xffff) throw new Error('the pack index needs the 64-bit form');
  let p = eocd - size;
  if (offset < total - buf.length) {
    r = await get(url, { Range: `bytes=${offset}-${total - 1}` });
    buf = Buffer.from(await r.arrayBuffer());
    p = 0;
  }
  const entries: ZipEntry[] = [];
  for (let i = 0; i < count && buf.readUInt32LE(p) === 0x02014b50; i++) {
    const time = buf.readUInt16LE(p + 12);
    const day = buf.readUInt16LE(p + 14);
    const bytes = buf.readUInt32LE(p + 24);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const noteLen = buf.readUInt16LE(p + 32);
    const path = buf.toString('utf8', p + 46, p + 46 + nameLen);
    p += 46 + nameLen + extraLen + noteLen;
    if (path.endsWith('/')) continue;
    const date = new Date(Date.UTC(1980 + (day >> 9), ((day >> 5) & 15) - 1, day & 31, time >> 11, (time >> 5) & 63)).toISOString();
    entries.push({ path, bytes, date });
  }
  return { entries, total };
}

/** A PDF's own page count, from the page tree at the start of the file. */
async function pageCount(url: string): Promise<{ bytes: number; pages?: number }> {
  const r = await get(url, { Range: 'bytes=0-16383' });
  const bytes = Number(/\/(\d+)$/.exec(r.headers.get('content-range') ?? '')?.[1]) || 0;
  const head = Buffer.from(await r.arrayBuffer()).toString('latin1');
  const m = /\/Type\s*\/Pages\b[^>]{0,200}?\/Count\s+(\d+)/.exec(head) ?? /\/Count\s+(\d+)[^>]{0,200}?\/Type\s*\/Pages\b/.exec(head);
  return { bytes, pages: m ? Number(m[1]) : undefined };
}

function fromManifest(): LiveDownloads {
  const groups: LiveGroup[] = GROUPS.map((g) => ({
    id: g.id,
    label: g.label,
    folder: g.folder,
    rows: g.files.map((f) => {
      const slug = f.href.split('/').pop() ?? '';
      const meta = blobMeta(slug);
      const book = g.id === 'books';
      return {
        name: book && slug !== 'exec-summary' ? `${f.name} · ${f.note.split(' · ')[0]}` : f.name,
        href: f.href,
        slug,
        kind: f.note.split(' · ').pop() ?? f.note,
        bytes: meta?.bytes ?? 0,
        date: meta?.date ?? '',
      };
    }),
  }));
  return { groups, packSize: PACK_SIZE, packFiles: PACK_FILES, live: false };
}

export async function loadDownloads(): Promise<LiveDownloads> {
  const base = process.env.NEXT_PUBLIC_BOOK_MEDIA_BASE;
  const fallback = fromManifest();
  if (!base) return fallback;
  try {
    const { entries, total } = await readPackIndex(base);
    const groups: LiveGroup[] = fallback.groups.map((g) => ({ ...g, rows: [] as LiveRow[] }));
    const groupOf = (id: string) => groups.find((g) => g.id === id)!;

    // Books: the PDF of each book, its size and pages from the file, its date from the Word file in the pack.
    const bookRows = await Promise.all(
      (books as { id: string; title: string; altitude: string }[]).map(async (b): Promise<LiveRow> => {
        const file = BOOK_PDF[b.id];
        const word = entries.find((e) => e.path.endsWith(`/${file}.docx`));
        const pdf = await pageCount(downloadUrl(base, `${file}.pdf`));
        return {
          name: b.id === 'exec-summary' ? b.title : `${b.title} · ${b.altitude}`,
          href: `/api/download/${b.id}`,
          slug: b.id,
          kind: 'PDF',
          bytes: pdf.bytes,
          date: word?.date ?? '',
          pages: pdf.pages,
        };
      }),
    );
    groupOf('books').rows = bookRows;

    for (const e of entries) {
      const [folder, ...rest] = e.path.split('/');
      const id = FOLDER_OF_ZIP[folder];
      if (!id || rest.length !== 1) continue;
      const file = rest[0];
      const name = stem(file);
      const known = GROUPS.find((g) => g.id === id)!.files.find((f) => f.name === name);
      const href = known?.href ?? `${downloadUrl(base, id === 'tools' ? file : `${folder}/${file}`)}?download=1`;
      groupOf(id).rows.push({ name, href, slug: href.split('/').pop() ?? '', kind: kindOf(file), bytes: e.bytes, date: e.date });
    }
    for (const g of groups) if (g.id !== 'books') g.rows.sort((a, b) => a.name.localeCompare(b.name));
    return { groups, packSize: sizeText(total), packFiles: entries.length, live: true };
  } catch {
    return fallback;
  }
}
