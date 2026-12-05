// T-DEPLOY-005h (R-DEPLOY-005): the address builder. With BOOK_EDITION_PREFIX unset every figure and
// download address equals today's; with `next` a figure address gains the prefix and no download
// address does, the Word, PDF and archive files included. The last test reads the download route and
// fails if it starts to prefix a download.
// Run: node ../../qa/test-store-address.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { editionPrefix, figureUrl, downloadUrl } from '../build/website/site-logic/common/store-address.mjs';

const BASE = 'https://store.example.public.blob.vercel-storage.com/';
const B = BASE.replace(/\/$/, '');
const downloads = ['PART 3 - Counters.pdf', 'PART 3 - Counters.docx', 'Isvara Private Cloud Guide.zip', 'Isvara Complete Pack.zip', 'Isvara Office Files.zip',
  'Capacity Planning worksheet.xlsx', 'Diagrams/The 2 Realms.drawio', 'Reports/Capacity.pdf'];
const enc = (f) => f.split('/').map(encodeURIComponent).join('/');

let n = 0;
const test = (name, fn) => { fn(); n++; console.log(`ok ${name}`); };

test('unset: every address is today\'s', () => {
  for (const env of [{}, { BOOK_EDITION_PREFIX: '' }, { BOOK_EDITION_PREFIX: ' / ' }]) {
    const prefix = editionPrefix(env);
    assert.equal(prefix, '');
    for (const f of downloads) assert.equal(downloadUrl(BASE, f), `${B}/downloads/${enc(f)}`);
    assert.equal(figureUrl(BASE, '/book-media/part-3/image2.png', prefix), `${B}/book-media/part-3/image2.png`);
  }
});

test('next: a figure address gains the prefix', () => {
  const prefix = editionPrefix({ BOOK_EDITION_PREFIX: 'next' });
  assert.equal(prefix, 'next');
  assert.equal(figureUrl(BASE, '/book-media/part-3/image2.png', prefix), `${B}/next/book-media/part-3/image2.png`);
});

test('next: no download address gains the prefix, the Word, PDF and archive files included', () => {
  const env = { BOOK_EDITION_PREFIX: 'next' };
  assert.equal(editionPrefix(env), 'next');
  for (const f of downloads) assert.equal(downloadUrl(BASE, f), `${B}/downloads/${enc(f)}`, f);
});

test('no store base (local development): a figure keeps its local path', () => {
  assert.equal(figureUrl('', '/book-media/part-3/image2.png', 'next'), '/book-media/part-3/image2.png');
});

test('the download route builds every address with downloadUrl and no prefix', () => {
  const src = readFileSync('app/api/download/[slug]/route.ts', 'utf8');
  assert.match(src, /downloadUrl\(base, file\)/);
  assert.doesNotMatch(src, /editionPrefix|BOOK_EDITION_PREFIX|edition:/);
});

console.log(`${n} tests passed`);
