import { loadCorpus } from '@/site-logic/book-reading/corpus.mjs';
import { timedTest } from '@/site-logic/book-reading/timedRegex.mjs';
import { searchDetailed as run, warm } from '@/site-logic/book-reading/searchEngine.mjs';
import { figureUrl } from '@/site-logic/common/store-address.mjs';

// Local, self-contained full-text search over the guide's own content: no external service, no vector store, no index build step.
// The corpus is read once (per server instance) from the Book's Markdown by corpus.mjs: the same h1-h3 sections the chapter index knows, each
// with its plain text, so a result's href is the exact /read/<slug>/<page>#<anchor> deep link. The query language and the scan are in
// searchEngine.mjs (R-SEARCH-001 to R-SEARCH-004). A plain keyword scan over ~257k words is a few tens of ms.

/** One result of the search (R-CONTENT-013): a section of the Book, a figure, or a row of Agent E2's export that opens the Book. */
export type SearchResult = {
  kind: 'section' | 'note' | 'glossary' | 'figure' | 'misreading' | 'metric' | 'tool' | 'tutorial' | 'app';
  bookTitle: string;
  title: string;
  href: string;
  snippet: string;
  image?: string;
  /** The ranges [start, end] of the title and of the snippet that matched the query (R-SEARCH-006). */
  marks?: { title: [number, number][]; snippet: [number, number][] };
};
type FilterNote = { name: string; value: string; problem: 'name' | 'value'; names: string[] };
type Suggestion = { kind: string; [k: string]: unknown };
/** What the search answers: the results and what the box says about the query (R-SEARCH-001, 002, 003, 004, 008). */
export type SearchAnswer = {
  results: SearchResult[];
  total: number;
  reason: 'add-a-word' | null;
  cut: boolean;
  dropped: number;
  starsLeftOut: string[];
  filterNotes: FilterNote[];
  replaced: { from: string; to: string[] }[];
  suggestions: Suggestion[] | null;
};
const MEDIA_BASE = process.env.NEXT_PUBLIC_BOOK_MEDIA_BASE ?? '';

type Index = ReturnType<typeof loadCorpus>;
let index: Index | null = null;

function loaded(): Index {
  if (!index) { index = loadCorpus(); warm(index); }
  return index;
}

export function searchAnswer(query: string, limit = 12, regex = false): SearchAnswer {
  let answer: SearchAnswer;
  try {
    answer = run(loaded(), query, { regex, limit, test: regex ? timedTest() : undefined }) as SearchAnswer;
  } catch {
    return { results: [], total: 0, reason: null, cut: false, dropped: 0, starsLeftOut: [], filterNotes: [], replaced: [], suggestions: null };
  }
  return { ...answer, results: answer.results.map((r) => (r.image ? { ...r, image: figureUrl(MEDIA_BASE, r.image) } : r)) };
}

// The Book's own kinds: the tools, the tutorial and the applications are groups of the search box, not of the MCP tool (R-SEARCH-005).
const BOOK_KINDS = new Set(['section', 'note', 'glossary', 'figure', 'misreading', 'metric']);

export function searchBooks(query: string, limit = 12, regex = false): SearchResult[] {
  return searchAnswer(query, limit, regex).results.filter((r) => BOOK_KINDS.has(r.kind));
}

// Warm the corpus at module load so the ~60ms parse is off the first search request's critical path.
try {
  loaded();
} catch {
  /* ignore: searchBooks() will retry lazily */
}
