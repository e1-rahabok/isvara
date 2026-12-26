// Page test of Build Your AI (R-CONTENT-033, R-CONTENT-034, T-CONTENT-033a, T-CONTENT-034b): the front page holds its sections in order,
// each of the nine pages opens with one picture and its tables as tables, an old chapter address answers 404, and no page is wider than the screen at 1,280 and 375 pixels.
//
//   BASE_URL=http://localhost:3000 node ../../qa/test-build-your-ai.mjs
import { createRequire } from 'node:module';
import { wordingEntry } from './lib/wording.mjs';

const req = createRequire(new URL('../build/website/package.json', import.meta.url));
const { chromium } = req('playwright-core');
const { PAGES } = await import('../build/website/site-logic/build-your-ai/rules.mjs');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const HEADINGS = ['guide-heading', 'needs-heading', 'limits-heading', 'look-heading', 'result-heading'].map((e) => wordingEntry('build-your-ai', e));
// Two of the eleven chapters that the guide replaced: they are gone, with no redirect (the author, 2026-12-26).
const OLD_ADDRESSES = ['/build-your-ai/the-path-of-an-answer', '/build-your-ai/from-messy-files-to-a-source-note'];
const problems = [];
const exe = process.env.CHROME_PATH;
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] });
for (const width of [1280, 375]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const wide = async (url) => {
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (over > 0) problems.push(`${url} at ${width} pixels is ${over} pixels wider than the screen`);
  };
  await page.goto(`${BASE}/build-your-ai`);
  await wide('/build-your-ai');
  const headings = await page.$$eval('main h2', (els) => els.map((e) => e.textContent.trim()));
  if (headings.join(' | ') !== HEADINGS.join(' | ')) problems.push(`/build-your-ai at ${width} pixels has the sections "${headings.join(', ')}"`);
  const rows = await page.$$eval('[data-result-table] tbody tr', (els) => els.length);
  if (rows < 4) problems.push(`the result table has ${rows} rows`);
  const examples = await page.$$eval('main a[href^="/knowledge/"]', (els) => els.length);
  if (examples !== 3) problems.push(`${examples} links to /knowledge/<id>, not 3`);
  const links = await page.$$eval('main ol a[href^="/build-your-ai/"]', (els) => els.map((e) => e.getAttribute('href')));
  if (new Set(links).size !== PAGES) problems.push(`${links.length} links to pages of the guide, not ${PAGES}`);
  let tables = 0;
  for (const href of links) {
    const res = await page.goto(`${BASE}${href}`);
    if (!res || res.status() !== 200) problems.push(`${href} answers ${res?.status()}`);
    const pics = await page.$$eval('main img', (els) => els.length);
    if (pics !== 1) problems.push(`${href} holds ${pics} pictures, not 1`);
    tables += await page.$$eval('main table', (els) => els.length);
    const raw = await page.$$eval('main p', (els) => els.filter((e) => e.textContent.trim().startsWith('|')).length);
    if (raw) problems.push(`${href} shows a table as text`);
    await wide(href);
  }
  if (!tables) problems.push('no page of the guide shows a table');
  for (const old of OLD_ADDRESSES) {
    const res = await page.goto(`${BASE}${old}`);
    if (res?.status() !== 404) problems.push(`the old address ${old} answers ${res?.status()}, not 404`);
  }
  await page.close();
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('Build Your AI: sections, nine pages, old addresses and widths pass');
