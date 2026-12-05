// T-ASK-001b: no page, label, file, folder or name in the code keeps the old names of the assistant (R-ASK-001).
// Two names: the one written as two words or one (any case), and the short one, searched as a whole word, case-sensitive.
// The source search covers every text file outside the specification files, which keeps the history of the names. The search with --built reads the
// pages of the built site, where a visitor would read it.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
const OLD = ['ask', ' ?', 'io'].join('');
const SHORT = ['\\b', 'i', 'O', '\\b'].join('');
const run = (args) => { try { return execFileSync('git', args, { encoding: 'utf8' }); } catch { return ''; } };
// The files of the old spec/ keep the history of the names; DESIGN.md and MCP.md, which sat in build/website/, are searched.
const EXCLUDE = ['--', '..', ':!../../requirements', ':!../../design/design-directions.md', ':!../../design/directions', ':!../../design/visitor-experience.md', ':!../../design/wireframes'];
const hits = [
  ...run(['grep', '-n', '-I', '-i', '-E', OLD, ...EXCLUDE]).split('\n'),
  ...run(['grep', '-n', '-I', '-E', SHORT, ...EXCLUDE]).split('\n'),
].filter(Boolean);
if (process.argv.includes('--built')) {
  const reShort = new RegExp(SHORT);
  const reOld = new RegExp(OLD, 'i');
  const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
  for (const f of walk('.next/server/app').filter((p) => /\.(html|rsc)$/.test(p))) {
    const t = readFileSync(f, 'utf8');
    if (reShort.test(t) || reOld.test(t)) hits.push(`${f}: the built page names the assistant by an old name`);
  }
}
if (hits.length) { console.error(`FAIL 001b: ${hits.length} lines keep an old name of the assistant:\n${hits.join('\n')}`); process.exit(1); }
console.log('check:ask-names: nothing outside the specification files keeps an old name of the assistant' + (process.argv.includes('--built') ? ', in the source or in the built pages' : ''));
