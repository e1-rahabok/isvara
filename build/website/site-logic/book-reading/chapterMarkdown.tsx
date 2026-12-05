import fs from 'node:fs';
import path from 'node:path';

// One chapter page's Markdown, and the components that render it, shared by the reader
// (app/(reading)/read/[slug]/[page]) and anything else that renders a chapter slice, so all show
// exactly the same text, tables and figures. Server-only: it reads the book Markdown from disk.

// Cache each book's split lines across the many page renders of one build/instance (a book splits
// into up to 19 pages, each of which would otherwise re-read and re-split the whole ~950KB file).
const fileLinesCache = new Map<string, string[]>();
export function linesFor(file: string): string[] {
  let lines = fileLinesCache.get(file);
  if (!lines) {
    // Strip carriage returns BEFORE splitting. Some .md lines end with CR CR LF (a double-CR
    // conversion artefact); remark-gfm then reads the extra CR as a blank line, which drops a blank
    // between a pipe table's header row and its |----| delimiter and makes the whole table fall
    // through to literal text (and inline pipes). Removing every \r and splitting on \n yields clean
    // lines AND the same line count as the reindex script's split('\n'), so book-pages.json slice
    // boundaries still line up. (Do NOT split on /\r\n|\r|\n/: it turns each CR CR LF into two splits,
    // doubling the line count and shifting every slice.)
    lines = fs.readFileSync(path.join(process.cwd(), file), 'utf-8').replace(/\r/g, '').split('\n');
    fileLinesCache.set(file, lines);
  }
  return lines;
}

/** This page's Markdown slice — plus the Part's GFM footnote definitions. Pandoc puts all `[^n]:`
 *  definitions at the very end of the file, i.e. outside most/every page slice, so without
 *  re-appending them the references render as literal "[^n]" text and the note bodies appear
 *  nowhere. remark-gfm renders only the definitions this page actually references, drops the rest,
 *  and ignores duplicates of any definitions already inside the slice (first definition wins). */
export function pageMarkdown(file: string, pg: { startLine: number; endLine: number }): string {
  const lines = linesFor(file);
  const footnoteDefs = lines.filter((l) => /^\[\^[^\]]+\]:/.test(l));
  return (
    lines
      .slice(pg.startLine, pg.endLine + 1)
      .join('\n')
      .replace(/^\[.*\]\(#.*\)$/gm, '') + // strip Word TOC links
    (footnoteDefs.length ? '\n\n' + footnoteDefs.join('\n') : '')
  );
}

/** The technical notes under the headings of a page: the section id to the notes that deepen it. Used by markdownHtml.ts. */
export type SectionNotes = Record<string, { id: string; title: string; kind: string; href: string }[]>;
