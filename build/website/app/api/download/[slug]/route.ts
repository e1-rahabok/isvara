import { after } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import books from '@/book/books.json';
import { storedZip, type ZipEntry } from '@/site-logic/common/zip';
import { recordDownload } from '@/site-logic/telemetry/downloadLog';
import { downloadUrl } from '@/site-logic/common/store-address.mjs';

// Node runtime: serves the downloads — the book PDFs (per Part, plus a zip of the whole guide) and
// the two tool spreadsheets. They live in Vercel Blob under downloads/, so we redirect to the public object.
// The two spreadsheets have one copy, in the store (R-DEPLOY-005): no copy sits in this repository, so with no
// store address the route has nothing to serve for them. Local dev streams the Book PDFs from ./Books.
export const runtime = 'nodejs';
export const maxDuration = 60; // the "all" zip fetches + archives ~48 MB

type Book = { id: string };

const MIME_PDF = 'application/pdf';
const MIME_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

// slug -> download file. In production all are served from Blob downloads/<name>; in dev the Book PDFs stream from
// ./Books/<name>. (The .docx are the
// CONTENT source converted to markdown, not a download.)
const MIME_DRAWIO = 'application/xml';

// `blob` is the object's path under downloads/ when it differs from `name` — the diagrams and the
// sample reports live in subfolders there and have no local copy, so those 404 in dev by design.
// `dir` is the folder name inside the archives. Only the Book PDFs have a copy on disk, in ./Books.
const FILES: Record<string, { name: string; mime: string; dir: 'Books' | 'Tools'; blob?: string }> = {
  'exec-summary': { name: 'Executive Summary.pdf', mime: MIME_PDF, dir: 'Books' },
  'part-1': { name: 'PART 1 - Concepts.pdf', mime: MIME_PDF, dir: 'Books' },
  'part-2': { name: 'PART 2 - Consumption.pdf', mime: MIME_PDF, dir: 'Books' },
  'part-3': { name: 'PART 3 - Counters.pdf', mime: MIME_PDF, dir: 'Books' },
  'part-4': { name: 'PART 4 - Miscellaneous.pdf', mime: MIME_PDF, dir: 'Books' },
  'capacity-planner': { name: 'Capacity Planning worksheet.xlsx', mime: MIME_XLSX, dir: 'Tools' },
  'cost-calculator': { name: 'Cost and Price calculator.xlsx', mime: MIME_XLSX, dir: 'Tools' },

  'diagram-capacity-framework': { name: 'Capacity Management Framework.drawio', mime: MIME_DRAWIO, dir: 'Tools', blob: 'Diagrams/Capacity Management Framework.drawio' },
  'diagram-vm-cpu': { name: 'Single VM CPU.drawio', mime: MIME_DRAWIO, dir: 'Tools', blob: 'Diagrams/Single VM CPU.drawio' },
  'diagram-vm-memory': { name: 'Single VM Memory.drawio', mime: MIME_DRAWIO, dir: 'Tools', blob: 'Diagrams/Single VM Memory.drawio' },
  'diagram-two-realms': { name: 'The 2 Realms.drawio', mime: MIME_DRAWIO, dir: 'Tools', blob: 'Diagrams/The 2 Realms.drawio' },
  'diagram-cost-and-price': { name: 'Cost and Price.drawio', mime: MIME_DRAWIO, dir: 'Tools', blob: 'Diagrams/Cost and Price.drawio' },
  'diagram-ops-management': { name: 'Ops Management.drawio', mime: MIME_DRAWIO, dir: 'Tools', blob: 'Diagrams/Ops Management.drawio' },
  'diagram-vsphere-cluster': { name: 'vSphere Cluster.drawio', mime: MIME_DRAWIO, dir: 'Tools', blob: 'Diagrams/vSphere Cluster.drawio' },

  'report-capacity': { name: 'Capacity.pdf', mime: MIME_PDF, dir: 'Books', blob: 'Reports/Capacity.pdf' },
  'report-configuration': { name: 'Configuration.pdf', mime: MIME_PDF, dir: 'Books', blob: 'Reports/Configuration.pdf' },
  'report-exec-summary': { name: 'Executive Summary.pdf', mime: MIME_PDF, dir: 'Books', blob: 'Reports/Executive Summary.pdf' },
  'report-inventory': { name: 'Inventory.pdf', mime: MIME_PDF, dir: 'Books', blob: 'Reports/Inventory.pdf' },
  'report-performance': { name: 'Performance.pdf', mime: MIME_PDF, dir: 'Books', blob: 'Reports/Performance.pdf' },
};
const ZIP_NAME = 'Isvara Private Cloud Guide.zip';
// The "everything" archive: Books/ Tools/ Diagrams/ Reports/. Pre-built by scripts/build-pack.mjs and
// uploaded to Blob, for the same reason as ZIP_NAME — it is ~56 MB, past what the CDN will cache, and
// two of its four folders (Diagrams, Reports) exist only in Blob, so a request could not assemble it
// from the repo anyway. The refresh workflow rebuilds it whenever the downloads change in Blob
// (see site-logic/common/downloads-version.json); `npm run refresh-downloads` does the same on demand.
const PACK_NAME = 'Isvara Complete Pack.zip';

// ?download=1 makes Vercel Blob serve the object with Content-Disposition: attachment. Without it
// the CDN sends Content-Disposition: inline, so browsers render the PDF in the tab instead of
// downloading it — and the <a download> hint is dropped across this cross-origin redirect, so the
// query param is what actually forces the save. (The local-dev stream below sets attachment itself.)
// Each path segment is encoded separately: the diagrams and reports sit in subfolders, and encoding
// the whole string would turn their "/" into %2F and miss the object.
// Every download is at downloads/<name> on both sites (R-DEPLOY-005); only the figures take a prefix.
const blobUrl = (base: string, file: string) => `${downloadUrl(base, file)}?download=1`;

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const base = process.env.NEXT_PUBLIC_BOOK_MEDIA_BASE;

  // Count it. Only the slugs this route actually serves are counted, so a 404 probe cannot inflate
  // the numbers; `after()` keeps the write off the response path, and the result is ignored because
  // a telemetry failure must never cost someone their download.
  const counted = slug === 'pack' || slug === 'all' || Object.prototype.hasOwnProperty.call(FILES, slug);
  if (counted) after(() => recordDownload(slug).catch(() => {}));

  if (slug === 'pack') {
    if (base) return new Response(null, { status: 307, headers: { Location: blobUrl(base, PACK_NAME) } });
    // No Blob locally, and Diagrams/ and Reports/ are not in the repo, so dev serves what it can:
    // the Part PDFs, foldered the same way.
    const local: ZipEntry[] = [];
    for (const f of Object.values(FILES)) {
      if (f.blob || f.dir !== 'Books') continue; // Blob-only (Diagrams/, Reports/, Tools/): nothing on disk to read
      try {
        local.push({
          name: `${f.dir}/${f.name}`,
          data: fs.readFileSync(path.join(process.cwd(), 'Books', f.name)),
        });
      } catch { /* absent in this checkout */ }
    }
    if (!local.length) return new Response('Pack unavailable', { status: 502 });
    const zip = storedZip(local);
    return new Response(zip as unknown as BodyInit, {
      headers: {
        'content-type': 'application/zip',
        'content-disposition': `attachment; filename="${PACK_NAME}"`,
        'content-length': String(zip.length),
        'cache-control': 'public, max-age=3600',
      },
    });
  }

  // "all" -> the "Complete guide" archive. In production it is PRE-BUILT and hosted in Blob (the
  // upload/publish scripts assemble it from the Part PDFs), so this just 307s like the PDFs do —
  // assembling ~48MB per request would never CDN-cache (Vercel's cache caps body size well below
  // that). Local dev, with no Blob, still builds it on the fly from ./Books.
  if (slug === 'all') {
    if (base) return new Response(null, { status: 307, headers: { Location: blobUrl(base, ZIP_NAME) } });
    const ids = (books as Book[]).map((b) => b.id).filter((id) => FILES[id]?.mime === MIME_PDF);
    let entries: ZipEntry[];
    try {
      entries = ids.map((id) => ({ name: FILES[id].name, data: fs.readFileSync(path.join(process.cwd(), 'Books', FILES[id].name)) }));
    } catch {
      return new Response('Guide archive unavailable', { status: 502 });
    }
    const zip = storedZip(entries);
    // Buffer is a valid body at runtime; cast past the DOM BodyInit type (Node's generic Buffer
    // does not structurally match BufferSource under the bundled lib types).
    return new Response(zip as unknown as BodyInit, {
      headers: {
        'content-type': 'application/zip',
        'content-disposition': `attachment; filename="${ZIP_NAME}"`,
        'content-length': String(zip.length),
        'cache-control': 'public, max-age=3600',
      },
    });
  }

  // Own-property lookup: a plain FILES[slug] would return inherited Object.prototype members for
  // slugs like "constructor" or "__proto__", slipping a non-string past the 404 guard.
  const file = Object.prototype.hasOwnProperty.call(FILES, slug) ? FILES[slug] : undefined;
  if (!file) return new Response('Not found', { status: 404 });

  // Production: 307 to the public file in Blob (same store as the figures, under downloads/).
  if (base) return new Response(null, { status: 307, headers: { Location: blobUrl(base, file.blob ?? file.name) } });

  // Local dev fallback: a Book PDF streams from ./Books; every other file lives in the store alone.
  if (file.dir !== 'Books' || file.blob) return new Response('File missing', { status: 404 });
  const abs = path.join(process.cwd(), 'Books', file.name);
  let size: number;
  try {
    size = fs.statSync(abs).size;
  } catch {
    return new Response('File missing', { status: 404 });
  }
  const stream = Readable.toWeb(fs.createReadStream(abs)) as unknown as ReadableStream;
  return new Response(stream, {
    headers: {
      'content-type': file.mime,
      'content-disposition': `attachment; filename="${file.name}"`,
      'content-length': String(size),
      'cache-control': 'public, max-age=3600',
    },
  });
}
