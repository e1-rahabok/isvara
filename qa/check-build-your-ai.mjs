// Fails when the Build Your AI section differs from its source (R-CONTENT-033, R-CONTENT-034, T-CONTENT-033b, T-CONTENT-033f, T-CONTENT-034a, T-CONTENT-034c, T-CONTENT-034f).
//
//   node ../../qa/check-build-your-ai.mjs             run from build/website: the copied files against book/build-your-ai/pin.json,
//                                                     each page against the rules, the result table against its report
//   node ../../qa/check-build-your-ai.mjs --built     also the built pages in .next, run after `next build`
//   node ../../qa/check-build-your-ai.mjs --selftest  the same checks on planted copies: each fault must fail
//
// The result table is compared with Agent E2's report when AGENT_E2_DIR names a clone of agent-e2 (CI sets it).
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { AGENT_E2_REPO, CREDENTIAL, PAGES, SECTIONS, chapterSlug, checkChapter, checkPicture } from '../build/website/site-logic/build-your-ai/rules.mjs';
import { parseFinal } from '../build/website/scripts/take-benchmark.mjs';

const sha = (b) => createHash('sha256').update(b).digest('hex');

/** The pin against the copied files, and each page against the rules. `site` maps a workspace path to its text or bytes. */
export function checkSection({ pin, site }) {
  const problems = [];
  for (const f of Object.keys(pin)) {
    if (!(f in site)) problems.push(`the site lacks ${f}, which the pin has`);
    else if (sha(site[f]) !== pin[f]) problems.push(`${f} differs from the pin`);
  }
  for (const f of Object.keys(site)) if (!(f in pin)) problems.push(`the site has ${f}, which the pin lacks`);
  const chapters = Object.keys(site).filter((f) => /\/\d\d-[a-z0-9-]+\.md$/.test(f)).sort();
  if (chapters.length !== PAGES) problems.push(`${chapters.length} pages, not ${PAGES}`);
  for (const f of chapters) problems.push(...checkChapter(f, String(site[f])));
  for (const f of Object.keys(site)) if (f.endsWith('.svg')) problems.push(...checkPicture(f, String(site[f])));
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
  const body = { 'A lesson from Agent E2': `One lesson, from [a file](${AGENT_E2_REPO}/blob/main/README.md).` };
  const image = '![A picture](images/x.svg)';
  Object.assign(body, { 'The steps': '1. **You: do one thing.** Short one.\n2. **With AI: do the next.** Short one.', 'The example': image });
  const page = (over = {}, names = SECTIONS) => `# Title\n\n${image}\n\nShort one. Short two.\n\n${names.map((n) => `## ${n}\n\n${over[n] ?? body[n] ?? 'Short one.'}\n`).join('\n')}`;
  const good = page();
  const box = ([fill, line], w, label) => `<rect x="1" y="1" width="${w}" height="16" rx="4" fill="${fill}" stroke="${line}" stroke-width="2"/>${label ? `<text x="25" y="14">${label}</text>` : ''}`;
  const svg = (colour, key) => `<svg>${box(colour, 200)}${key ? box(colour, 16, key) : ''}</svg>`;
  const words = (n) => Array.from({ length: n / 10 }, () => 'One two three four five six seven eight nine ten.').join('\n\n');
  const mk = (t) => ({ pin: { 'tutorial-build-your-ai/01-a.md': sha(t) }, site: { 'tutorial-build-your-ai/01-a.md': t } });
  const cases = [
    ['a planted page over 280 words', checkChapter('c.md', page({ Tips: words(280) })).filter((x) => /words, more than 280/.test(x))],
    ['an example of 80 words', checkChapter('c.md', page({ 'The example': `${image}\n\n${words(80)}` })).filter((x) => /in the example/.test(x))],
    ['an example without a picture', checkChapter('c.md', page({ 'The example': 'Short one.' })).filter((x) => /no picture/.test(x))],
    ['a step that does not say who does it', checkChapter('c.md', page({ 'The steps': '1. **Mark each answer.** Short one.' }))],
    ['a step of 40 words', checkChapter('c.md', page({ 'The steps': `1. **You: do it.** ${words(40).replace(/\n+/g, ' ')}` })).filter((x) => /a step of/.test(x))],
    ['a planted sentence of 26 words', checkChapter('c.md', page({ Tips: `${'word '.repeat(25)}ends.` }))],
    ['a planted paragraph of 6 sentences', checkChapter('c.md', page({ Tips: 'Short one. '.repeat(6) }))],
    ['a page with three pictures', checkChapter('c.md', `${good}\n![Third](images/y.svg)\n`)],
    ['a page with its sections out of order', checkChapter('c.md', page({}, ['The example', 'The steps', ...SECTIONS.slice(2)]))],
    ['a page without its tips', checkChapter('c.md', page({}, SECTIONS.filter((n) => n !== 'Tips')))],
    ['a lesson with no link to a file', checkChapter('c.md', page({ 'A lesson from Agent E2': 'One lesson.' }))],
    ['a planted "server" in a step', checkChapter('c.md', page({ 'The steps': '1. **You: restart the server.** Short one.' }))],
    ['a planted purple box', checkPicture('x.svg', svg(['#e9defa', '#8a5cc7']))],
    ['a green box without its key', checkPicture('x.svg', svg(['#d8f0e0', '#2e9e5b']))],
    ['a key with other words', checkPicture('x.svg', svg(['#dbe8fb', '#3b7dd8'], 'Your part'))],
    ['a planted name of the author', checkChapter('c.md', page({ 'A lesson from Agent E2': `Iwan wrote [a file](${AGENT_E2_REPO}/blob/main/README.md).` }))],
    ['a planted number of years', checkChapter('c.md', page({ Tips: 'It took work for more than twenty years.' }))],
    ['a page whose text differs from the pin', checkSection({ pin: mk(good).pin, site: { 'tutorial-build-your-ai/01-a.md': `${good}x` } }).filter((x) => /differs/.test(x))],
    ['a planted change of one figure', checkResult({ result: { rows: [{ model: 'm', mode: 'baseline', final: 41, margin: 5 }] }, report: '## Final score\n\n| Model | Mode | Final | ± margin |\n|---|---|---|---|\n| m | baseline | **40%** | 5 |\n\n' })],
  ];
  let failed = 0;
  for (const [name, found] of cases) {
    if (found.length === 0) { console.error(`selftest: ${name} did not fail`); failed++; }
  }
  const passes = [['a good page', good], ['an example with a long quote', page({ 'The example': `${image}\n\n> ${words(500).replace(/\n+/g, '\n>\n> ')}` })], ['a "server" in the example', page({ 'The example': `${image}\n\nRestart the server.` })]];
  const right = checkPicture('x.svg', svg(['#dbe8fb', '#3b7dd8'], 'You') + svg(['#e8ecf1', '#8a97a6'], 'Other people and things'));
  if (right.length) { console.error(`selftest: a right picture failed: ${right}`); failed++; }
  for (const [name, text] of passes) if (checkChapter('c.md', text).length) { console.error(`selftest: ${name} failed: ${checkChapter('c.md', text)}`); failed++; }
  console.log(failed ? `selftest: ${failed} fault(s) not caught` : `selftest: ${cases.length} planted faults caught`);
  process.exit(failed ? 1 : 0);
}

if (process.argv.includes('--selftest')) selftest();

const problems = [];
const pin = JSON.parse(readFileSync('book/build-your-ai/pin.json', 'utf8'));
problems.push(...checkSection({ pin: pin.files, site: readSite() }));

for (const line of readFileSync('wording/build-your-ai.md', 'utf8').split('\n')) if (CREDENTIAL.test(line)) problems.push(`wording/build-your-ai.md: a credential of the author: "${line.slice(0, 80)}"`);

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
console.log(`Build Your AI: ${Object.keys(pin.files).length} files match the pin, pages within the rules`);
