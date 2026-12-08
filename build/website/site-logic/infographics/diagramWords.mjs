// The words of the drawings, read from the wording folder for code that runs outside a page: the checks and the scripts that
// import the diagrams as data (R-WORDING-001). A page reads the same files through its own reader. The folder is the one that
// site-logic/wording/load.ts reads: build/website/wording, or the folder WORDING_DIR names.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseWording } from '../wording/parse.mjs';

const folder = () => process.env.WORDING_DIR || (existsSync(join(process.cwd(), 'wording')) ? join(process.cwd(), 'wording') : join(process.cwd(), 'build', 'website', 'wording'));
const cache = new Map();

export function fileWording(file, entry, values) {
  const path = join(folder(), `${file}.md`);
  if (!cache.has(path)) {
    const parsed = parseWording(readFileSync(path, 'utf8'));
    if (parsed.problems.length) throw new Error(`wording/${file}.md line ${parsed.problems[0].line}: ${parsed.problems[0].message}`);
    cache.set(path, Object.fromEntries(parsed.entries.map((e) => [e.name, e.value])));
  }
  const value = cache.get(path)[entry];
  if (value === undefined) throw new Error(`wording/${file}.md has no entry ${entry}`);
  return value.replace(/\{([a-zA-Z][a-zA-Z0-9]*)\}/g, (_m, key) => {
    if (!values || !(key in values)) throw new Error(`wording/${file}.md, entry ${entry}: no value for {${key}}`);
    return String(values[key]);
  });
}
