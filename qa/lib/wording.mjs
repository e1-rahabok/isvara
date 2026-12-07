// The wording of a page for a test (R-WORDING-004): a test takes the words it expects from build/website/wording/, so the
// author's edit of a sentence changes no result. Usage: const w = wordingEntry('home', 'first-visit-read')
import { readFileSync } from 'node:fs';
import { parseWording } from '../../build/website/site-logic/wording/parse.mjs';

const folder = () => process.env.WORDING_DIR || new URL('../../build/website/wording/', import.meta.url).pathname;

export function wordingEntry(file, entry) {
  const parsed = parseWording(readFileSync(`${folder()}/${file}.md`, 'utf8'));
  const found = parsed.entries.find((e) => e.name === entry);
  if (!found) throw new Error(`wording/${file}.md has no entry ${entry}`);
  return found.value;
}
