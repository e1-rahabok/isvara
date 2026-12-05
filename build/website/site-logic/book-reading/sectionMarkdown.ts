import { headingsOfPage } from './deepHeading.mjs';
import { linesFor } from './chapterMarkdown';

// The Markdown of one section of the Book, for the pages of /learn that show the Book's own text in a lesson or at a point of the grid
// (R-CONTENT-003: the text is the Book's, unchanged). A section runs from its heading to the next heading of the same or a higher level on
// its page (a section of level 5 or deeper, to the next heading of any level); its own heading is left out, since the page draws it. The heading is found the way the index and the reader find it: the
// page's headings are slugged in order with a slugger reset at the page start (rehype-slug dedupes per page). Server only.

const cache = new Map<string, string>();

/** The section's Markdown (without its heading), or null when the anchor is not a heading of the page. */
export function sectionMarkdown(file: string, page: { startLine: number; endLine: number }, anchor: string): string | null {
  const key = `${file}:${page.startLine}:${anchor}`;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  const lines = linesFor(file);
  const heads = headingsOfPage(lines, page);
  const at = heads.findIndex((h) => h.slug === anchor);
  if (at < 0) return null;
  const start = heads[at].line + 1;
  // A section of level 5 or deeper runs to the next heading of any level, so it never shows its parent's text (R-CONTENT-011).
  const deepLevel = heads[at].level >= 5;
  const stop = heads.slice(at + 1).find((h) => deepLevel || h.level <= heads[at].level)?.line ?? Math.min(page.endLine, lines.length - 1) + 1;
  const footnoteDefs = lines.filter((l) => /^\[\^[^\]]+\]:/.test(l));
  const body = lines.slice(start, stop).join('\n').replace(/^\[.*\]\(#.*\)$/gm, '').trim();
  const out = body + (body && footnoteDefs.length ? '\n\n' + footnoteDefs.join('\n') : '');
  cache.set(key, out);
  return out;
}
