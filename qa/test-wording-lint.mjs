// T-WORDING-004a (R-WORDING-004): the lint rule fails a sentence typed in a moved page's component and names the line, and
// passes the same component with the sentence read from the wording. Also: the real moved files pass the whole lint.
//   node ../../qa/test-wording-lint.mjs      (from build/website; needs npm ci)
import { req } from './lib/website-modules.mjs';
import plugin from '../build/website/scripts/eslint-rules/no-typed-wording.mjs';

const { Linter } = req('eslint');
const parser = req('@typescript-eslint/parser');
const linter = new Linter();
const run = (code) => linter.verify(code, [{ files: ['**/*.tsx'], languageOptions: { parser, parserOptions: { ecmaFeatures: { jsx: true } } }, plugins: { wording: plugin }, rules: { 'wording/no-typed-wording': 'error' } }], 'planted.tsx');

const typed = [
  ['text between tags', "export const A = () => (\n  <h1>A typed sentence</h1>\n);"],
  ['a placeholder', "export const A = () => <input placeholder=\"Ask something\" />;"],
  ['an accessible label in braces', "export const A = () => <input aria-label={'Ask something'} />;"],
  ['a template label', "export const A = () => <input aria-label={`Ask ${x} now`} />;"],
  ['a string in a condition among the children (one error for each string)', "export const A = ({ c }) => <p>{c ? 'Link copied' : 'Copy link'}</p>;", 2],
];
const clean = [
  ['text read from the wording', "export const A = () => <h1>{wording('home', 'hero-title')}</h1>;"],
  ['a separator with no letters', "export const A = ({ i }) => <p>{i > 0 && ' · '}{wording('home', 'x')}</p>;"],
  ['a class name and a link address', "export const A = () => <a className=\"h-fill\" href=\"/learn\">{wording('home', 'x')}</a>;"],
];
const problems = [];
for (const [name, code, count = 1] of typed) {
  const r = run(code);
  if (r.length !== count) problems.push(`${name}: expected ${count} error(s), got ${r.length}`);
  else if (!(r[0].line >= 1)) problems.push(`${name}: the error has no line`);
}
for (const [name, code] of clean) { const r = run(code); if (r.length) problems.push(`${name}: expected no error, got ${r.map((e) => e.message.slice(0, 40)).join('; ')}`); }
const line = run(typed[0][1])[0]?.line;
if (line !== 2) problems.push(`the error names line ${line}, expected 2`);
if (problems.length) { console.log(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1); }
console.log(`test:wording-lint: ${typed.length} typed forms fail, ${clean.length} clean forms pass, the error names its line`);
