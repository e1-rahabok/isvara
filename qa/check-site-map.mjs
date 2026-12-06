// Fails when requirements/site-map.md and the pages on disk disagree (R-SITE-015, T-SITE-015a, T-SITE-015b),
// and when a page on disk has no page spec in requirements/pages (R-SITE-023, T-SITE-023a, T-SITE-023b).
//
//   node ../../qa/check-site-map.mjs             the map against build/website/app, and against the requirement files
//   node ../../qa/check-site-map.mjs --selftest  the same check on changed copies: each change must make it fail
//
// A page is a `page.tsx` under build/website/app. Its address drops the route groups (a folder name
// in round brackets) and turns a segment in square brackets into `*`. The map's rows are the table
// rows that start with an address in backticks; an address segment in pointy brackets is also `*`.
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const STATUSES = ['live', 'parallel only', 'planned'];
const BUILT_IN = /^(M\d+(\.\d+)?|after release 1\.0)$/;

const normalise = (address) => {
  const path = address.split(/[?#]/)[0].replace(/\/+$/, '');
  return (path === '' ? '/' : path).split('/').map((s) => (/^[<[].*[>\]]$/.test(s) ? '*' : s)).join('/');
};

export function routesOnDisk(files) {
  return files
    .filter((f) => /^build\/website\/app\/.*page\.tsx$/.test(f))
    .map((f) => f.replace(/^build\/website\/app\//, '').replace(/page\.tsx$/, ''))
    .map((p) => p.split('/').filter((s) => s && !/^\(.*\)$/.test(s)).map((s) => (/^\[.*\]$/.test(s) ? '*' : s)).join('/'))
    .map((p) => '/' + p);
}

export function rowsOfMap(text) {
  return text.split('\n').filter((l) => /^\|\s*`\//.test(l)).map((l) => {
    const cells = l.split('|').slice(1, -1).map((c) => c.trim());
    const [status = '', builtIn = ''] = (cells[2] || '').split(/,\s*/);
    return { address: cells[0].replace(/^`|`$/g, ''), page: cells[1], who: (cells[1].match(/ For: ([^.]+)\.$/) || [])[1] || '', status, builtIn, reqs: cells[3] || '' };
  });
}

export function check(mapText, disk, requirementIds) {
  const problems = [];
  const rows = rowsOfMap(mapText);
  if (rows.length === 0) problems.push('the site map has no table row');
  const seen = new Map();
  for (const r of rows) {
    const key = normalise(r.address);
    if (seen.has(key)) problems.push(`${r.address} is listed twice (also as ${seen.get(key)})`);
    seen.set(key, r.address);
    if (!STATUSES.includes(r.status)) problems.push(`${r.address}: status "${r.status}" is none of ${STATUSES.join(', ')}`);
    if (!BUILT_IN.test(r.builtIn)) problems.push(`${r.address}: "Built in" is "${r.builtIn}", not a milestone such as M4 or "after release 1.0"`);
    if (!r.who) problems.push(`${r.address}: the page cell does not end with "For: <visitor>."`);
    const ids = r.reqs.match(/R-[A-Z]+-\d+/g) || [];
    if (ids.length === 0) problems.push(`${r.address}: no requirement ID`);
    for (const id of ids) if (!requirementIds.has(id)) problems.push(`${r.address}: ${id} is in no requirement file`);
    const onDisk = disk.includes(key);
    if ((r.status === 'live' || r.status === 'parallel only') && !onDisk) problems.push(`${r.address} is marked ${r.status} and has no page on disk`);
    if (r.status === 'planned' && onDisk) problems.push(`${r.address} is marked planned and has a page on disk`);
  }
  for (const route of disk) if (!seen.has(route)) problems.push(`${route} is a page on disk and is not in the site map`);
  return problems;
}

// A page spec has these headings, in this order (R-SITE-023). The README of requirements/pages lists one row
// for each page; its section "Not covered" names, in backticks, the addresses that need no spec.
const SPEC_HEADINGS = ['## Purpose', '## Sections, in order', '## Actions of the visitor', '## Source of the content'];

export function coverageOf(readmeText) {
  const [table, notCovered = ''] = readmeText.split(/^## Not covered$/m);
  const rows = table.split('\n').filter((l) => /^\|\s*[^|]*\|\s*`\//.test(l)).map((l) => {
    const cells = l.split('|').slice(1, -1).map((c) => c.trim());
    return { address: cells[1].replace(/^`|`$/g, ''), file: (cells[2].match(/\(([^)]+\.md)\)/) || [])[1] || '' };
  });
  const exempt = [...notCovered.matchAll(/`(\/[^`]*)`/g)].map((m) => normalise(m[1]));
  return { rows, exempt };
}

export function checkSpecs(disk, readmeText, readSpec) {
  const problems = [];
  const { rows, exempt } = coverageOf(readmeText);
  const covered = new Map();
  for (const r of rows) {
    covered.set(normalise(r.address), r);
    const text = r.file ? readSpec(r.file) : null;
    if (text === null) { problems.push(`${r.address}: its page spec ${r.file || '(none named)'} does not exist`); continue; }
    let from = -1;
    for (const h of SPEC_HEADINGS) {
      const at = text.indexOf(`\n${h}\n`);
      if (at <= from) problems.push(`${r.file}: heading "${h}" is missing or out of order`);
      else from = at;
    }
    if (!text.includes(`- Address: \`${r.address}\``)) problems.push(`${r.file}: its "Address:" line is not ${r.address}`);
    // R-WORDING-005: the Source of the content names the page's wording file, or says the page has none of its own.
    const source = (text.split('\n## Source of the content\n')[1] || '').split('\n## ')[0];
    if (!source.includes(`wording/${r.file}`) && !source.includes('no wording of its own')) problems.push(`${r.file}: its Source of the content names no wording file (wording/${r.file}) and does not say the page has no wording of its own`);
  }
  for (const route of disk) {
    if (!covered.has(route) && !exempt.includes(route)) problems.push(`${route} is a page on disk and has no page spec in requirements/pages`);
  }
  return problems;
}

function load() {
  const files = execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
  const mapText = readFileSync(join(ROOT, 'requirements', 'site-map.md'), 'utf8');
  const ids = new Set();
  for (const f of files.filter((x) => /^requirements\/[^/]*\.md$/.test(x))) {
    for (const m of readFileSync(join(ROOT, f), 'utf8').matchAll(/^### (R-[A-Z]+-\d+) /gm)) ids.add(m[1]);
  }
  const readme = readFileSync(join(ROOT, 'requirements', 'pages', 'README.md'), 'utf8');
  const readSpec = (f) => { const p = join(ROOT, 'requirements', 'pages', f); return existsSync(p) ? readFileSync(p, 'utf8') : null; };
  return { mapText, disk: routesOnDisk(files), ids, readme, readSpec };
}

const { mapText, disk, ids, readme, readSpec } = load();
const problems = [...check(mapText, disk, ids), ...checkSpecs(disk, readme, readSpec)];
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
const n = rowsOfMap(mapText).length;
console.log(`site map matches the pages: ${n} rows, ${disk.length} pages on disk`);

if (process.argv.includes('--selftest')) {
  // Each changed copy must fail, or the check would pass on a map that has drifted from the pages.
  const rows = rowsOfMap(mapText);
  const live = rows.find((r) => r.status === 'live');
  const planned = rows.find((r) => r.status === 'planned');
  const lines = mapText.split('\n');
  const cases = {
    'a page on disk with no row': () => check(mapText, [...disk, '/brand-new-page'], ids),
    'a live row whose page is gone': () => check(mapText, disk.filter((d) => d !== normalise(live.address)), ids),
    'a planned row whose page exists': () => check(mapText, [...disk, normalise(planned.address)], ids),
    'a row deleted': () => check(lines.filter((l) => !l.startsWith(`| \`${live.address}\``)).join('\n'), disk, ids),
    'a status that is none of the three': () => check(mapText.replace(`| ${live.status}, ${live.builtIn} |`, '| soon, M1 |'), disk, ids),
    'a page on disk with no page spec': () => checkSpecs([...disk, '/brand-new-page'], readme, readSpec),
    'a page spec file that is gone': () => checkSpecs(disk, readme, (f) => (f === coverageOf(readme).rows[0].file ? null : readSpec(f))),
    'a page spec without its Purpose heading': () => checkSpecs(disk, readme, (f) => (readSpec(f) || '').replace('\n## Purpose\n', '\n## Aim\n')),
    'a page spec whose Source of the content names no wording file': () => checkSpecs(disk, readme, (f) => (readSpec(f) || '').replace(/wording\/[a-z0-9-]+\.md/g, 'words')),
    'a page spec with the wrong address': () => checkSpecs(disk, readme, (f) => (readSpec(f) || '').replace('- Address: `', '- Address: `/x')),
    'a requirement that does not exist': () => check(mapText.replace(live.reqs.match(/R-[A-Z]+-\d+/)[0], 'R-NOPE-999'), disk, ids),
  };
  let bad = 0;
  for (const [name, run] of Object.entries(cases)) {
    const found = run().length > 0;
    console.log(`${found ? 'fails, as it must' : 'PASSES, and must fail'}: ${name}`);
    if (!found) bad++;
  }
  if (bad) process.exit(1);
}
