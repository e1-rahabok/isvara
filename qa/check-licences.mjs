// Fails when a package that ships has a licence outside the allow list (R-WS-032; T-WS-032a).
//
//   npm run check:licences               the check on build/website/package-lock.json
//   npm run check:licences -- --selftest the same check on planted locks: each plant must make it fail
//
// A package that ships is a lock entry that is not marked dev. Its `license` is an SPDX expression; every term
// of it must be on the allow list. The terms below are the licences the lock holds today, each one permissive
// but for the two named exceptions. A package with no licence field fails.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ALLOWED = new Set(['MIT', 'ISC', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', '0BSD', 'AFL-2.1', 'CC-BY-4.0']);
// LGPL-3.0-or-later is allowed for the prebuilt image libraries of sharp only: native libraries that Next loads
// dynamically, unmodified, as optional packages. THIRD-PARTY-NOTICES.md says so.
const LGPL_PACKAGES = /^node_modules\/@img\/sharp-/;
// The package `botid` carries Vercel's own terms, named in its licence field. It is allowed under exactly that string and
// that name (R-PROTECT-002): the same string on another package, or `botid` with another licence, still fails.
const BOTID_PATH = 'node_modules/botid';
const BOTID_LICENCE = 'SEE LICENSE IN LICENSE.md';

export function check(lock) {
  const problems = [];
  for (const [path, entry] of Object.entries(lock.packages ?? {})) {
    if (!path || entry.dev) continue;
    const licence = entry.license;
    if (!licence) { problems.push(`${path}: no licence field`); continue; }
    if (path === BOTID_PATH && String(licence) === BOTID_LICENCE) continue;
    const terms = String(licence).split(/\s+(?:AND|OR)\s+|[()]/).map((t) => t.trim()).filter(Boolean);
    for (const term of terms) {
      if (ALLOWED.has(term)) continue;
      if (term === 'LGPL-3.0-or-later' && LGPL_PACKAGES.test(path)) continue;
      problems.push(`${path}: licence ${term} is not on the allow list`);
    }
  }
  return problems;
}

function selftest() {
  const base = { packages: { '': {}, 'node_modules/a': { license: 'MIT' }, 'node_modules/b': { license: '(AFL-2.1 OR BSD-3-Clause)' },
    'node_modules/@img/sharp-linux-x64': { license: 'Apache-2.0 AND LGPL-3.0-or-later' }, 'node_modules/botid': { license: 'SEE LICENSE IN LICENSE.md' }, 'node_modules/dev-only': { license: 'GPL-3.0', dev: true } } };
  const plants = {
    'a GPL package that ships': { ...base, packages: { ...base.packages, 'node_modules/c': { license: 'GPL-3.0-only' } } },
    'a package with no licence': { ...base, packages: { ...base.packages, 'node_modules/c': {} } },
    'LGPL outside sharp': { ...base, packages: { ...base.packages, 'node_modules/c': { license: 'LGPL-3.0-or-later' } } },
    'the botid licence string on another package': { ...base, packages: { ...base.packages, 'node_modules/c': { license: 'SEE LICENSE IN LICENSE.md' } } },
    'botid with another licence': { ...base, packages: { ...base.packages, 'node_modules/botid': { license: 'GPL-3.0-only' } } },
    'one bad term in an expression': { ...base, packages: { ...base.packages, 'node_modules/c': { license: 'MIT AND AGPL-3.0' } } },
  };
  let failed = 0;
  if (check(base).length) { console.log('FAIL the clean lock was refused:', check(base)); failed++; }
  for (const [name, lock] of Object.entries(plants)) {
    if (!check(lock).length) { console.log(`FAIL planted ${name} passed`); failed++; }
  }
  console.log(failed ? `${failed} selftest(s) failed` : `selftest: ${Object.keys(plants).length} plants refused, the clean lock passes`);
  return failed ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--selftest')) process.exit(selftest());
  const lock = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../build/website', 'package-lock.json'), 'utf8'));
  const problems = check(lock);
  const shipped = Object.values(lock.packages ?? {}).filter((e) => !e.dev).length;
  for (const p of problems) console.log('FAIL', p);
  console.log(`licences: ${shipped} shipped packages read, ${problems.length} problem(s)`);
  process.exit(problems.length ? 1 : 0);
}
