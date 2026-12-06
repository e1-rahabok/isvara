// T-CONTENT-030c (R-CONTENT-030): each fact of the infographic "How Isvara works" names a source file and the text that file must
// hold. The check reads the files of this repository, and the files of Agent E2 and of the workspace at the commits that isvara's
// pins name, and fails and names the fact when a text is missing. It also checks the arrows of the drawing against the arrows of the
// facts, and the licence of each product against THIRD-PARTY-NOTICES.md. A planted fact with a wrong text must fail.
//
//   node ../../qa/check-architecture.mjs        AGENT_E2_DIR and WORKSPACE_DIR name the clones (default: the folders next to this repository)
//   node ../../qa/check-architecture.mjs --selftest
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARROWS, PRODUCTS } from '../build/website/site-logic/infographics/architecture.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = join(ROOT, 'build/website');
const read = (p) => readFileSync(p, 'utf8');
const norm = (t) => t.replace(/\s+/g, ' ');

/** Where each repository is, and at which commit it is read (null: the working tree). */
function repos() {
  const next = (name) => join(ROOT, '..', name);
  return {
    isvara: { dir: ROOT, commit: null },
    'agent-e2': { dir: process.env.AGENT_E2_DIR || next('agent-e2'), commit: JSON.parse(read(join(SITE, 'book/export-pin.json'))).agent_e2_commit },
    workspace: { dir: process.env.WORKSPACE_DIR || next('private-cloud-workspace'), commit: JSON.parse(read(join(SITE, 'book/tutorial/pin.json'))).commit },
    'private-cloud-manager': { dir: next('private-cloud-manager'), commit: null, optional: true },
    'PCM-Adapter': { dir: next('PCM-Adapter'), commit: null, optional: true },
  };
}

/** The text of a source, or null when the repository is not there, or undefined when the file is not. */
function open(repo, path) {
  if (!repo || !existsSync(repo.dir)) return null;
  if (repo.commit && existsSync(join(repo.dir, '.git'))) {
    try { return execFileSync('git', ['-C', repo.dir, 'show', `${repo.commit}:${path}`], { maxBuffer: 1 << 27, stdio: ['ignore', 'pipe', 'ignore'] }).toString(); } catch { /* a folder? */ }
    try { return execFileSync('git', ['-C', repo.dir, 'ls-tree', repo.commit, path.replace(/\/$/, '')], { stdio: ['ignore', 'pipe', 'ignore'] }).toString() ? '' : undefined; } catch { return undefined; }
  }
  const p = join(repo.dir, path);
  if (!existsSync(p)) return undefined;
  return statSync(p).isDirectory() ? '' : read(p);
}

/** The problems of a set of facts against the repositories; `skipped` lists the sources that could not be read. */
export function checkFacts(data, where, skipped = []) {
  const problems = [];
  const sources = [
    ...data.facts.flatMap((f) => f.sources.map((s) => [f.id, s])),
    ...data.off.flatMap((f) => f.sources.map((s) => [f.id, s])),
    ...(data.extra ?? []).map((s) => ['extra', s]),
  ];
  for (const [id, s] of sources) {
    const repo = where[s.repo];
    if (!repo) { problems.push(`${id}: names the repository ${s.repo}, which this check does not know`); continue; }
    const text = open(repo, s.path);
    if (text === null) {
      if (repo.optional) { skipped.push(`${id}: ${s.repo}`); continue; }
      problems.push(`${id}: cannot read ${s.repo}; set ${s.repo === 'agent-e2' ? 'AGENT_E2_DIR' : 'WORKSPACE_DIR'} to a clone`);
      continue;
    }
    if (text === undefined) { problems.push(`${id}: ${s.repo}:${s.path} does not exist${repo.commit ? ` at ${repo.commit.slice(0, 7)}` : ''}`); continue; }
    const flat = norm(text);
    for (const inc of s.includes ?? []) if (!flat.includes(norm(inc))) problems.push(`${id}: ${s.repo}:${s.path} no longer holds "${inc}"`);
  }
  return problems;
}

/** The drawing's arrows against the arrows of the facts, and the facts each arrow names. */
export function checkArrows(data) {
  const problems = [];
  const ids = new Set(data.facts.map((f) => f.id));
  if (data.arrows.length !== ARROWS.length) problems.push(`the facts hold ${data.arrows.length} arrows and the drawing ${ARROWS.length}`);
  for (const a of ARROWS) {
    const row = data.arrows.find((x) => x.id === a.id);
    if (!row) { problems.push(`${a.id}: the drawing has an arrow that the facts lack`); continue; }
    if ((row.gate ?? null) !== (a.gate ?? null)) problems.push(`${a.id}: the gate is ${row.gate ?? 'none'} in the facts and ${a.gate ?? 'none'} in the drawing`);
    if (!row.facts.length) problems.push(`${a.id}: names no fact`);
    for (const f of row.facts) if (!ids.has(f)) problems.push(`${a.id}: names the fact ${f}, which the facts lack`);
  }
  const n = (g) => ARROWS.filter((a) => !a.gate || g.includes(a.gate)).length;
  if ([n([]), n(['store']), n(['answer']), n(['answer', 'store'])].join() !== '12,13,15,16') problems.push(`the arrows number ${[n([]), n(['store']), n(['answer']), n(['answer', 'store'])].join(', ')}, not 12, 13, 15, 16`);
  return problems;
}

/** The licence of each product against the notices file. */
export function checkLicences(notices) {
  const problems = [];
  const flat = norm(notices);
  for (const [id, p] of Object.entries(PRODUCTS)) {
    if (p.notice) {
      const row = notices.split('\n').find((l) => l.startsWith('|') && l.includes(p.notice));
      if (!row) problems.push(`${id}: THIRD-PARTY-NOTICES.md has no row for ${p.notice}`);
      else if (p.licence !== 'service' && !row.includes(p.licence)) problems.push(`${id}: the notices give "${row}", the drawing says ${p.licence}`);
    } else if (p.licence && p.licence !== 'service') problems.push(`${id}: has the licence ${p.licence} and no row of the notices`);
  }
  if (!flat.includes('Vercel')) problems.push('THIRD-PARTY-NOTICES.md does not name Vercel');
  return problems;
}

function selftest() {
  const data = JSON.parse(read(join(SITE, 'site-logic/infographics/architectureFacts.json')));
  const where = repos();
  let bad = 0;
  const plant = (name, change, expect) => {
    const copy = JSON.parse(JSON.stringify(data));
    change(copy);
    const got = checkFacts(copy, where).concat(checkArrows(copy));
    if (!got.some((p) => p.includes(expect))) { console.error(`selftest: ${name} did not fail with "${expect}": ${got.join(' | ') || 'no problem'}`); bad++; }
  };
  plant('a wrong text', (d) => { d.facts[0].sources[0].includes = ['a sentence that file never held']; }, 'F01: isvara:CLAUDE-PROJECT.md no longer holds');
  plant('a missing file', (d) => { d.facts[4].sources[0].path = 'no/such/file.md'; }, 'F05');
  plant('an arrow naming a fact that is not there', (d) => { d.arrows[0].facts = ['F99']; }, 'A01: names the fact F99');
  plant('an arrow the drawing lacks', (d) => { d.arrows.pop(); }, 'arrows');
  if (bad) process.exit(1);
  console.log('check:architecture selftest: each planted fault fails and names its fact');
}

if (process.argv.includes('--selftest')) selftest();
else {
  const data = JSON.parse(read(join(SITE, 'site-logic/infographics/architectureFacts.json')));
  const skipped = [];
  const problems = [...checkFacts(data, repos(), skipped), ...checkArrows(data), ...checkLicences(read(join(ROOT, 'THIRD-PARTY-NOTICES.md')))];
  if (data.facts.length !== 53) problems.push(`the facts hold ${data.facts.length} rows, not 53`);
  if (skipped.length) console.log(`check:architecture: not read (repository not cloned): ${skipped.join('; ')}`);
  if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1); }
  console.log(`check:architecture: ${data.facts.length} facts, ${data.arrows.length} arrows and ${Object.keys(PRODUCTS).length} products agree with their sources`);
}
