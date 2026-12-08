// The ten incidents of the 2am game as the tests read them (R-WORDING-004): the structure comes from
// app/(practice)/2am/incidents.ts and the words from build/website/wording/2am.md, joined as the game joins them.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { parseWording } from '../../build/website/site-logic/wording/parse.mjs';

export async function loadIncidents() {
  const root = new URL('../../build/website/', import.meta.url).pathname;
  const ts = createRequire(root + 'package.json')('typescript');
  const src = readFileSync(root + 'app/(practice)/2am/incidents.ts', 'utf8');
  const js = ts.transpileModule(src, { compilerOptions: { module: 'ESNext', target: 'ES2022' } }).outputText;
  const { incidents } = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);
  const folder = process.env.WORDING_DIR || root + 'wording';
  const entries = new Map(parseWording(readFileSync(`${folder}/2am.md`, 'utf8')).entries.map((e) => [e.name, e.value]));
  return incidents((file, entry) => {
    if (file !== '2am' || !entries.has(entry)) throw new Error(`wording/${file}.md has no entry ${entry}`);
    return entries.get(entry);
  });
}
