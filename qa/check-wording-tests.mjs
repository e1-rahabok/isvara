// T-WORDING-004c (R-WORDING-004): no page test or journey test holds a sentence that sits in a moved page's wording file; each takes it
// from the file (qa/lib/wording.mjs). A sentence is a value of five words or more. Also --selftest.
//   node ../../qa/check-wording-tests.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseWording } from '../build/website/site-logic/wording/parse.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export function findings(sentences, tests) {
  const out = [];
  for (const { path, text } of tests) {
    text.split('\n').forEach((line, i) => {
      for (const s of sentences) if (line.includes(s.value)) out.push(`${path} line ${i + 1} holds the sentence of wording/${s.file}.md, entry ${s.entry}: ${s.value.slice(0, 50)}`);
    });
  }
  return out;
}

function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    if (n === 'fixtures' || n === 'node_modules') continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out); else if (/\.(mjs|js|ts|sh)$/.test(n)) out.push(p);
  }
  return out;
}

if (process.argv.includes('--selftest')) {
  const s = [{ file: 'home', entry: 'x', value: 'Since your last visit' }];
  const planted = findings(s, [{ path: 'qa/planted.mjs', text: "ok\nexpect(t.includes('Since your last visit'))" }]);
  const clean = findings(s, [{ path: 'qa/clean.mjs', text: "expect(t.includes(wordingEntry('home', 'x')))" }]);
  if (planted.length !== 1 || !planted[0].includes('line 2') || clean.length) { console.log('check:wording-tests selftest failed', planted, clean); process.exit(1); }
  console.log('check:wording-tests selftest: a planted sentence fails and names its line; a read from the wording passes');
} else {
  const moved = Object.keys(JSON.parse(readFileSync(join(ROOT, 'build/website/site-logic/wording/moved-pages.json'), 'utf8'))).filter((k) => k !== '_');
  const sentences = [];
  for (const file of [...moved, 'common']) {
    for (const e of parseWording(readFileSync(join(ROOT, 'build/website/wording', `${file}.md`), 'utf8')).entries) {
      if (e.value.split(/\s+/).length >= 5) sentences.push({ file, entry: e.name, value: e.value.split('\n')[0] });
    }
  }
  const tests = walk(join(ROOT, 'qa')).filter((p) => !p.endsWith('check-wording-tests.mjs')).map((p) => ({ path: relative(ROOT, p), text: readFileSync(p, 'utf8') }));
  const found = findings(sentences, tests);
  if (found.length) { console.log(found.map((f) => `FAIL ${f}`).join('\n')); process.exit(1); }
  console.log(`check:wording-tests: ${sentences.length} sentences of moved pages, none typed in ${tests.length} test files`);
}
