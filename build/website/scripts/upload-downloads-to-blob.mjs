// Upload the book downloads to the connected Vercel Blob store under downloads/<filename>, so
// /api/download/[slug] can redirect to them in production (a git-built deploy has no Books/ on
// disk): the .pdf that users download AND the source .docx that the weekly refresh workflow pulls
// to regenerate the site markdown. Idempotent. Requires BLOB_READ_WRITE_TOKEN:
//   set -a; source .env.local; set +a
//   node scripts/upload-downloads-to-blob.mjs

import { put } from '@vercel/blob';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { storedZip, GUIDE_PDFS, GUIDE_ZIP_NAME } from './zip.mjs';

const TOKEN = process.env.BLOB_READ_WRITE_TOKEN;
if (!TOKEN) {
  console.error('ERROR: BLOB_READ_WRITE_TOKEN not set (run: set -a; source .env.local; set +a).');
  process.exit(1);
}

const MIME_DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const MIME_PDF = 'application/pdf';
const MIME_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
// Files to publish to downloads/ (must match app/api/download/[slug]/route.ts): the .pdf users
// download and the .xlsx tool spreadsheets (from ./site-logic/calculators/workbooks), plus the source .docx the refresh
// workflow pulls to regenerate the markdown.
const FILES = [
  { name: 'Executive Summary.docx', mime: MIME_DOCX, dir: 'Books' },
  { name: 'PART 1 - Concepts.docx', mime: MIME_DOCX, dir: 'Books' },
  { name: 'PART 2 - Consumption.docx', mime: MIME_DOCX, dir: 'Books' },
  { name: 'PART 3 - Counters.docx', mime: MIME_DOCX, dir: 'Books' },
  { name: 'PART 4 - Miscellaneous.docx', mime: MIME_DOCX, dir: 'Books' },
  { name: 'Executive Summary.pdf', mime: MIME_PDF, dir: 'Books' },
  { name: 'PART 1 - Concepts.pdf', mime: MIME_PDF, dir: 'Books' },
  { name: 'PART 2 - Consumption.pdf', mime: MIME_PDF, dir: 'Books' },
  { name: 'PART 3 - Counters.pdf', mime: MIME_PDF, dir: 'Books' },
  { name: 'PART 4 - Miscellaneous.pdf', mime: MIME_PDF, dir: 'Books' },
  { name: 'Capacity Planning worksheet.xlsx', mime: MIME_XLSX, dir: 'site-logic/calculators/workbooks' },
  { name: 'Cost and Price calculator.xlsx', mime: MIME_XLSX, dir: 'site-logic/calculators/workbooks' },
];

for (const { name, mime, dir } of FILES) {
  const path = `${dir}/${name}`;
  if (!existsSync(path)) {
    console.error(`MISSING ${path} — the source file must be present locally.`);
    process.exit(1);
  }
  const body = await readFile(path);
  const r = await put(`downloads/${name}`, body, {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
    token: TOKEN,
    contentType: mime,
  });
  console.log(`OK ${name}  ${(body.length / 1048576).toFixed(1)}MB  ${r.url}`);
}

// Pre-build the "Complete guide" archive and ship it alongside, so /api/download/all can 307 to it
// (Vercel's CDN cannot cache a ~48MB function response, so building per-request would never cache).
const entries = [];
for (const name of GUIDE_PDFS) entries.push({ name, data: await readFile(`Books/${name}`) });
const zip = storedZip(entries);
const rz = await put(`downloads/${GUIDE_ZIP_NAME}`, zip, {
  access: 'public',
  addRandomSuffix: false,
  allowOverwrite: true,
  token: TOKEN,
  contentType: 'application/zip',
});
console.log(`OK ${GUIDE_ZIP_NAME}  ${(zip.length / 1048576).toFixed(1)}MB  ${rz.url}`);
console.log('done');
