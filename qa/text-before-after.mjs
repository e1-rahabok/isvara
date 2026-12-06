// T-WORDING-006a (R-WORDING-006): the visible text of a page before and after its wording moves is the same.
//   node qa/text-before-after.mjs capture <url> <out.json>     the visible text at 1,280 and at 375 pixels, as a first visit
//   node qa/text-before-after.mjs compare <before.json> <after.json>   lists each line that differs, with its width; exit 1 if any
//   node qa/text-before-after.mjs --selftest                    a planted changed word is listed with its page
// CHROME_PATH names a Chrome for Playwright.
import { readFileSync, writeFileSync } from 'node:fs';
import { req } from './lib/website-modules.mjs';

const WIDTHS = [1280, 375];

export function compare(before, after) {
  const out = [];
  for (const w of WIDTHS) {
    const a = before[w] || [], b = after[w] || [];
    // The same words in the same order are the same text, however the page splits them into nodes.
    if (a.join(' ') === b.join(' ')) continue;
    const only = (x, y) => x.filter((line) => !y.includes(line));
    for (const line of only(a, b)) out.push(`at ${w} px, only before: ${line}`);
    for (const line of only(b, a)) out.push(`at ${w} px, only after: ${line}`);
  }
  return out;
}

async function capture(url, file) {
  const { chromium } = req('playwright-core');
  const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH;
  const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] });
  const result = { url };
  try {
    for (const w of WIDTHS) {
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
      const page = await ctx.newPage();
      await page.goto(url, { waitUntil: 'networkidle' });
      result[w] = await page.evaluate(() => {
        const lines = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const el = n.parentElement;
          if (!el || ['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(el.tagName)) continue;
          const box = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden' || (box.width === 0 && box.height === 0)) continue;
          const t = n.textContent.replace(/\s+/g, ' ').trim();
          if (t) lines.push(t);
        }
        // Attributes a visitor reads or hears: placeholders and accessible labels.
        for (const el of document.querySelectorAll('[placeholder],[aria-label]')) {
          const box = el.getBoundingClientRect();
          if (box.width === 0 && box.height === 0) continue;
          for (const a of ['placeholder', 'aria-label']) if (el.getAttribute(a)) lines.push(`[${a}] ${el.getAttribute(a)}`);
        }
        return lines;
      });
      await ctx.close();
    }
  } finally { await browser.close(); }
  writeFileSync(file, JSON.stringify(result, null, 1));
  console.log(`text-before-after: ${url}: ${WIDTHS.map((w) => `${result[w].length} lines at ${w} px`).join(', ')} written to ${file}`);
}

const [mode, a, b] = process.argv.slice(2);
if (mode === '--selftest') {
  const base = { 1280: ['A title', 'Ask'], 375: ['A title'] };
  const same = compare(base, JSON.parse(JSON.stringify(base)));
  const changed = compare(base, { 1280: ['A titel', 'Ask'], 375: ['A title'] });
  if (same.length || changed.length !== 2 || !changed[0].includes('1280')) { console.log('text-before-after selftest failed', same, changed); process.exit(1); }
  console.log('text-before-after selftest: equal pages list nothing; a planted changed word is listed with its width');
} else if (mode === 'capture') await capture(a, b);
else if (mode === 'compare') {
  const d = compare(JSON.parse(readFileSync(a, 'utf8')), JSON.parse(readFileSync(b, 'utf8')));
  if (d.length) { console.log(d.join('\n')); process.exit(1); }
  console.log('text-before-after: the visible text is the same before and after');
} else { console.log('usage: capture <url> <out.json> | compare <before.json> <after.json> | --selftest'); process.exit(2); }
