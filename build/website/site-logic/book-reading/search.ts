import fs from 'node:fs';
import path from 'node:path';
import books from '@/book/books.json';
import { chapters } from '@/site-logic/book-reading/chapterIndex';
import { timedTest } from '@/site-logic/book-reading/timedRegex.mjs';
import { extractFigures, figureAnchor, searchIndex } from '@/site-logic/book-reading/searchIndex.mjs';
import { figureUrl } from '@/site-logic/common/store-address.mjs';
import searchTerms from '@/book/search-terms.json';
import { noteHtml } from '@/site-logic/book-reading/noteHtml.mjs';
import { noteEntries } from '@/site-logic/book-reading/notesData';
import { headingIds, noteHref, noteSections } from '@/site-logic/book-reading/notes.mjs';

// Local, self-contained full-text search over the guide's own content — no external service,
// no vector store, no index build step. The corpus is parsed once (per server instance) into the
// same h1-h3 sections the chapter index already knows about, each paired with its plain text, so a
// result's href is the exact /read/<slug>/<page>#<anchor> deep-link. A plain keyword scan over
// ~257k words is a few tens of ms; the parse is cached after the first query.

type Book = { id: string; title: string; file: string };
// textLower/titleLower are precomputed once: lowercasing the ~1.4MB corpus per request was roughly
// half of each search's CPU (SearchModal fires a request per debounced keystroke, all uncached).
type Section = { bookTitle: string; title: string; href: string; text: string; textLower: string; titleLower: string };
type Figure = { bookTitle: string; title: string; href: string; src: string; alt: string; around: string; textLower: string };
/** One result of the search (R-CONTENT-013): a section of the Book, a figure, or a row of Agent E2's export that opens the Book. */
export type SearchResult = { kind: 'section' | 'note' | 'glossary' | 'figure' | 'misreading' | 'metric'; bookTitle: string; title: string; href: string; snippet: string; image?: string };
const MEDIA_BASE = process.env.NEXT_PUBLIC_BOOK_MEDIA_BASE ?? '';

function headingText(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`~]/g, '')
    .replace(/\\(?=[^\w\s])/g, '') // mirror gen-chapter-index: drop Markdown escape backslashes
    .replace(/\s+/g, ' ')
    .trim();
}

// Strip Markdown/HTML down to readable prose for scoring and snippets. Backslashes are dropped too:
// in this content they are almost all Markdown escapes (\|) or hard-line-break markers (trailing \).
function clean(md: string): string {
  return md
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~|\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

let corpus: Section[] | null = null;
let figures: Figure[] = [];
let notes: Section[] = [];

function loadCorpus(): Section[] {
  if (corpus) return corpus;
  const out: Section[] = [];
  const figs: Figure[] = [];
  for (const b of books as Book[]) {
    const lines = fs.readFileSync(path.join(process.cwd(), b.file), 'utf-8').split('\n');
    // Headings (line + cleaned title), detected exactly like scripts/gen-chapter-index.mjs so they
    // align 1:1 with the chapter-index entries (same order → same href/anchor). Levels are
    // NORMALISED against the book's shallowest heading level, exactly as the generator does: the
    // Executive Summary's chapters are h2s, so a raw `<= 3` cut here would keep 11 headings while
    // the index (normalised) offers 30, and every pair after the first would carry the wrong title
    // and link.
    const raw: { line: number; title: string; level: number }[] = [];
    let inFence = false;
    for (let i = 0; i < lines.length; i++) {
      if (/^\s*(```|~~~)/.test(lines[i])) { inFence = !inFence; continue; }
      if (inFence) continue;
      const m = lines[i].match(/^(#{1,6})\s+(.+?)\s*$/);
      if (!m) continue;
      const title = headingText(m[2]);
      if (title) raw.push({ line: i, title, level: m[1].length });
    }
    const top = raw.length ? Math.min(...raw.map((h) => h.level)) : 1;
    const heads = raw.filter((h) => h.level - top + 1 <= 3);
    // Pair each detected h1-h3 heading with its chapter-index entry (title + href). The index
    // carries h1-h4, so we MUST filter to level<=3 here or the two lists desync at the first h4 and
    // every later result gets the wrong title/link. The index generator also EXCLUDEs h1 sections:
    // a TRAILING run leaves heads longer and Math.min drops it, but a LEADING one (exec-summary's
    // 'Contents' h1) would misalign EVERY pair from index 0 — so first skip detected headings until
    // the one that matches the first indexed title.
    const entries = chapters.filter((c) => c.book === b.id && c.level <= 3); // document order
    let off = 0;
    if (entries.length) {
      const first = heads.findIndex((h) => h.title === entries[0].title);
      if (first > 0) off = first;
    }
    const n = Math.min(heads.length - off, entries.length);
    for (let i = 0; i < n; i++) {
      const start = heads[off + i].line + 1;
      const end = off + i + 1 < heads.length ? heads[off + i + 1].line : lines.length;
      const slice = lines.slice(start, end);
      const text = clean(slice.join('\n'));
      for (const f of extractFigures(slice) as { src: string; alt: string; around: string }[]) {
        figs.push({
          bookTitle: b.title,
          title: entries[i].title,
          href: `${entries[i].href.split('#')[0]}#${figureAnchor(f.src)}`,
          src: f.src,
          alt: f.alt,
          around: f.around,
          textLower: `${f.alt} ${f.around}`.toLowerCase(),
        });
      }
      out.push({
        bookTitle: b.title,
        title: entries[i].title,
        href: entries[i].href,
        text,
        textLower: text.toLowerCase(),
        titleLower: entries[i].title.toLowerCase(),
      });
    }
  }
  const noteRows: Section[] = [];
  for (const n of noteEntries()) {
    const md = fs.readFileSync(path.join(process.cwd(), n.file), 'utf-8');
    for (const s of noteSections(n.id, md, headingIds(noteHtml(md)), (t: string) => (t.includes('\n') ? clean(t) : headingText(t)).trim()) as { id: string; noteTitle: string; title: string; anchor: string; text: string }[]) {
      const text = clean(s.text);
      noteRows.push({ bookTitle: s.noteTitle, title: s.title, href: `${noteHref(s.id)}#${s.anchor}`, text, textLower: text.toLowerCase(), titleLower: s.title.toLowerCase() });
    }
  }
  notes = noteRows;
  corpus = out;
  figures = figs;
  return out;
}

export function searchBooks(query: string, limit = 12, regex = false): SearchResult[] {
  const sections = loadCorpus();
  let results: SearchResult[];
  try {
    results = searchIndex({ sections, notes: notes.map((n) => ({ ...n, noteTitle: n.bookTitle })), figures, terms: searchTerms }, query, { regex, limit, test: regex ? timedTest() : undefined }) as SearchResult[];
  } catch {
    return [];
  }
  return results.map((r) => (r.image ? { ...r, image: figureUrl(MEDIA_BASE, r.image) } : r));
}

// Warm the corpus at module load so the ~60ms parse is off the first search request's critical path.
try {
  loadCorpus();
} catch {
  /* ignore — searchBooks() will retry lazily */
}
