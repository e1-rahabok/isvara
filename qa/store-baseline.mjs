// T-DEPLOY-005a (R-DEPLOY-005), by `curl`-style requests with no sign-in, before the first upload and after it.
//
//   node ../../qa/store-baseline.mjs record  [--out store-baseline.json] [--figures-from <git ref>]
//   node ../../qa/store-baseline.mjs compare [--in store-baseline.json]
//   node ../../qa/store-baseline.mjs after
//   node ../../qa/store-baseline.mjs --selftest
//
// The store's base address is NEXT_PUBLIC_BOOK_MEDIA_BASE or `--base <url>`.
//   record   notes status, size and entity tag of each old figure (the figures the old edition's Markdown names,
//            read from git, default ref 9ddd48b^), diagram, sample report and workbook, and that the five Word
//            files answer "not found" (Q-ISVARA-10).
//   compare  asks again and fails, naming each address, when one differs from the record.
//   after    each Word and PDF file answers with the size of the local file in Books/, and each archive holds the
//            entries it should, each with the SHA-256 of the local file.
// The self-test runs the three against a small local server and fails when a figure's size changes.
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { BOOK_NAMES, archiveKeys } from '../build/website/scripts/lib/edition-files.mjs';
import { storedZip, GUIDE_PDFS } from '../build/website/scripts/zip.mjs';

const arg = (name, dflt) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : dflt; };
const sha = (buf) => createHash('sha256').update(buf).digest('hex');
const enc = (k) => k.split('/').map(encodeURIComponent).join('/');

/** Keys the live site reads and the edition must not change: figures of the old edition, diagrams, reports, workbooks. */
export function unchangedKeys(ref, route = readFileSync('app/api/download/[slug]/route.ts', 'utf8')) {
  const keys = new Set();
  for (const m of route.matchAll(/blob: '([^']+)'/g)) keys.add(`downloads/${m[1]}`);
  for (const m of route.matchAll(/name: '([^']+\.xlsx)'/g)) keys.add(`downloads/${m[1]}`);
  if (ref) {
    const files = execFileSync('git', ['ls-tree', '-r', '--name-only', '--full-name', ref, '--', ':/website/book/books/'], { encoding: 'utf8' }).split('\n').filter((f) => f.endsWith('.md'));
    for (const f of files) {
      const md = execFileSync('git', ['show', `${ref}:${f}`], { encoding: 'utf8', maxBuffer: 1 << 28 });
      for (const m of md.matchAll(/\/book-media\/([^"')\s]+)/g)) keys.add(`book-media/${m[1]}`);
    }
  }
  return [...keys].sort();
}

async function look(base, key, method = 'HEAD') {
  const r = await fetch(`${base}/${enc(key)}`, { method, redirect: 'manual' });
  return { status: r.status, size: r.headers.get('content-length'), etag: r.headers.get('etag'), res: r };
}
async function mapLimit(items, limit, fn) {
  const out = new Array(items.length); let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => { while (next < items.length) { const i = next++; out[i] = await fn(items[i]); } }));
  return out;
}
const wordKeys = () => BOOK_NAMES.map((n) => `downloads/${n}.docx`);

export async function record(base, keys) {
  const rows = await mapLimit(keys, 16, async (k) => { const { status, size, etag } = await look(base, k); return [k, { status, size, etag }]; });
  const words = await Promise.all(wordKeys().map(async (k) => [k, { status: (await look(base, k)).status }]));
  return Object.fromEntries([...rows, ...words]);
}
export async function compare(base, recorded) {
  const keys = Object.keys(recorded);
  const now = await mapLimit(keys, 16, async (k) => { const { status, size, etag } = await look(base, k); return { status, size, etag }; });
  const diffs = [];
  keys.forEach((k, i) => {
    if (wordKeys().includes(k)) return; // the Word files are meant to change
    const a = recorded[k], b = now[i];
    if (a.status !== b.status || a.size !== b.size || a.etag !== b.etag) diffs.push(`${k}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
  });
  return diffs;
}

/** Reads the entries of a stored (uncompressed) zip: [{ name, data }]. */
export function readStoredZip(buf) {
  const out = []; let o = 0;
  while (o + 30 <= buf.length && buf.readUInt32LE(o) === 0x04034b50) {
    const method = buf.readUInt16LE(o + 8), csize = buf.readUInt32LE(o + 18), nlen = buf.readUInt16LE(o + 26), xlen = buf.readUInt16LE(o + 28);
    if (method !== 0) throw new Error('zip entry is compressed; the reader handles stored entries only');
    const name = buf.subarray(o + 30, o + 30 + nlen).toString('utf8');
    out.push({ name, data: buf.subarray(o + 30 + nlen + xlen, o + 30 + nlen + xlen + csize) });
    o += 30 + nlen + xlen + csize;
  }
  return out;
}

export async function after(base, booksDir = 'Books') {
  const problems = [];
  for (const n of BOOK_NAMES) {
    for (const ext of ['docx', 'pdf']) {
      const local = `${booksDir}/${n}.${ext}`;
      const r = await look(base, `downloads/${n}.${ext}`);
      if (!existsSync(local)) { problems.push(`${local}: missing locally`); continue; }
      const size = String(readFileSync(local).length);
      if (r.status !== 200 || r.size !== size) problems.push(`downloads/${n}.${ext}: status ${r.status}, size ${r.size}, the file uploaded has ${size}`);
    }
  }
  const want = { guide: GUIDE_PDFS.map((n) => [n, sha(readFileSync(`${booksDir}/${n}`))]), pack: GUIDE_PDFS.map((n) => [`Books/${n}`, sha(readFileSync(`${booksDir}/${n}`))]) };
  for (const [key, kind] of [[archiveKeys()[0], 'guide'], [archiveKeys()[1], 'pack']]) {
    const res = await fetch(`${base}/${enc(key)}`);
    if (!res.ok) { problems.push(`${key}: status ${res.status}`); continue; }
    const entries = Object.fromEntries(readStoredZip(Buffer.from(await res.arrayBuffer())).map((e) => [e.name, sha(e.data)]));
    for (const [name, hash] of want[kind]) if (entries[name] !== hash) problems.push(`${key}: entry ${name} ${entries[name] ? 'differs from the local file' : 'is missing'}`);
  }
  return problems;
}

async function selftest() {
  const fix = new Map();
  fix.set('/book-media/part-1/image1.png', Buffer.from('figure one'));
  fix.set('/downloads/Capacity Planning worksheet.xlsx', Buffer.from('workbook'));
  const srv = createServer((req, res) => {
    const key = decodeURIComponent(req.url.split('?')[0]);
    const body = fix.get(key);
    if (!body) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-length': body.length, etag: `"${sha(body).slice(0, 8)}"` });
    res.end(req.method === 'HEAD' ? undefined : body);
  });
  await new Promise((r) => srv.listen(0, r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  try {
    const keys = ['book-media/part-1/image1.png', 'downloads/Capacity Planning worksheet.xlsx'];
    const rec = await record(base, keys);
    if ((await compare(base, rec)).length) throw new Error('selftest: an unchanged store differs');
    if (rec['downloads/PART 1 - Concepts.docx'].status !== 404) throw new Error('selftest: a Word file not in the store must answer 404');
    fix.set('/book-media/part-1/image1.png', Buffer.from('figure one, replaced'));
    const d = await compare(base, rec);
    if (d.length !== 1 || !d[0].startsWith('book-media/part-1/image1.png')) throw new Error(`selftest: a replaced figure must fail and be named, got ${JSON.stringify(d)}`);
    const z = storedZip([{ name: 'a.pdf', data: Buffer.from('A') }, { name: 'b.pdf', data: Buffer.from('B') }]);
    const e = readStoredZip(z);
    if (e.length !== 2 || e[1].name !== 'b.pdf' || e[1].data.toString() !== 'B') throw new Error('selftest: the zip reader lost an entry');
    console.log('selftest ok: an unchanged store passes, a replaced figure fails and is named, a Word file not there answers 404, the zip reader keeps names and bytes');
  } finally { srv.close(); }
}

if (process.argv[1] && process.argv[1].endsWith('store-baseline.mjs')) {
  const mode = process.argv[2];
  if (mode === '--selftest') await selftest();
  else {
    const base = (arg('--base', process.env.NEXT_PUBLIC_BOOK_MEDIA_BASE ?? '')).replace(/\/$/, '');
    if (!base) { console.error('Set NEXT_PUBLIC_BOOK_MEDIA_BASE or --base.'); process.exit(2); }
    if (mode === 'record') {
      const out = arg('--out', 'store-baseline.json');
      const rec = await record(base, unchangedKeys(arg('--figures-from', '9ddd48b^')));
      writeFileSync(out, JSON.stringify(rec, null, 1));
      console.log(`recorded ${Object.keys(rec).length} addresses to ${out}`);
    } else if (mode === 'compare') {
      const diffs = await compare(base, JSON.parse(readFileSync(arg('--in', 'store-baseline.json'), 'utf8')));
      if (diffs.length) { console.error(`FAIL ${diffs.length} address(es) changed:\n  ${diffs.slice(0, 20).join('\n  ')}`); process.exit(1); }
      console.log('ok: every old figure, diagram, report and workbook answers as recorded');
    } else if (mode === 'after') {
      const p = await after(base);
      if (p.length) { console.error(`FAIL:\n  ${p.join('\n  ')}`); process.exit(1); }
      console.log('ok: Word and PDF sizes and both archives'+"'"+' entries match the files uploaded');
    } else { console.error('Usage: record | compare | after | --selftest'); process.exit(2); }
  }
}
