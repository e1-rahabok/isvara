// Uploads the new edition to the live Blob store (R-DEPLOY-005). It runs only on the author's laptop:
// the write token of the live store is typed at the prompt, never read from a file or a variable
// and never printed.
//
//   node scripts/upload-edition.mjs                  dry run: lists every key with its size, writes nothing
//   node scripts/upload-edition.mjs --yes --replace  writes
//   node scripts/upload-edition.mjs --figures-only [--skip-existing] [--yes]
//                                                    figures under next/book-media/ alone: no Word, PDF or
//                                                    archive file read, listed or written, no build-pack; an existing
//                                                    key fails the run, or is skipped with --skip-existing
//   --allow-older                                    lets a Word file saved before the store's replace it
//                                                    (without it the run stops and names both dates)
//
// What it writes, and nothing else:
//   - the five Word files, the five PDF files and the Office zip, each at its own name under
//     downloads/, replacing the file there (no backup copy: the author's choice, 2026-12-01), so
//     it needs `--replace` as well as `--yes`; a name that does not exist yet is written new;
//   - every figure the Markdown names, under next/book-media/, only where the key does not exist
//     yet: a figure key that exists refuses the whole run;
//   - then it runs build-pack.mjs, which makes the two archives from the files of the store and
//     writes them at their names.
// A Word file saved before the file in the store refuses the run (T-DEPLOY-005j). The dry run prints
// each Word file's saved date and revision beside the store's.
// Any other key refuses the run, and every key is checked before the first write.
//
// Needs the five Word files and five converted PDF files in Books/, the figures in
// public/book-media/ (python scripts/convert-books.py writes them) and, when it exists, the Office
// zip in Books/.
import { put, head, BlobNotFoundError } from '@vercel/blob';
import { open, readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import { FIGURES, OFFICE_ZIP_NAME, bookKeys, figureKeys, officeKey } from './lib/edition-files.mjs';
import { docxSaved } from './lib/docx-saved.mjs';
import { uploadEdition, isNotFound } from './lib/edition-upload.mjs';

const MIME = {
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  pdf: 'application/pdf',
  zip: 'application/zip',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  emf: 'image/emf',
  wmf: 'image/wmf',
};
const yes = process.argv.includes('--yes');
const replace = process.argv.includes('--replace');
const allowOlder = process.argv.includes('--allow-older');
const figuresOnly = process.argv.includes('--figures-only');
const skipExisting = process.argv.includes('--skip-existing');
if (figuresOnly && (replace || allowOlder)) { console.error('--figures-only writes figures alone: no --replace, no --allow-older.'); process.exit(1); }
if (skipExisting && !figuresOnly) { console.error('--skip-existing goes with --figures-only.'); process.exit(1); }
if (replace && !yes) { console.error('--replace goes with --yes.'); process.exit(1); }

function askHidden(question) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = (s) => { if (s.startsWith(question)) process.stdout.write(s); };
    rl.question(question, (a) => { rl.close(); process.stdout.write('\n'); resolve(a.trim()); });
  });
}

// Local source of each key.
const source = (key) => (key.startsWith(FIGURES) ? `public/${key.slice('next/'.length)}` : `Books/${key.slice('downloads/'.length)}`);
const files = [];
const notBuilt = [];
for (const key of figuresOnly ? figureKeys() : [...bookKeys(), officeKey(), ...figureKeys()]) {
  const p = source(key);
  if (!existsSync(p)) {
    if (key === officeKey()) { notBuilt.push(OFFICE_ZIP_NAME); continue; }
    console.error(`ERROR: ${p} is missing, for key ${key}.`);
    process.exit(1);
  }
  const ext = key.split('.').pop().toLowerCase();
  const size = (await stat(p)).size;
  const saved = ext === 'docx' ? async () => {
    const fh = await open(p, 'r');
    try {
      return await docxSaved(async (a, b) => { const buf = Buffer.alloc(b - a); await fh.read(buf, 0, b - a, a); return buf; }, size);
    } finally { await fh.close(); }
  } : undefined;
  files.push({ key, contentType: MIME[ext] ?? 'application/octet-stream', size, read: () => readFile(p), saved });
}
if (notBuilt.length) console.log(`Not built yet, left out: ${notBuilt.join(', ')}`);

const token = await askHidden(`Write token of the live store (typed, not shown${yes ? '' : '; empty skips the check of what exists'}): `);
if (yes && !token) { console.error('No token.'); process.exit(1); }
const store = token ? {
  async exists(key) {
    try { await head(key, { token }); return true; } catch (e) { if (isNotFound(e, BlobNotFoundError)) return false; throw e; }
  },
  async saved(key) {
    const { url, size } = await head(key, { token });
    const range = async (a, b) => {
      const r = await fetch(url, { headers: { Range: `bytes=${a}-${b - 1}` } });
      if (!r.ok) throw new Error(`reading ${key} from the store failed: HTTP ${r.status}`);
      const buf = Buffer.from(await r.arrayBuffer());
      return r.status === 206 ? buf : buf.subarray(a, b);
    };
    return docxSaved(range, size);
  },
  async put(key, body, contentType, { overwrite }) {
    await put(key, body, { access: 'public', addRandomSuffix: false, allowOverwrite: overwrite, contentType, token });
  },
} : { exists: async () => false, put: async () => { throw new Error('no token'); } };

const mb = (n) => `${(n / 1048576).toFixed(1)} MB`;
try {
  const plan = await uploadEdition(store, files, { yes, replace, allowOlder, figuresOnly, skipExisting, log: (m) => console.log(m) });
  const named = plan.filter((p) => p.kind === 'named');
  console.log(`\nNamed files under downloads/ (${named.length}):`);
  const d = (s) => (s ? `${s.modified.toISOString().slice(0, 16)}Z r${s.revision ?? '?'}` : 'none');
  for (const p of named) console.log(`  ${token ? p.action.toUpperCase().padEnd(7) : 'replace or write'}  ${p.key}  ${mb(p.size)}${p.local || p.remote ? `  saved: yours ${d(p.local)}, store ${d(p.remote)}` : ''}`);
  const figs = plan.filter((p) => p.kind === 'figure');
  console.log(`Figures under ${FIGURES} (${figs.length}, new keys only): ${mb(figs.reduce((n, p) => n + p.size, 0))}`);
  for (const p of figs) console.log(`  ${p.key}  ${mb(p.size)}`);
  if (!yes) { console.log(`\nDry run: nothing written. Run again with ${figuresOnly ? '--yes' : '--yes --replace'} to write.`); process.exit(0); }
  if (figuresOnly) { console.log('Figures written; downloads/ and the archives untouched (--figures-only).'); process.exit(0); }
  console.log('\nMaking the two archives from the files of the store (build-pack.mjs)...');
  const r = spawnSync(process.execPath, ['scripts/build-pack.mjs'], { stdio: 'inherit', env: { ...process.env, BLOB_READ_WRITE_TOKEN: token } });
  if (r.status !== 0) { console.error('build-pack.mjs failed; the Word, PDF and figure files are written, the archives are not.'); process.exit(1); }
  console.log('Done. Commit site-logic/common/pack-meta.json and downloads-version.json, which build-pack.mjs wrote.');
} catch (e) {
  console.error(String(e.message ?? e).replaceAll(token || '\u0000', '***'));
  process.exit(1);
}
