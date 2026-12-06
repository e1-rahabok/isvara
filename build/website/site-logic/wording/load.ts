// Loads wording files on the server (R-WORDING-001..003). Each page's server code names the files its page reads and
// passes them to <WordingProvider>; the client reads an entry with useWording(). A missing file or entry stops the build,
// and no entry has a default in code, so a read that fails is seen at once.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseWording } from './parse.mjs';

export type WordingFiles = Record<string, Record<string, string>>;

/** The folder: build/website/wording, or the folder WORDING_DIR names (the page test of R-WORDING-004 plants a fixture there). */
const folder = () => process.env.WORDING_DIR || join(process.cwd(), 'wording');

export function loadWording(files: string[]): WordingFiles {
  const out: WordingFiles = {};
  for (const file of files) {
    const path = join(folder(), `${file}.md`);
    const parsed = parseWording(readFileSync(path, 'utf8'));
    if (parsed.problems.length) {
      const p = parsed.problems[0];
      throw new Error(`wording/${file}.md line ${p.line}${p.entry ? `, entry ${p.entry}` : ''}: ${p.message}`);
    }
    out[file] = Object.fromEntries(parsed.entries.map((e) => [e.name, e.value]));
  }
  return out;
}
