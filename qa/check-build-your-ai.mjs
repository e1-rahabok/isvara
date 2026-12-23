// Fails when the Build Your AI section differs from its source (R-CONTENT-033, T-CONTENT-033b, T-CONTENT-033e).
//
//   node ../../qa/check-build-your-ai.mjs             run from build/website: the copied files against book/build-your-ai/pin.json,
//                                                     each chapter against the length rules, the result table against its report
//   node ../../qa/check-build-your-ai.mjs --built     also the built pages in .next, run after `next build`
//   node ../../qa/check-build-your-ai.mjs --selftest  the same checks on planted copies: each fault must fail
//
// The result table is compared with Agent E2's report when AGENT_E2_DIR names a clone of agent-e2 (CI sets it).
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { chapterSlug, checkChapter } from '../build/website/site-logic/build-your-ai/rules.mjs';
import { parseFinal } from '../build/website/scripts/take-benchmark.mjs';

const sha = (b) => createHash('sha256').update(b).digest('hex');

/** The pin against the copied files, and each chapter against the rules. `site` maps a workspace path to its text or bytes. */
export function checkSection({ pin, site }) {
  const problems = [];
  for (const f of Object.keys(pin)) {
    if (!(f in site)) problems.push(`the site lacks ${f}, which the pin has`);
    else if (sha(site[f]) !== pin[f]) problems.push(`${f} differs from the pin`);
  }
  for (const f of Object.keys(site)) if (!(f in pin)) problems.push(`the site has ${f}, which the pin lacks`);
  const chapters = Object.keys(site).filter((f) => /\/\d\d-[a-z0-9-]+\.md$/.test(f)).sort();
  if (chapters.length !== 11) problems.push(`${chapters.length} chapters, not 11`);
  for (const f of chapters) problems.push(...checkChapter(f, String(site[f])));
  return problems;
}

/** T-CONTENT-033b: the table of the site equals the report's Final score table. */
export function checkResult({ result, report }) {
  const want = parseFinal(report);
  const problems = [];
  if (want.length !== result.rows.length) problems.push(`the table has ${result.rows.length} rows, the report ${want.length}`);
  want.forEach((w, i) => { if (JSON.stringify(w) !== JSON.stringify(result.rows[i])) problems.push(`row ${i + 1} is ${JSON.stringify(result.rows[i])}, the report has ${JSON.stringify(w)}`); });
  return problems;
}

function readSite() {
  const site = {};
  for (const n of readdirSync('book/build-your-ai')) if (n.endsWith('.md')) site[`tutorial-build-your-ai/${n}`] = readFileSync(join('book/build-your-ai', n), 'utf8');
  for (const n of readdirSync('public/build-your-ai/images')) site[`tutorial-build-your-ai/images/${n}`] = readFileSync(join('public/build-your-ai/images', n));
  return site;
}

function selftest() {
  const pin = { 'tutorial-build-your-ai/01-a.md': '' };
  const good = '# Title\n\n![A picture](images/x.svg)\n\nShort one. Short two.\n';
  const mk = (t) => ({ pin: { 'tutorial-build-your-ai/01-a.md': sha(t) }, site: { 'tutorial-build-your-ai/01-a.md': t } });
  void pin;
  const cases = [
    ['a planted 400-word chapter', checkChapter('c.md', `${good}${'word '.repeat(400)}\n`)],
    ['a planted sentence of 26 words', checkChapter('c.md', `${good}${'word '.repeat(25)}ends.\n`)],
    ['a planted paragraph of 6 sentences', checkChapter('c.md', `${good}\n${'Short one. '.repeat(6)}\n`)],
    ['a chapter with two pictures', checkChapter('c.md', `${good}\n![Second](images/y.svg)\n`)],
    ['a chapter whose text differs from the pin', checkSection({ pin: mk(good).pin, site: { 'tutorial-build-your-ai/01-a.md': `${good}x` } })],
    ['a planted change of one figure', checkResult({ result: { rows: [{ model: 'm', mode: 'baseline', final: 41, margin: 5 }] }, report: '## Final score\n\n| Model | Mode | Final | ± margin |\n|---|---|---|---|\n| m | baseline | **40%** | 5 |\n\n' })],
  ];
  let failed = 0;
  for (const [name, found] of cases) {
    if (found.length === 0) { console.error(`selftest: ${name} did not fail`); failed++; }
  }
  if (checkChapter('c.md', good).length) { console.error('selftest: a good chapter failed'); failed++; }
  console.log(failed ? `selftest: ${failed} fault(s) not caught` : `selftest: ${cases.length} planted faults caught`);
  process.exit(failed ? 1 : 0);
}

if (process.argv.includes('--selftest')) selftest();

const problems = [];
const pin = JSON.parse(readFileSync('book/build-your-ai/pin.json', 'utf8'));
problems.push(...checkSection({ pin: pin.files, site: readSite() }));

const result = JSON.parse(readFileSync('book/build-your-ai/result.json', 'utf8'));
const exportPin = JSON.parse(readFileSync('book/export-pin.json', 'utf8'));
if (result.agent_e2_commit !== exportPin.agent_e2_commit) problems.push(`the result table is from ${result.agent_e2_commit.slice(0, 7)}, the export pin is ${exportPin.agent_e2_commit.slice(0, 7)}`);
if (process.env.AGENT_E2_DIR) {
  const report = execFileSync('git', ['-C', process.env.AGENT_E2_DIR, 'show', `${result.agent_e2_commit}:${result.report}`], { encoding: 'utf8', maxBuffer: 1 << 26 });
  problems.push(...checkResult({ result, report }));
} else console.log('result table not compared with the report: AGENT_E2_DIR is not set');

if (process.argv.includes('--built')) {
  const out = '.next/server/app/build-your-ai';
  for (const f of Object.keys(pin.files).filter((x) => /\.md$/.test(x))) {
    const file = join(out, `${chapterSlug(f)}.html`);
    if (!existsSync(file)) { problems.push(`no built page for ${f}`); continue; }
    if (!readFileSync(file, 'utf8').includes(`data-source-sha256="${pin.files[f]}"`)) problems.push(`the built page of ${f} does not declare the pinned text`);
  }
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`Build Your AI: ${Object.keys(pin.files).length} files match the pin, chapters within the rules`);
