// Publish new book editions: upload the local Books/*.docx to the Blob `downloads/` prefix
// (replacing the current versions), then trigger agent-e2's refresh-books workflow so the Book Markdown is converted there
// immediately (instead of waiting for the weekly run).
//
// Flow when a new edition is posted:
//   1. Copy the .docx (content source) AND .pdf (download rendition) from the author's own copy
//      into Books/, keeping the exact filenames below.
//   2. npm run publish-books
//
// Reads BLOB_READ_WRITE_TOKEN from the environment or .env.local. Triggering the workflow needs
// the `gh` CLI authenticated (optional — falls back to the weekly schedule / manual dispatch).

import { put } from '@vercel/blob';
import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { storedZip, GUIDE_PDFS, GUIDE_ZIP_NAME } from './zip.mjs';

function loadToken() {
  if (process.env.BLOB_READ_WRITE_TOKEN) return process.env.BLOB_READ_WRITE_TOKEN;
  if (existsSync('.env.local')) {
    const m = readFileSync('.env.local', 'utf8').match(/^BLOB_READ_WRITE_TOKEN=(?:"([^"]+)"|(.+))$/m);
    if (m) return m[1] || m[2];
  }
  return null;
}

const TOKEN = loadToken();
if (!TOKEN) {
  console.error('ERROR: BLOB_READ_WRITE_TOKEN not set (env or .env.local).');
  process.exit(1);
}

// Source .docx (converted to site markdown by the refresh workflow) — must match
// agent-e2's project/tools/book_conversion.py and book_refresh.py.
const DOCX = {
  'exec-summary': 'Executive Summary.docx',
  'part-1': 'PART 1 - Concepts.docx',
  'part-2': 'PART 2 - Consumption.docx',
  'part-3': 'PART 3 - Counters.docx',
  'part-4': 'PART 4 - Miscellaneous.docx',
};
// User-facing PDF downloads — must match the map in app/api/download/[slug]/route.ts.
const PDF = {
  'exec-summary': 'Executive Summary.pdf',
  'part-1': 'PART 1 - Concepts.pdf',
  'part-2': 'PART 2 - Consumption.pdf',
  'part-3': 'PART 3 - Counters.pdf',
  'part-4': 'PART 4 - Miscellaneous.pdf',
};
const MIME_DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const MIME_PDF = 'application/pdf';
const MIME_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
// Tool spreadsheets (in ./Tools) — must match app/api/download/[slug]/route.ts.
const XLSX = ['Capacity Planning worksheet.xlsx', 'Cost and Price calculator.xlsx'];

const files = [
  ...Object.values(DOCX).map((name) => ({ name, mime: MIME_DOCX, dir: 'Books' })),
  ...Object.values(PDF).map((name) => ({ name, mime: MIME_PDF, dir: 'Books' })),
  ...XLSX.map((name) => ({ name, mime: MIME_XLSX, dir: 'Tools' })),
];
const missing = files.filter((f) => !existsSync(`${f.dir}/${f.name}`)).map((f) => `${f.dir}/${f.name}`);
if (missing.length) {
  console.error('ERROR: missing files (copy the latest editions here, keeping these exact names):');
  for (const m of missing) console.error(`  - ${m}`);
  process.exit(1);
}

for (const { name, mime, dir } of files) {
  const body = await readFile(`${dir}/${name}`);
  const r = await put(`downloads/${name}`, body, {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
    token: TOKEN,
    contentType: mime,
  });
  console.log(`uploaded ${name}  ${(body.length / 1048576).toFixed(1)} MB  ${r.url}`);
}

// Rebuild + republish the "Complete guide" zip from the fresh PDFs (the download route 307s to it).
const zipEntries = [];
for (const name of GUIDE_PDFS) zipEntries.push({ name, data: await readFile(`Books/${name}`) });
const zip = storedZip(zipEntries);
const rz = await put(`downloads/${GUIDE_ZIP_NAME}`, zip, {
  access: 'public', addRandomSuffix: false, allowOverwrite: true, token: TOKEN, contentType: 'application/zip',
});
console.log(`uploaded ${GUIDE_ZIP_NAME}  ${(zip.length / 1048576).toFixed(1)} MB  ${rz.url}`);

console.log('\nBlob updated. Triggering the book refresh of agent-e2 (it converts the Word books)…');
try {
  execFileSync('gh', ['workflow', 'run', 'refresh-books.yml', '--repo', 'e1-rahabok/agent-e2'], { stdio: 'inherit' });
  console.log('Workflow triggered in agent-e2. It opens a pull request there; the weekly refresh here then takes the export and uploads the figures.');
} catch {
  console.log('Could not auto-trigger the workflow (is `gh` installed + authenticated?).');
  console.log('It will still run on the weekly schedule, or you can dispatch refresh-books.yml from the Actions tab of agent-e2.');
}
