// Page test of Build Your AI (R-CONTENT-033, R-CONTENT-034, T-CONTENT-033a, T-CONTENT-033e, T-CONTENT-034b, T-CONTENT-034g): the front page holds its sections in order,
// each of the nine pages opens with its two pictures, its steps as cards and its tables as tables, an old chapter address answers 404, and no page is wider than the screen at 1,280 and 375 pixels.
// At 1,280 and 1,920 pixels each card title is one line, the cards of one row have one height, and the text runs to the full width.
//
//   BASE_URL=http://localhost:3000 node ../../qa/test-build-your-ai.mjs
import { createRequire } from 'node:module';
import { wordingEntry } from './lib/wording.mjs';

const req = createRequire(new URL('../build/website/package.json', import.meta.url));
const { chromium } = req('playwright-core');
const { PAGES, ROLES } = await import('../build/website/site-logic/build-your-ai/rules.mjs');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const HEADINGS = ['guide-heading', 'look-heading', 'result-heading'].map((e) => wordingEntry('build-your-ai', e));
// What a reader needs and the limits are parts of the guide, one level under its heading.
const GUIDE_PARTS = ['stage-1', 'stage-2', 'stage-3', 'stage-4', 'needs-heading', 'limits-heading'].map((e) => wordingEntry('build-your-ai', e));
// Two of the eleven chapters that the guide replaced, and the first name of page 4: they are gone, with no redirect (the author, 2026-12-26).
const OLD_ADDRESSES = ['/build-your-ai/the-path-of-an-answer', '/build-your-ai/from-messy-files-to-a-source-note', '/build-your-ai/the-experience-you-never-wrote-down'];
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
  const parts = await page.$$eval('main h3', (els) => els.map((e) => e.textContent.trim()));
  if (parts.join(' | ') !== GUIDE_PARTS.join(' | ')) problems.push(`the guide at ${width} pixels has the parts "${parts.join(', ')}"`);
  if (await page.locator('main img').count()) problems.push('the front page shows a picture beside the cards of the stages');
  if (await page.locator('main [data-card-drawing]').count() !== PAGES) problems.push('the front page lacks a drawing on a card');
  if (await page.locator('main a[href="/how-its-built"]').count()) problems.push('the front page links to Spec-driven Development');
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
    if (pics !== 2) problems.push(`${href} holds ${pics} pictures, not 2`);
    const cards = await page.$$eval('main [data-part="steps"] ol > li', (els) => els.map((e) => { const r = e.querySelector('[data-role]'); return { who: r?.textContent, role: r?.dataset.role, fill: r && getComputedStyle(r).backgroundColor }; }));
    if (cards.length < 4) problems.push(`${href} shows ${cards.length} steps as cards`);
    const rgb = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;
    for (const c of cards) if (c.who !== (c.role === 'ai' ? 'With AI' : 'You') || c.fill !== rgb(ROLES[c.role]?.fill ?? '#000000')) problems.push(`${href} has a step card "${c.who}" in ${c.fill}`);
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
for (const width of [375, 820, 1000, 1159, 1160, 1280, 1920]) {
  // An arrow points at the next stage only when the four stages stand in one row.
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(`${BASE}/build-your-ai`);
  const { rows, arrows } = await page.evaluate(() => ({
    rows: new Set([...document.querySelectorAll('[data-guide-stages] h3')].map((h) => Math.round(h.getBoundingClientRect().top))).size,
    arrows: [...document.querySelectorAll('[data-stage-arrow]')].filter((a) => a.getClientRects().length).length,
  }));
  if (arrows && (rows !== 1 || arrows !== 3)) problems.push(`/build-your-ai at ${width} pixels shows ${arrows} arrows, with the stages in ${rows} rows`);
  if (!arrows && width >= 1280) problems.push(`/build-your-ai at ${width} pixels shows no arrow between the stages`);
  await page.close();
}
for (const width of [1280, 1920]) {
  const page = await browser.newPage({ viewport: { width, height: 1000 } });
  await page.goto(`${BASE}/build-your-ai`);
  await page.evaluate(() => document.fonts.ready);
  const found = await page.evaluate(() => {
    const out = [];
    for (const t of document.querySelectorAll('[data-card-title]')) {
      const range = document.createRange();
      range.selectNodeContents(t);
      if (new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1) out.push(`the card title "${t.textContent}" takes more than one line`);
    }
    const cards = [...document.querySelectorAll('[data-guide-stages] li a')].map((c) => c.getBoundingClientRect());
    for (const top of new Set(cards.map((c) => Math.round(c.top)))) {
      const heights = new Set(cards.filter((c) => Math.round(c.top) === top).map((c) => Math.round(c.height)));
      if (heights.size > 1) out.push(`the cards at ${top} pixels have the heights ${[...heights].join(', ')}`);
    }
    if (new Set(cards.map((c) => Math.round(c.top))).size !== 3) out.push('the cards do not stand in three rows');
    const main = document.querySelector('main'), style = getComputedStyle(main), box = main.getBoundingClientRect();
    const full = box.width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    for (const p of main.querySelectorAll('p')) if (p.getBoundingClientRect().width < full - 1) out.push(`the paragraph "${p.textContent.slice(0, 40)}" is narrower than the content`);
    return out;
  });
  problems.push(...found.map((f) => `/build-your-ai at ${width} pixels: ${f}`));
  await page.close();
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('Build Your AI: sections, nine pages, old addresses and widths pass');
