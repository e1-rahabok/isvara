// The rules of the pages of the Build Your AI guide (R-CONTENT-034): pure functions shared by the pages and the check.

export const BASE = '/build-your-ai';
export const WORKSPACE_REPO = 'https://github.com/e1-rahabok/private-cloud-workspace';
export const AGENT_E2_REPO = 'https://github.com/e1-rahabok/agent-e2';
export const PAGES = 9;
export const MAX_WORDS = 400;
export const MAX_SENTENCE_WORDS = 25;
export const MAX_PARAGRAPH_SENTENCES = 5;

/** The sections of every page, in order. The last page has one more, PATH_SECTION, between the steps and the example. */
export const SECTIONS = ['The steps', 'The example', 'A lesson from Agent E2', 'Tips', 'Your result'];
export const PATH_SECTION = 'The path of an answer';
/** The steps and the tips fit any field, so they hold none of these words (T-CONTENT-034c). */
export const FIELD_WORDS = /\b(vmware|vsphere|vms?|esxi|vcenter|servers?|cpus?|clusters?|intranet|apis?)\b/i;

/** A page says what the reader gets and holds no credential of the author: no name, no number of years of experience (T-CONTENT-033f). */
export const CREDENTIAL = /\b(iwan|rahabok)\b|\b(\d+|ten|fifteen|twenty|thirty|forty)\+? years\b|\b(two|three|four) decades\b/i;

/** The page name of a file: `02-the-map-of-your-field.md` is `the-map-of-your-field`. */
export const chapterSlug = (file) => file.replace(/^.*\//, '').replace(/^\d+-/, '').replace(/\.md$/, '');

/** The first `# ` heading of a chapter. */
export const titleOf = (markdown, fallback) => (/^#\s+(.+?)\s*$/m.exec(markdown) || [])[1] ?? fallback;

/** The text a reader reads outside the picture: the chapter without its picture line and without the picture's text twin (<details>). */
export function proseOf(markdown) {
  return markdown.replace(/<details>[\s\S]*?<\/details>/g, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '').trim();
}

/** Sentences of the prose: split at a full stop, colon, question mark or line break; list markers are dropped. */
export function sentencesOf(markdown) {
  return proseOf(markdown).replace(/^(#+|-|\d+\.)\s+/gm, '').split(/(?<=[.:?!])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
}

export const wordCount = (text) => (text.match(/[A-Za-z0-9][A-Za-z0-9'’.-]*/g) || []).length;

/** The sections of a page: [heading, text] pairs, in the order of the page. */
export function sectionsOf(markdown) {
  return proseOf(markdown).split(/^## /m).slice(1).map((s) => [s.split('\n')[0].trim(), s.split('\n').slice(1).join('\n')]);
}

/** The text the word limit counts: without the example, the tables, the prompts to copy (quotes) and the link targets. */
export function countedText(markdown) {
  return proseOf(markdown).replace(/^## The example\n[\s\S]*?(?=^## |(?![\s\S]))/m, '').replace(/^[|>].*$/gm, '').replace(/^#+\s.*$/gm, '').replace(/\]\([^)]*\)/g, ']');
}

/** T-CONTENT-034a and T-CONTENT-034c: one leading picture, the sections in order, one link to a real file in the lesson, the limits on words,
 *  sentences and paragraphs, and no word of one field in the steps and tips. */
export function checkChapter(file, markdown) {
  const problems = [];
  const pictures = (markdown.match(/!\[[^\]]*\]\([^)]*\)/g) || []).length;
  if (pictures !== 1) problems.push(`${file}: ${pictures} pictures, not 1`);
  if (!/^!\[[^\]]+\]\(images\/[a-z0-9-]+\.svg\)/m.test(markdown.replace(/^# .*\n+/, ''))) problems.push(`${file}: the picture does not lead the page`);
  const sections = sectionsOf(markdown);
  const names = sections.map(([name]) => name).filter((name) => name !== PATH_SECTION);
  if (names.join(' | ') !== SECTIONS.join(' | ')) problems.push(`${file}: the sections are "${names.join(', ')}", not "${SECTIONS.join(', ')}"`);
  for (const [name, text] of sections) {
    if (name === 'A lesson from Agent E2' && !text.includes(`](${AGENT_E2_REPO}/`)) problems.push(`${file}: the lesson links no file of Agent E2`);
    const word = (name === 'The steps' || name === 'Tips') && FIELD_WORDS.exec(text);
    if (word) problems.push(`${file}: "${word[0]}" in ${name} belongs to one field`);
  }
  const credential = CREDENTIAL.exec(proseOf(markdown).replace(/\]\([^)]*\)/g, ']'));
  if (credential) problems.push(`${file}: "${credential[0]}" is a credential of the author`);
  const prose = countedText(markdown);
  const words = wordCount(prose);
  if (words > MAX_WORDS) problems.push(`${file}: ${words} words, more than ${MAX_WORDS}`);
  for (const s of sentencesOf(markdown.replace(/^\|.*$/gm, '').replace(/^>\s?/gm, '').replace(/\]\([^)]*\)/g, ']'))) {
    const n = wordCount(s);
    if (n > MAX_SENTENCE_WORDS) problems.push(`${file}: a sentence of ${n} words: "${s.slice(0, 60)}"`);
  }
  for (const p of prose.split(/\n\s*\n/)) {
    if (/^\s*([-*]|\d+\.)\s/.test(p)) continue;
    const n = p.split(/(?<=[.?!])\s+/).filter(Boolean).length;
    if (n > MAX_PARAGRAPH_SENTENCES) problems.push(`${file}: a paragraph of ${n} sentences: "${p.slice(0, 50)}"`);
  }
  return problems;
}
