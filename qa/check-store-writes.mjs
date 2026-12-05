// T-DEPLOY-005i (R-DEPLOY-005): every script of build/website/scripts/ that calls the Blob store's write,
// delete, copy, list or head functions is on the list qa/store-writers.json with the prefix it may
// write. Fails and names the script when
//   - a script that calls them is on no list,
//   - a listed script is not in the folder,
//   - a write or delete names a key outside its listed prefixes (a literal or a template's fixed start),
//   - a write names a key by a variable and the script is for the author's laptop without calling its guard,
//   - a script of the author's laptop names a live-only writer that its `runs` does not list,
//   - the author's laptop script lists any prefix other than `next/book-media/` and the named files of `downloads/`,
//   - a script not for `next/` is run by a workflow of this repository that has no `agent-isv/isvara` condition,
//   - the live site's code (app/, site-logic/) that uses the store names a key under `next/`.
// The fixture run below always runs first: a script that writes outside its prefix, a script on no list
// and an ungated workflow each fail and are named; a script that stays inside its prefix passes.
// Run: node ../../qa/check-store-writes.mjs
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CALL = /\b(put|del|copy|list|head)\(/;
const WRITE = /\b(put|del|copy)\(\s*(`[^`]*`|'[^']*'|"[^"]*"|[A-Za-z_][\w.]*(?:\([^)]*\))?)/g;

const isLive = (e) => String(e.runsIn).startsWith('agent-isv');
const uses = (text) => /@vercel\/blob/.test(text) && CALL.test(text.replace(/\/\/.*$/gm, ''));

/** Problems of a scripts folder, a workflow folder and the app folders against the list. */
export function scan({ scriptsDir, workflowsDir, appDirs = [], list, packageScripts = {} }) {
  const problems = [];
  const listed = list.scripts;
  const files = existsSync(scriptsDir) ? readdirSync(scriptsDir).filter((n) => /\.(mjs|js|ts)$/.test(n)) : [];
  for (const name of files) {
    const text = readFileSync(path.join(scriptsDir, name), 'utf8');
    if (!uses(text)) continue;
    const entry = listed[name];
    if (!entry) { problems.push(`${name}: calls the Blob store and is on no list`); continue; }
    if (!isLive(entry)) {
      const allowed = ['next/book-media/'];
      if (entry.prefixes.some((p) => !allowed.includes(p)) || (entry.namedFiles ?? []).some((p) => p !== 'downloads/')) {
        problems.push(`${name}: the author's laptop script may list only next/book-media/ and the named files of downloads/`);
      }
      for (const other of Object.keys(listed)) {
        if (other !== name && text.includes(other) && !(entry.runs ?? []).includes(other)) problems.push(`${name}: names ${other}, which its list does not let it run`);
      }
    }
    for (const m of text.matchAll(WRITE)) {
      const arg = m[2];
      const lit = /^[`'"]/.test(arg) ? arg.slice(1).split('${')[0].replace(/[`'"]$/, '') : null;
      if (lit !== null) {
        if (!entry.prefixes.some((p) => lit.startsWith(p))) problems.push(`${name}: ${m[1]}(${arg}) is outside ${entry.prefixes.join(', ')}`);
      } else if (!isLive(entry) && !(entry.guard && text.includes(entry.guard))) {
        problems.push(`${name}: ${m[1]}(${arg}) names a key by a variable without ${entry.guard ?? 'a guard'}`);
      }
    }
  }
  for (const name of Object.keys(listed)) if (!files.includes(name)) problems.push(`${name}: on the list and not in ${scriptsDir}`);

  const live = Object.entries(listed).filter(([, e]) => isLive(e)).map(([n]) => n);
  const liveCommands = Object.entries(packageScripts).filter(([, cmd]) => live.some((n) => cmd.includes(n))).map(([k]) => k);
  if (existsSync(workflowsDir)) {
    for (const name of readdirSync(workflowsDir).filter((n) => /\.ya?ml$/.test(n))) {
      const text = readFileSync(path.join(workflowsDir, name), 'utf8');
      const runsWriter = live.some((n) => text.includes(n)) || liveCommands.some((k) => text.includes(`npm run ${k}`));
      if (runsWriter && !text.includes("github.repository == 'agent-isv/isvara'")) {
        problems.push(`${name}: runs a writer that is not for next/ and has no condition that keeps it out of this repository`);
      }
    }
  }
  const walk = (d) => (existsSync(d) ? readdirSync(d).flatMap((n) => {
    const p = path.join(d, n);
    return statSync(p).isDirectory() ? (n === 'node_modules' || n === '.next' ? [] : walk(p)) : [p];
  }) : []);
  for (const dir of appDirs) {
    for (const f of walk(dir).filter((p) => /\.(ts|tsx|mjs)$/.test(p))) {
      const text = readFileSync(f, 'utf8');
      if (/@vercel\/blob/.test(text) && /(['"`]next\/(downloads|book-media)\b|prefix:\s*['"`]next\/)/.test(text)) problems.push(`${f}: the live site's code names a key under next/`);
    }
  }
  return problems;
}

function fixtures() {
  const root = mkdtempSync(path.join(os.tmpdir(), 'store-writes-'));
  try {
    const scripts = path.join(root, 'scripts');
    const wf = path.join(root, 'wf');
    mkdirSync(scripts); mkdirSync(wf);
    const list = { scripts: {
      'good.mjs': { runsIn: "author's laptop", prefixes: ['next/book-media/'], namedFiles: ['downloads/'], guard: 'uploadEdition', runs: ['live.mjs'] },
      'bad.mjs': { runsIn: "author's laptop", prefixes: ['next/book-media/'], guard: 'uploadEdition' },
      'wide.mjs': { runsIn: "author's laptop", prefixes: ['next/'], guard: 'uploadEdition' },
      'live.mjs': { runsIn: 'agent-isv/isvara', prefixes: ['downloads/'] } } };
    writeFileSync(path.join(scripts, 'good.mjs'), "import { put } from '@vercel/blob';\nawait put(`next/book-media/${n}`, b); // uploadEdition\nawait run('live.mjs');\n");
    writeFileSync(path.join(scripts, 'bad.mjs'), "import { put } from '@vercel/blob';\nawait put(`downloads/${n}`, b);\n");
    writeFileSync(path.join(scripts, 'live.mjs'), "import { put } from '@vercel/blob';\nawait put(`downloads/${n}`, b);\n");
    writeFileSync(path.join(scripts, 'wide.mjs'), "import { put } from '@vercel/blob';\nawait put(`next/x`, b); // uploadEdition\nawait run('live.mjs');\n");
    writeFileSync(path.join(scripts, 'stray.mjs'), "import { del } from '@vercel/blob';\nawait del('x');\n");
    writeFileSync(path.join(wf, 'ungated.yml'), 'jobs:\n  a:\n    steps:\n      - run: node scripts/live.mjs\n');
    const p = scan({ scriptsDir: scripts, workflowsDir: wf, list });
    const expect = [/^bad\.mjs: put\(`downloads\//, /^wide\.mjs: names live\.mjs/, /^wide\.mjs: the author's laptop script may list only/, /^stray\.mjs: .*no list/, /^ungated\.yml: /];
    for (const e of expect) if (!p.some((x) => e.test(x))) throw new Error(`fixture: expected a problem matching ${e}, got ${JSON.stringify(p)}`);
    if (p.some((x) => x.startsWith('good.mjs') || x.startsWith('live.mjs'))) throw new Error(`fixture: a script inside its prefix failed: ${JSON.stringify(p)}`);
    writeFileSync(path.join(wf, 'ungated.yml'), "jobs:\n  a:\n    if: github.repository == 'agent-isv/isvara'\n    steps:\n      - run: node scripts/live.mjs\n");
    if (scan({ scriptsDir: scripts, workflowsDir: wf, list }).some((x) => x.startsWith('ungated.yml'))) throw new Error('fixture: a gated workflow failed');
    mkdirSync(path.join(root, 'app'));
    writeFileSync(path.join(root, 'app', 'x.ts'), "import { list } from '@vercel/blob';\nawait list({ prefix: 'next/' });\n");
    if (!scan({ scriptsDir: scripts, workflowsDir: wf, appDirs: [path.join(root, 'app')], list }).some((x) => x.includes('x.ts'))) throw new Error('fixture: the live site naming next/ passed');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  fixtures();
  console.log('fixtures: a stray script, a write outside its prefix, an ungated workflow and next/ in the live site fail; the rest pass');
  const list = JSON.parse(readFileSync('../../qa/store-writers.json', 'utf8'));
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  const problems = scan({ scriptsDir: 'scripts', workflowsDir: '../../.github/workflows', appDirs: ['app', 'site-logic'], list, packageScripts: pkg.scripts });
  if (problems.length) {
    console.error(`FAIL ${problems.length} problem(s):\n  ${problems.join('\n  ')}`);
    process.exit(1);
  }
  console.log(`ok: ${Object.keys(list.scripts).length} writers listed, all inside their prefixes`);
}
