// R-ASK-009 (the architect's decision for M5): no code that runs while the site answers writes a question to the Blob store.
// Source: no module of app/, site-logic/ or user-interface/ imports @vercel/blob or names the old prefix analytics/questions.
// Built: with --built, no file of the built server code names the old prefix or imports the Blob client.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
const hits = [];
try {
  const out = execFileSync('git', ['grep', '-n', '-I', '-E', '@vercel/blob|analytics/questions|blobPut', '--', 'app', 'site-logic', 'user-interface', 'middleware.ts', 'instrumentation-client.ts'], { encoding: 'utf8' });
  hits.push(...out.split('\n').filter(Boolean));
} catch { /* no match */ }
if (process.argv.includes('--built')) {
  const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
  for (const f of walk('.next/server').filter((p) => p.endsWith('.js'))) {
    const t = readFileSync(f, 'utf8');
    if (/analytics\/questions/.test(t)) hits.push(`${f}: the built code names the old question prefix`);
    if (/app\/api\/ask\//.test(f) && /@vercel\/blob/.test(t)) hits.push(`${f}: an Ask route imports the Blob client`);
  }
}
if (hits.length) { console.error(`FAIL: ${hits.length} places could write a question to the Blob store:\n${hits.join('\n')}`); process.exit(1); }
console.log('check:no-question-blob: no code of the site writes a question to the Blob store' + (process.argv.includes('--built') ? ' (source and built code)' : ''));
