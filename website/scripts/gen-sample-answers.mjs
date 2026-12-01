// Regenerate site-logic/answering/sample-answers.json: ask the running system each sample question and store the
// answer verbatim, so the chat route can serve the "Try asking" prompts without an LLM call
// (site-logic/answering/sampleAnswers.ts). The answers are frozen snapshots, so re-run this whenever the sample
// questions or the books change.
//
// Keep SAMPLE below in sync with the four "Try asking" questions in user-interface/frame/model.ts.
//
// Every cited /read/... href is checked against book/chapter-index.json; a WARN means the model
// cited an href that does not resolve (it occasionally drops a trailing hyphen, e.g.
// #cluster-performance vs #cluster-performance-) - fix those by hand before relying on the file.
//
// Usage (needs a running dev or prod server):
//   node scripts/gen-sample-answers.mjs                       # http://localhost:3000
//   BASE_URL=https://isvara.io node scripts/gen-sample-answers.mjs
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const ROOT = process.cwd();

const SAMPLE = [
  'How do I quantify a VM’s performance?',
  'How do I quantify a vSphere cluster’s performance?',
  'Why is my ESXi CPU Usage (%) higher than CPU Utilization (%)?',
  'Why does the VM memory differ from the one shown in the Guest OS?',
];

const validHrefs = new Set(
  JSON.parse(fs.readFileSync(path.join(ROOT, 'book/chapter-index.json'), 'utf8')).map((c) => c.href),
);

async function ask(q) {
  const res = await fetch(`${BASE}/api/chat`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'user', parts: [{ type: 'text', text: q }] }] }),
  });
  const text = await res.text();
  return [...text.matchAll(/"delta"\s*:\s*"((?:[^"\\]|\\.)*)"/g)].map((m) => JSON.parse(`"${m[1]}"`)).join('');
}

const out = {};
let warnings = 0;
for (const q of SAMPLE) {
  const a = await ask(q);
  out[q] = a;
  const hrefs = [...a.matchAll(/\((\/read\/[^)\s]+)\)/g)].map((m) => m[1]);
  const bad = hrefs.filter((h) => !validHrefs.has(h));
  console.log(`${bad.length ? 'WARN' : 'ok  '}  ${String(a.length).padStart(5)} chars  ${hrefs.length} cites  ${q.slice(0, 52)}`);
  for (const b of bad) {
    console.log(`      BAD CITATION (fix by hand): ${b}`);
    warnings++;
  }
}

fs.writeFileSync(path.join(ROOT, 'site-logic/answering/sample-answers.json'), JSON.stringify(out, null, 2) + '\n');
console.log(`\nWrote site-logic/answering/sample-answers.json (${SAMPLE.length} answers).${warnings ? ` ${warnings} bad citation(s) to fix by hand.` : ''}`);
