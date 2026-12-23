// The rules of the Build Your AI chapters (R-CONTENT-033): pure functions shared by the pages and the check.

export const BASE = '/build-your-ai';
export const WORKSPACE_REPO = 'https://github.com/e1-rahabok/private-cloud-workspace';
export const AGENT_E2_REPO = 'https://github.com/e1-rahabok/agent-e2';
export const MAX_WORDS = 250;
export const MAX_SENTENCE_WORDS = 25;
export const MAX_PARAGRAPH_SENTENCES = 5;

/** The page name of a chapter file: `01-the-path-of-an-answer.md` is `the-path-of-an-answer`. */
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

/** T-CONTENT-033e: one picture, at most 250 words outside it, no sentence of more than 25 words, no paragraph of more than 5 sentences. */
export function checkChapter(file, markdown) {
  const problems = [];
  const pictures = (markdown.match(/!\[[^\]]*\]\([^)]*\)/g) || []).length;
  if (pictures !== 1) problems.push(`${file}: ${pictures} pictures, not 1`);
  if (!/^!\[[^\]]+\]\(images\/[a-z0-9-]+\.svg\)/m.test(markdown.replace(/^# .*\n+/, ''))) problems.push(`${file}: the picture does not lead the chapter`);
  const prose = proseOf(markdown).replace(/^#+\s.*$/gm, '');
  const words = wordCount(prose) + wordCount(titleOf(markdown, ''));
  if (words > MAX_WORDS) problems.push(`${file}: ${words} words, more than ${MAX_WORDS}`);
  for (const s of sentencesOf(markdown)) {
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
