// Upload public/book-media/** to the connected Vercel Blob store, preserving each file's key
// as `book-media/<book>/<file>` — byte-identical to the paths the book Markdown references
// (`<img src="/book-media/...">`). With NEXT_PUBLIC_BOOK_MEDIA_BASE pointed at the store, every
// figure resolves from Blob with no Markdown change. addRandomSuffix is OFF so keys stay exact.
//
// Idempotent (allowOverwrite). Requires the store's read-write token in the environment:
//   set -a; source .env.local; set +a        # provides BLOB_READ_WRITE_TOKEN
//   node scripts/upload-media-to-blob.mjs
//
// Regenerate the figures first with `python3 project/tools/book_conversion.py --figures <isvara>/website/public/book-media` in agent-e2 if the books changed.

import { put } from '@vercel/blob';
import { readFile } from 'node:fs/promises';
import { readdirSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';

const PUBLIC = path.join(process.cwd(), 'public');
const SRC = path.join(PUBLIC, 'book-media');
const TOKEN = process.env.BLOB_READ_WRITE_TOKEN;
const CONCURRENCY = Number(process.env.UPLOAD_CONCURRENCY || 24);

if (!TOKEN) {
  console.error('ERROR: BLOB_READ_WRITE_TOKEN is not set (run: set -a; source .env.local; set +a).');
  process.exit(1);
}
if (!existsSync(SRC)) {
  console.error(`ERROR: ${SRC} not found — regenerate with agent-e2's project/tools/book_conversion.py (--figures).`);
  process.exit(1);
}

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const files = walk(SRC);
const keyFor = (f) => path.relative(PUBLIC, f).split(path.sep).join('/'); // book-media/<book>/<file>

let ok = 0, fail = 0, bytes = 0;
const failures = [];

async function uploadOne(f) {
  const key = keyFor(f);
  const body = await readFile(f);
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      await put(key, body, { access: 'public', addRandomSuffix: false, allowOverwrite: true, token: TOKEN });
      bytes += body.length;
      return;
    } catch (e) {
      if (attempt === 3) throw e;
      await new Promise((r) => setTimeout(r, 400 * attempt));
    }
  }
}

async function worker(queue) {
  while (queue.length) {
    const f = queue.pop(); // sync pop is atomic between awaits in Node — safe across workers
    try { await uploadOne(f); ok++; }
    catch (e) { fail++; failures.push([keyFor(f), e?.message || String(e)]); }
    const n = ok + fail;
    if (n % 100 === 0 || n === files.length) {
      process.stdout.write(`\r  ${n}/${files.length}  ok=${ok} fail=${fail}  ${(bytes / 1048576).toFixed(1)}MB   `);
    }
  }
}

console.log(`Uploading ${files.length} files from public/book-media/ (concurrency ${CONCURRENCY})…`);
const queue = files.slice(); // workers drain this; `files` stays intact for progress counts
await Promise.all(Array.from({ length: CONCURRENCY }, () => worker(queue)));
process.stdout.write('\n');

if (failures.length) {
  console.log(`\nFAILURES (${failures.length}):`);
  for (const [k, m] of failures.slice(0, 25)) console.log('  ', k, '—', m);
  process.exit(1);
}
console.log(`Done. Uploaded ${ok} files (${(bytes / 1048576).toFixed(1)} MB), ${fail} failures.`);
