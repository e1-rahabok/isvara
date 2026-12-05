// Refresh the downloads section's derived archives from Blob: the "Complete pack" (everything the
// site gives away, foldered) and the guide-only zip (the five Part PDFs).
//
//   Books/       the five Part PDFs
//   Tools/       the two calculator spreadsheets
//   Diagrams/    the .drawio sources
//   Reports/     the sample VCF Operations report PDFs
//
// Like the guide-only zip, the pack is PRE-BUILT and uploaded to Blob rather than assembled per
// request: it is ~56 MB, which Vercel's CDN will not cache and a request would spend its whole
// budget zipping. /api/download/pack and /api/download/all then just 307 to the objects.
//
// Sources are read from Blob (downloads/), because Diagrams/ and Reports/ exist only there — they
// are not in the repo, the same way the Part PDFs are not. Anything found under those two prefixes
// is included, so dropping a new diagram in Blob and re-running this picks it up with no code change.
//
// A successful build also writes two committed files:
//   site-logic/common/downloads-version.json  the source manifest (--if-changed compares against it)
//   site-logic/common/pack-meta.json          the pack's file count + size, shown on /download
//
// Usage:  node scripts/build-pack.mjs               (reads BLOB_READ_WRITE_TOKEN from env or .env.local)
//         node scripts/build-pack.mjs --dry-run     (assemble and report, upload/write nothing)
//         node scripts/build-pack.mjs --if-changed  (rebuild only when the Blob sources changed since
//                                                    the committed manifest — the refresh workflow's mode)

import { list, put } from '@vercel/blob';
import { existsSync, readFileSync } from 'node:fs';
import { writeFile, appendFile } from 'node:fs/promises';
import { storedZip, GUIDE_PDFS, GUIDE_ZIP_NAME } from './zip.mjs';

const DRY = process.argv.includes('--dry-run');
const IF_CHANGED = process.argv.includes('--if-changed');
const PACK_NAME = 'Isvara Complete Pack.zip';
const VERSION_FILE = 'site-logic/common/downloads-version.json';
const META_FILE = 'site-logic/common/pack-meta.json';

async function emitChanged(changed) {
  console.log(`downloads_changed=${changed}`);
  if (process.env.GITHUB_OUTPUT) {
    await appendFile(process.env.GITHUB_OUTPUT, `downloads_changed=${changed}\n`);
  }
}

function loadToken() {
  if (process.env.BLOB_READ_WRITE_TOKEN) return process.env.BLOB_READ_WRITE_TOKEN;
  if (existsSync('.env.local')) {
    const m = readFileSync('.env.local', 'utf8').match(/^BLOB_READ_WRITE_TOKEN=(?:"([^"]+)"|(.+))$/m);
    if (m) return (m[1] || m[2]).trim();
  }
  return null;
}

const token = loadToken();
if (!token) {
  console.error('ERROR: BLOB_READ_WRITE_TOKEN not set (env or .env.local).');
  process.exit(1);
}

// Which blob objects land in which folder of the archive. Everything else under downloads/ (the
// .docx content sources, the guide-only zip, and the pack itself) is deliberately left out — which
// also keeps the two zips this script uploads out of the change manifest, so a build never
// re-triggers itself.
const PART_PDFS = new Set([
  'Executive Summary.pdf',
  'PART 1 - Concepts.pdf',
  'PART 2 - Consumption.pdf',
  'PART 3 - Counters.pdf',
  'PART 4 - Miscellaneous.pdf',
]);

function folderFor(pathname) {
  const rel = pathname.replace(/^downloads\//, '');
  if (rel.startsWith('Diagrams/')) return rel.endsWith('/') ? null : `Diagrams/${rel.slice('Diagrams/'.length)}`;
  if (rel.startsWith('Reports/')) return rel.endsWith('/') ? null : `Reports/${rel.slice('Reports/'.length)}`;
  if (rel.includes('/')) return null;
  if (PART_PDFS.has(rel)) return `Books/${rel}`;
  if (rel.toLowerCase().endsWith('.xlsx')) return `Tools/${rel}`;
  return null;
}

const { blobs } = await list({ token, prefix: 'downloads/', limit: 500 });
const picked = blobs
  .map((b) => ({ blob: b, name: folderFor(b.pathname) }))
  .filter((x) => x.name)
  .sort((a, b) => a.name.localeCompare(b.name));

if (!picked.length) {
  console.error('ERROR: nothing matched under downloads/. Has the content been published?');
  process.exit(1);
}

// Change detection: size + upload time of every source object, keyed by blob path. An overwrite
// bumps uploadedAt even for identical bytes, so a re-upload rebuilds — harmless, and cheaper than
// hashing 56 MB just to find out.
const manifest = Object.fromEntries(
  picked.map(({ blob }) => [blob.pathname, `${blob.size}@${new Date(blob.uploadedAt).toISOString()}`]),
);
if (IF_CHANGED) {
  const oldManifest = existsSync(VERSION_FILE) ? JSON.parse(readFileSync(VERSION_FILE, 'utf8')) : {};
  if (JSON.stringify(oldManifest) === JSON.stringify(manifest)) {
    console.log('Downloads unchanged since the last build — nothing to do.');
    await emitChanged(false);
    process.exit(0);
  }
}

console.log(`Assembling ${PACK_NAME} from ${picked.length} objects:`);
const entries = [];
for (const { blob, name } of picked) {
  const res = await fetch(blob.url);
  if (!res.ok) {
    console.error(`ERROR: could not fetch ${blob.pathname} (HTTP ${res.status})`);
    process.exit(1);
  }
  const data = Buffer.from(await res.arrayBuffer());
  entries.push({ name, data });
  console.log(`  ${name.padEnd(46)} ${(data.length / 1048576).toFixed(1)} MB`);
}

const zip = storedZip(entries);
const packMb = Math.round(zip.length / 1048576);
console.log(`\n${PACK_NAME}: ${entries.length} files, ${(zip.length / 1048576).toFixed(1)} MB`);

// The guide-only zip is the five Part PDFs, already fetched above — rebuild it from the same bytes
// so the two archives can never disagree. (publish-books also rebuilds it; this covers PDFs that
// land in Blob without going through that script.)
const byPath = new Map(entries.map((e) => [e.name, e.data]));
const guideEntries = GUIDE_PDFS.map((name) => {
  const data = byPath.get(`Books/${name}`);
  if (!data) {
    console.error(`ERROR: guide PDF missing from downloads/: ${name}`);
    process.exit(1);
  }
  return { name, data };
});
const guideZip = storedZip(guideEntries);
console.log(`${GUIDE_ZIP_NAME}: ${guideEntries.length} files, ${(guideZip.length / 1048576).toFixed(1)} MB`);

if (DRY) {
  console.log('--dry-run: not uploading.');
  process.exit(0);
}

for (const [key, body] of [[PACK_NAME, zip], [GUIDE_ZIP_NAME, guideZip]]) {
  const { url } = await put(`downloads/${key}`, body, {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/zip',
    token,
  });
  console.log('uploaded ->', url);
}

await writeFile(META_FILE, JSON.stringify({ files: entries.length, size: `${packMb} MB` }, null, 2) + '\n');
await writeFile(VERSION_FILE, JSON.stringify(manifest, null, 2) + '\n');
await emitChanged(true);
