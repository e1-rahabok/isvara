// The check of the wording folder (R-WORDING-001, 002, 003, 005, 006; T-WORDING-001a, 001b, 002a, 002b, 003a, 005a, 006c).
//
//   node ../../qa/check-wording.mjs             the real folder against the code and the page specs
//   node ../../qa/check-wording.mjs --selftest  the same check on planted copies: each fault must fail with its own message
//
// Reads build/website/wording/*.md, its README.md, requirements/pages/*.md, the calls `wording('<file>', '<entry>')` in the code
// of build/website, and site-logic/wording/moved-pages.json. The workspace's flagged phrases are read from WORKSPACE_DIR (the
// clone of private-cloud-workspace; CI sets it) or from a clone next to this repository; without them that one part reports "not run".
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseWording, placeholdersOf } from '../build/website/site-logic/wording/parse.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SHARED = ['frame', 'common'];
const CALL = /\bwording\(\s*'([a-z0-9-]+)'\s*,\s*'([a-z0-9-]+)'\s*(?:,\s*\{([^}]*)\}\s*)?\)/g;

const lineOf = (text, index) => text.slice(0, index).split('\n').length;

/** The sections of the README: a map from the heading to its lines. */
function sectionsOf(readme) {
  const out = {};
  let key = '';
  for (const line of readme.split('\n')) {
    const h = line.match(/^## (.+)$/);
    if (h) { key = h[1].trim(); out[key] = []; } else if (key) out[key].push(line);
  }
  return out;
}

const namesIn = (lines) => lines.map((l) => (l.match(/^-\s*`([a-z0-9-]+)`/) || [])[1]).filter(Boolean);

/** @param {{ files: Record<string,string>, readme: string, specs: string[], code: { path: string, text: string }[], moved: Record<string,string[]>, flagged: [RegExp,string][] | null }} input */
export function check({ files, readme, specs, code, moved, flagged }) {
  const problems = [];
  const bad = (where, msg) => problems.push(`${where}: ${msg}`);
  const sections = sectionsOf(readme);
  const notMoved = namesIn(sections['Pages not yet moved'] || []);
  const noWording = namesIn(sections['Pages with no wording of their own'] || []);
  const table = (sections['Files'] || []).filter((l) => /^\|\s*[^|]*\|\s*[^|]*\|\s*\[/.test(l)).map((l) => (l.match(/\[([^\]]+\.md)\]\(([^)]+)\)/) || [])[2]).filter(Boolean);
  const status = ((readme.match(/^Move status:\s*(.+)$/m) || [])[1] || '').trim();

  // R-WORDING-001: a file for each page spec, and no stray file.
  for (const spec of specs) {
    if (!(spec in files) && !notMoved.includes(spec) && !noWording.includes(spec)) bad(`requirements/pages/${spec}.md`, 'has no wording file, and is in neither list of the wording README (Pages not yet moved, Pages with no wording of their own)');
  }
  for (const name of Object.keys(files)) {
    if (!SHARED.includes(name) && !specs.includes(name)) bad(`wording/${name}.md`, 'matches no page spec, frame.md or common.md; a stray file is wording nobody can find');
  }
  for (const f of SHARED) if (!(f in files)) bad(`wording/${f}.md`, 'is missing');

  // R-WORDING-005: the table and the folder agree.
  for (const name of Object.keys(files)) if (!table.includes(`${name}.md`)) bad(`wording/README.md`, `has no row in the table of files for ${name}.md`);
  for (const f of table) if (!(f.replace(/\.md$/, '') in files)) bad(`wording/README.md`, `has a row for ${f}, which is not in the folder`);

  // R-WORDING-002: each file parses; collect the entries.
  const entries = new Map(); // "file/entry" -> { value, line }
  for (const [name, text] of Object.entries(files)) {
    const parsed = parseWording(text);
    for (const p of parsed.problems) bad(`wording/${name}.md line ${p.line}${p.entry ? `, entry ${p.entry}` : ''}`, p.message);
    for (const e of parsed.entries) {
      entries.set(`${name}/${e.name}`, { value: e.value, line: e.line });
      if (e.value === '') bad(`wording/${name}.md line ${e.line}, entry ${e.name}`, 'is empty');
      if (flagged) for (const [re, instead] of flagged) if (re.test(e.value)) bad(`wording/${name}.md line ${e.line}, entry ${e.name}`, `holds a flagged phrase (${re.exec(e.value)[0]}); write instead: ${instead}`);
    }
  }

  // R-WORDING-003: every read names a file and an entry that exist, every entry is read, and the placeholders agree.
  const used = new Set();
  for (const { path, text } of code) {
    const calls = [...text.matchAll(/\bwording\(/g)].length;
    const literal = [...text.matchAll(CALL)];
    if (calls !== literal.length) bad(path, `holds ${calls - literal.length} read(s) of the wording that do not name the file and the entry as plain text in the call`);
    for (const m of literal) {
      const [, file, entry, vars] = m;
      const where = `${path} line ${lineOf(text, m.index)}`;
      const found = entries.get(`${file}/${entry}`);
      used.add(`${file}/${entry}`);
      if (!(file in files)) { bad(where, `reads wording/${file}.md, which does not exist`); continue; }
      if (!found) { bad(where, `reads the entry ${entry}, which wording/${file}.md does not hold`); continue; }
      const declared = (vars || '').split(',').map((v) => v.split(':')[0].trim()).filter(Boolean);
      const inValue = placeholdersOf(found.value);
      for (const d of declared) if (!inValue.includes(d)) bad(where, `declares {${d}}, which the value of ${file}/${entry} lacks`);
      for (const v of inValue) if (!declared.includes(v)) bad(where, `the value of ${file}/${entry} holds {${v}}, which this read does not declare`);
    }
  }
  for (const [key, e] of entries) if (!used.has(key)) bad(`wording/${key.split('/')[0]}.md line ${e.line}, entry ${key.split('/')[1]}`, 'is read by no code');

  // R-WORDING-004 and 006: the list of moved pages.
  for (const page of Object.keys(moved)) {
    if (page === '_') continue;
    if (!(page in files)) bad('site-logic/wording/moved-pages.json', `lists ${page}, which has no wording file`);
    if (notMoved.includes(page)) bad('wording/README.md', `lists ${page} under Pages not yet moved, and moved-pages.json lists it as moved`);
  }
  if (status === 'done') {
    if (notMoved.length) bad('wording/README.md', `says the move is done and still lists ${notMoved.join(', ')} under Pages not yet moved`);
  } else if (status !== 'in progress') bad('wording/README.md', 'needs a line "Move status: in progress" or "Move status: done"');
  return problems;
}

// ---- reading the real repository ----
function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    if (['node_modules', '.next', '.tmp'].includes(n)) continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out); else if (/\.(tsx?|mjs)$/.test(n)) out.push(p);
  }
  return out;
}

function flaggedPhrases(dir) {
  const path = join(dir, 'writing', 'flagged-phrases.yaml');
  if (!existsSync(path)) return null;
  const out = [];
  let inList = false;
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    if (/^flagged_phrases:/.test(line)) { inList = true; continue; }
    if (inList && /^\S/.test(line)) break;
    const m = line.match(/^\s+'((?:[^']|'')*)':\s*'((?:[^']|'')*)'\s*$/);
    if (!m) continue;
    let src = m[1].replace(/''/g, "'");
    let flags = '';
    if (src.startsWith('(?i)')) { src = src.slice(4); flags = 'i'; }
    try { out.push([new RegExp(src, flags), m[2].replace(/''/g, "'")]); } catch { /* a Python-only pattern: the workspace's tools/style.py checks it */ }
  }
  return out;
}

function readRepo() {
  const wdir = join(ROOT, 'build/website/wording');
  const files = {};
  for (const n of readdirSync(wdir)) if (n.endsWith('.md') && n !== 'README.md') files[n.replace(/\.md$/, '')] = readFileSync(join(wdir, n), 'utf8');
  const specs = readdirSync(join(ROOT, 'requirements/pages')).filter((n) => n.endsWith('.md') && n !== 'README.md').map((n) => n.replace(/\.md$/, ''));
  const site = join(ROOT, 'build/website');
  const code = ['app', 'user-interface', 'site-logic'].flatMap((d) => walk(join(site, d)))
    .filter((p) => !p.includes(join('site-logic', 'wording') + '/'))
    .map((p) => ({ path: relative(ROOT, p), text: readFileSync(p, 'utf8') }));
  const moved = JSON.parse(readFileSync(join(site, 'site-logic/wording/moved-pages.json'), 'utf8'));
  const wsDir = process.env.WORKSPACE_DIR || join(ROOT, '..', 'private-cloud-workspace');
  return { files, readme: readFileSync(join(wdir, 'README.md'), 'utf8'), specs, code, moved, flagged: flaggedPhrases(wsDir) };
}

// ---- the self-test: each planted copy must fail with its own message ----
function selftest() {
  const home = '# Home\n\nAddress: `/`.\n\n## title\n<!-- Shown: the title -->\nA title\n\n## count\n<!-- Shown: a count -->\nThere are {n} items\n\n## manual\n<!-- Shown: Long text. a page -->\nRun `vCommunity_<version>.pak`, then:\n\n```\nserver {\n  listen 443;\n}\n```\n';
  const readme = '# Wording\n\nMove status: in progress\n\n## Files\n\n| Page | Address | File |\n| --- | --- | --- |\n| Home | `/` | [home.md](home.md) |\n| Frame | every page | [frame.md](frame.md) |\n| Common | several pages | [common.md](common.md) |\n\n## Pages not yet moved\n\n- `about`\n\n## Pages with no wording of their own\n\n- `fleet`: shown only to the author\n';
  const good = () => ({
    files: { home, frame: '# Frame\n\nNo entries yet.\n', common: '# Common\n\nNo entries yet.\n' },
    readme, specs: ['home', 'about', 'fleet'],
    code: [{ path: 'build/website/app/page.tsx', text: "wording('home', 'title'); wording('home', 'count', { n: 3 }); wording('home', 'manual');" }],
    moved: { home: ['x.tsx'] }, flagged: [[/\bseamless\b/i, 'drop it']],
  });
  const cases = [
    ['a page spec with neither a file nor a row (T-WORDING-001a)', (c) => { c.specs.push('newpage'); }, 'requirements/pages/newpage.md'],
    ['a stray file (T-WORDING-001b)', (c) => { c.files.stray = home; c.readme += '| Stray | none | [stray.md](stray.md) |\n'; }, 'matches no page spec'],
    ['a duplicate entry name (T-WORDING-002a)', (c) => { c.files.home += '\n## title\n<!-- Shown: again -->\nTwice\n'; }, 'used twice'],
    ['a capital letter in an entry name (T-WORDING-002a)', (c) => { c.files.home += '\n## Title2\n<!-- Shown: x -->\nx\n'; }, 'lowercase'],
    ['an entry with no Shown comment (T-WORDING-002a)', (c) => { c.files.home += '\n## bare\nbare text\n'; c.code[0].text += " wording('home', 'bare');"; }, 'no "<!-- Shown'],
    ['a comment that never ends (T-WORDING-002a)', (c) => { c.files.home += '\n## open\n<!-- Shown: x -->\n<!-- never closed\nvalue\n'; c.code[0].text += " wording('home', 'open');"; }, 'never ends'],
    ['a tag in a value (T-WORDING-002a)', (c) => { c.files.home = c.files.home.replace('A title', 'A <b>title</b>'); }, 'holds a tag'],
    ['a tag outside a code mark in a long-prose value (T-WORDING-002c)', (c) => { c.files.home = c.files.home.replace('then:', 'then <b>stop</b>:'); }, 'holds a tag outside a code mark'],
    ['a tag in a plain value even inside a code mark (T-WORDING-002c)', (c) => { c.files.home = c.files.home.replace('A title', 'Run `<version>`'); }, 'holds a tag'],
    ['a placeholder the read does not declare (T-WORDING-002b)', (c) => { c.code[0].text = "wording('home', 'title'); wording('home', 'count'); wording('home', 'manual');"; }, 'holds {n}'],
    ['a declared placeholder the value lacks (T-WORDING-002b)', (c) => { c.code[0].text = "wording('home', 'title', { z: 1 }); wording('home', 'count', { n: 3 }); wording('home', 'manual');"; }, 'lacks'],
    ['an empty entry (T-WORDING-003a)', (c) => { c.files.home = c.files.home.replace('A title', ''); }, 'is empty'],
    ['an entry no code reads (T-WORDING-003a)', (c) => { c.code[0].text = "wording('home', 'count', { n: 3 }); wording('home', 'manual');"; }, 'is read by no code'],
    ['a read of a name no file holds (T-WORDING-003a)', (c) => { c.code[0].text += " wording('home', 'missing');"; }, 'does not hold'],
    ['a read of a file that does not exist (T-WORDING-003a)', (c) => { c.code[0].text += " wording('nofile', 'x');"; }, 'does not exist'],
    ['a read that does not name the entry as plain text (T-WORDING-003a)', (c) => { c.code[0].text += ' wording(file, name);'; }, 'plain text'],
    ['a flagged phrase in a value (T-WORDING-003a)', (c) => { c.files.home = c.files.home.replace('A title', 'A seamless title'); }, 'flagged phrase'],
    ['a file with no row in the table (T-WORDING-005a)', (c) => { c.readme = c.readme.replace('| Common | several pages | [common.md](common.md) |\n', ''); }, 'no row in the table'],
    ['a row with no file (T-WORDING-005a)', (c) => { c.readme = c.readme.replace('## Pages not', '| Ghost | none | [ghost.md](ghost.md) |\n\n## Pages not'); }, 'not in the folder'],
    ['a moved page listed as not yet moved (T-WORDING-006c)', (c) => { c.readme = c.readme.replace('- `about`', '- `about`\n- `home`'); }, 'moved-pages.json lists it'],
    ['a finished move that still lists a page (T-WORDING-006c)', (c) => { c.readme = c.readme.replace('in progress', 'done'); }, 'the move is done'],
  ];
  let failed = 0;
  const base = check(good());
  if (base.length) { console.log('check:wording selftest: the planted base copy must pass and fails with:\n  ' + base.join('\n  ')); failed++; }
  for (const [name, change, expected] of cases) {
    const c = good();
    change(c);
    const problems = check(c);
    if (!problems.some((p) => p.includes(expected))) { console.log(`check:wording selftest: ${name} did not fail with "${expected}"; got: ${problems.join(' | ') || 'no problem'}`); failed++; }
  }
  if (failed) process.exit(1);
  console.log(`check:wording selftest: the base copy passes and each of ${cases.length} planted copies fails with its own message`);
}

if (process.argv.includes('--selftest')) selftest();
else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const input = readRepo();
  const problems = check(input);
  const { readme, files } = input;
  const notMoved = namesIn(sectionsOf(readme)['Pages not yet moved'] || []);
  console.log(`check:wording: ${Object.keys(files).length} files, ${notMoved.length} pages not yet moved${notMoved.length ? ` (${notMoved.join(', ')})` : ''}`);
  if (!input.flagged) console.log('check:wording: not run: the flagged phrases of the workspace (set WORKSPACE_DIR to a clone of private-cloud-workspace)');
  if (problems.length) { console.log(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1); }
  console.log('check:wording: ok');
}
