// R-PERF-002, T-PERF-002a and T-PERF-002b: the first load of a page of the Book is small. Reads the build output (.next): for each page of
// requirements/site-map.md that the build made as HTML, the scripts the page tags load at first (those a modern browser fetches, so not
// `nomodule`) and its stylesheets, compressed as a server sends them; a page over its limit fails the check and names the page and the file.
//   node ../../qa/check-bundle-size.mjs            the real build
//   node ../../qa/check-bundle-size.mjs --fixtures the check on a planted 400 kB script (T-PERF-002b), which must fail
// Limits: 170 kB of script, 50 kB of stylesheet (R-PERF-002). They bind the pages whose milestone is M4 or earlier (the Book, its courses,
// notes and drawings); the pages of later milestones are rebuilt in them, are listed with their sizes and do not fail the check yet.
import { gzipSync } from 'node:zlib';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';

export const LIMITS = { scriptKb: 170, styleKb: 50 };

/** The pages of the site map: { address, milestone } (a number such as 4 or 3.6, or null when it is "after release 1.0"). */
export function pagesOfSiteMap(md) {
  const out = [];
  for (const line of md.split('\n')) {
    const m = /^\|\s*`(\/[^`]*)`\s*\|.*\|\s*([a-z ]+),\s*(M[\d.]+|after release 1\.0)\s*\|/.exec(line);
    if (!m) continue;
    out.push({ address: m[1], milestone: /^M/.test(m[3]) ? Number(m[3].slice(1)) : null });
  }
  return out;
}

const patternOf = (address) => new RegExp('^' + address.split('/').map((seg) => (/^<.*>$/.test(seg) ? '[^/]+' : seg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))).join('/') + '$');

function htmlFiles(dir, base = dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) htmlFiles(p, base, out);
    else if (name.endsWith('.html')) out.push({ route: '/' + p.slice(base.length + 1).replace(/\.html$/, '').replace(/\/index$/, ''), file: p });
  }
  return out;
}

const gz = new Map();
const gzKb = (file) => {
  if (!gz.has(file)) gz.set(file, gzipSync(readFileSync(file)).length / 1024);
  return gz.get(file);
};

/** What a page's HTML loads at first: { scripts, styles } as [{ file, kb }]. */
export function loadsOf(html, buildDir) {
  const scripts = [], styles = [];
  for (const tag of html.match(/<script\b[^>]*>/g) ?? []) {
    const src = /\bsrc="(\/_next\/[^"]+)"/.exec(tag)?.[1];
    if (!src || /\bnoModule\b|\bnomodule\b/i.test(tag)) continue;
    const file = join(buildDir, src.replace(/^\/_next\//, ''));
    if (existsSync(file)) scripts.push({ file: src, kb: gzKb(file) });
  }
  for (const tag of html.match(/<link\b[^>]*>/g) ?? []) {
    const href = /\bhref="(\/_next\/[^"]+\.css)"/.exec(tag)?.[1];
    if (!href || !/rel="stylesheet"/.test(tag)) continue;
    const file = join(buildDir, href.replace(/^\/_next\//, ''));
    if (existsSync(file)) styles.push({ file: href, kb: gzKb(file) });
  }
  const uniq = (l) => [...new Map(l.map((x) => [x.file, x])).values()];
  return { scripts: uniq(scripts), styles: uniq(styles) };
}

/**
 * @returns {{ rows: object[], failures: string[] }} one row per page address of the site map, the largest prerendered page of it.
 */
export function checkBundles({ buildDir, siteMap, limits = LIMITS, binds = 4 }) {
  const htmls = htmlFiles(join(buildDir, 'server', 'app'));
  const rows = [], failures = [];
  for (const pg of pagesOfSiteMap(siteMap)) {
    const re = patternOf(pg.address);
    const mine = htmls.filter((h) => re.test(h.route));
    if (!mine.length) continue;
    let worst;
    for (const h of mine) {
      const l = loadsOf(readFileSync(h.file, 'utf8'), buildDir);
      const js = l.scripts.reduce((a, s) => a + s.kb, 0), css = l.styles.reduce((a, s) => a + s.kb, 0);
      if (!worst || js > worst.js) worst = { route: h.route, js, css, scripts: l.scripts, styles: l.styles };
    }
    const bound = pg.milestone !== null && pg.milestone <= binds;
    const row = { address: pg.address, route: worst.route, scriptKb: worst.js, styleKb: worst.css, bound, top: [...worst.scripts].sort((a, b) => b.kb - a.kb).slice(0, 5) };
    rows.push(row);
    if (bound && worst.js > limits.scriptKb) failures.push(`${worst.route}: ${worst.js.toFixed(0)} kB of script, over ${limits.scriptKb} kB; largest: ${row.top[0]?.file} (${row.top[0]?.kb.toFixed(0)} kB)`);
    if (bound && worst.css > limits.styleKb) failures.push(`${worst.route}: ${worst.css.toFixed(0)} kB of stylesheet, over ${limits.styleKb} kB; largest: ${[...worst.styles].sort((a, b) => b.kb - a.kb)[0]?.file}`);
  }
  return { rows, failures };
}

function planted() {
  const dir = mkdtempSync(join(tmpdir(), 'bundle-'));
  mkdirSync(join(dir, 'server', 'app', 'read', 'part-3'), { recursive: true });
  mkdirSync(join(dir, 'static', 'chunks'), { recursive: true });
  writeFileSync(join(dir, 'static', 'chunks', 'small.js'), 'console.log(1)');
  writeFileSync(join(dir, 'static', 'chunks', 'planted-400kb.js'), randomBytes(400 * 1024)); // does not compress
  const page = (...srcs) => `<html><head>${srcs.map((s) => `<script src="/_next/static/chunks/${s}" async></script>`).join('')}<script src="/_next/static/chunks/planted-400kb.js" nomodule></script></head></html>`;
  writeFileSync(join(dir, 'server', 'app', 'read', 'part-3', 'cpu.html'), page('small.js', 'planted-400kb.js'));
  writeFileSync(join(dir, 'server', 'app', 'read', 'part-3', 'memory.html'), page('small.js'));
  return dir;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const siteMap = readFileSync(new URL('../requirements/site-map.md', import.meta.url), 'utf8');
  if (process.argv.includes('--fixtures')) {
    const dir = planted();
    try {
      const { failures } = checkBundles({ buildDir: dir, siteMap });
      const named = failures.some((f) => f.includes('/read/part-3/cpu') && f.includes('planted-400kb.js'));
      const clean = !failures.some((f) => f.includes('memory'));
      if (!named || !clean) { console.error(`T-PERF-002b: the planted 400 kB script ${named ? 'failed a page that does not load it' : 'did not fail its page by name and file'}:\n${failures.join('\n') || '(no failure)'}`); process.exit(1); }
      console.log('check:bundle-size fixtures: a planted 400 kB script fails the check and names the page and the file; a nomodule script and a small page do not');
    } finally { rmSync(dir, { recursive: true, force: true }); }
  } else {
    const buildDir = new URL('../build/website/.next', import.meta.url).pathname;
    if (!existsSync(join(buildDir, 'server', 'app'))) { console.error('check:bundle-size: no build found; run npm run build first'); process.exit(1); }
    const { rows, failures } = checkBundles({ buildDir, siteMap });
    for (const r of rows) console.log(`${r.bound ? 'bound   ' : 'reported'} ${r.address.padEnd(36)} ${r.scriptKb.toFixed(0).padStart(4)} kB script ${r.styleKb.toFixed(0).padStart(3)} kB style  largest: ${r.top.slice(0, 5).map((s) => `${s.file.split('/').pop()} ${s.kb.toFixed(0)}`).join(', ')}`);
    if (failures.length) { console.error(`\ncheck:bundle-size: ${failures.length} page(s) over the limits (${LIMITS.scriptKb} kB script, ${LIMITS.styleKb} kB style):\n  ${failures.join('\n  ')}`); process.exit(1); }
    console.log(`\ncheck:bundle-size: every page of milestone M4 or earlier is under ${LIMITS.scriptKb} kB of script and ${LIMITS.styleKb} kB of style`);
  }
}
