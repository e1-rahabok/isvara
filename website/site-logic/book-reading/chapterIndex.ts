import index from '@/book/chapter-index.json';
import bookPages from '@/book/book-pages.json';
import { pageTitle } from './bookPages';

export type Chapter = {
  book: string;
  bookTitle: string;
  altitude: string;
  level: number;
  title: string;
  anchor: string;
  page: string; // the page slug this heading lives on
  href: string; // /read/<book>/<page>#<anchor>
};

export type Page = {
  slug: string;
  title: string;
  level: number;
  num: string; // display number, e.g. "1" or "2.3"
  startLine: number;
  endLine: number;
};

export const chapters = index as Chapter[];
const pages = bookPages as Record<string, Page[]>;

// A compact list the model is told to cite from, so citations resolve to real deep-links. Capped at
// h1-h3: the index also carries h4 (for the on-page outline), but offering ~400 extra fine-grained
// targets to the model would bloat the prompt and dilute citation quality. Memoised — it is a pure
// function of the compiled-in JSON, so it is built once per server instance rather than per request.
let promptList: string | null = null;
export function chapterListForPrompt(): string {
  return (promptList ??= chapters
    .filter((c) => c.level <= 3)
    .map((c) => `- ${c.bookTitle} :: ${c.title}  ->  ${c.href}`)
    .join('\n'));
}

// Level-1 sections of a book — powers the home Library's "chapters", each linking to its page.
export function sectionsForBook(book: string, maxLevel = 1): Chapter[] {
  return chapters.filter((c) => c.book === book && c.level <= maxLevel);
}

// The ordered chapter PAGES of a book — the reader sidebar and prev/next navigation. Titles go
// through the same pageTitle() as the client-side accessor ("PART 1" -> "Part 1 introduction").
export function pagesForBook(book: string): Page[] {
  return (pages[book] ?? []).map((p) => ({ ...p, title: pageTitle(p.title) }));
}

// The sub-headings on one page — the reader "On this page" outline. Relative to the PAGE's own
// heading level, not an absolute `>= 2`: a chapter page is itself a level-2 or level-3 heading, so
// an absolute cut listed the page's own title as the outline's first entry (on 41 of the 50 pages)
// and left that entry permanently scroll-spy-active at the top.
export function sectionsForPage(book: string, pageSlug: string): Chapter[] {
  const own = (pages[book] ?? []).find((p) => p.slug === pageSlug)?.level ?? 1;
  return chapters.filter((c) => c.book === book && c.page === pageSlug && c.level > own);
}

// (The stray-hash resolver lives in site-logic/book-reading/anchorPages.ts — a slim client-safe map — so it does not pull
// the full chapter index into the reader's client bundle. Its first-wins map matches this module's
// old chapters.find() semantics; kept in one place so the two can't drift.)
