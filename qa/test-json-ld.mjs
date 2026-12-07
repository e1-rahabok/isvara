// The structured data and the head of the site read their words from wording/frame.md and wording/home.md (R-WORDING-001).
// This test builds them and compares them with qa/fixtures/json-ld-expected.json, taken from the code before the words moved:
// a move that changes one character fails and names the part. A planted changed word must fail too.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseWording } from '../build/website/site-logic/wording/parse.mjs';
import { list } from '../build/website/site-logic/wording/list.mjs';
import { siteJsonLd } from '../build/website/site-logic/common/siteJsonLd.mjs';
import { faqJsonLd, productJsonLd } from '../build/website/site-logic/common/homeJsonLd.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const expected = JSON.parse(readFileSync(join(ROOT, 'qa/fixtures/json-ld-expected.json'), 'utf8'));
const books = JSON.parse(readFileSync(join(ROOT, 'build/website/book/books.json'), 'utf8'));

const load = (change = (t) => t) => {
  const files = {};
  for (const f of ['frame', 'home']) files[f] = Object.fromEntries(parseWording(change(readFileSync(join(ROOT, 'build/website/wording', `${f}.md`), 'utf8'))).entries.map((e) => [e.name, e.value]));
  return (file, entry) => files[file][entry];
};
const build = (wording) => ({
  site: siteJsonLd(wording, { url: 'https://isvara.io', name: 'Isvara', description: wording('frame', 'site-description') }),
  faq: faqJsonLd(wording),
  product: productJsonLd(wording, books),
  meta: { keywords: list(wording('frame', 'site-keywords')), template: wording('frame', 'tab-title-template') },
});
const diff = (a, b, path = '') => {
  if (JSON.stringify(a) === JSON.stringify(b)) return [];
  if (a && b && typeof a === 'object' && typeof b === 'object') return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) => diff(a[k], b[k], `${path}/${k}`));
  return [path];
};

let failed = 0;
const same = diff(build(load()), expected);
if (same.length) { console.log(`test:json-ld: the data differs from the expected copy at: ${same.join(', ')}`); failed++; }
const planted = diff(build(load((t) => t.replace('What is Ask?', 'What is Ask here?'))), expected);
if (!planted.includes('/faq/mainEntity/3/name')) { console.log(`test:json-ld: a planted changed word did not fail as expected: ${planted.join(', ') || 'no difference'}`); failed++; }
if (failed) process.exit(1);
console.log('test:json-ld: the structured data, the keywords and the tab-title ending are the same as before the move, and a planted changed word fails');
