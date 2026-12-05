import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import map from '@/book/book-map.json';
import index from '@/book/chapter-index.json';
import books from '@/book/books.json';
import pages from '@/book/book-pages.json';
import { makeDeep } from './deepHeading.mjs';

// The data of the /learn pages, read at build time (server only). The pure rules are in bookMap.mjs.
type Section = { book: string; page?: string; heading: string; under?: string; group?: string };
export type BookMap = {
  starts: { id: string; name: string; topics: { id: string; name: string }[] }[];
  framework: { line: string; sections: Section[] }[];
  readFirst: Section[];
  tools: Section[];
  courses: { id: string; reviewed?: string }[];
  points: { topics: string[]; sections: Section[]; notes?: string[] }[];
};
export const bookMap = map as unknown as BookMap;
const readLines = (file: string) => readFileSync(join(process.cwd(), file), 'utf8').replace(/\r/g, '').split('\n');
export const viewData = {
  index: index as unknown[],
  books: books as { id: string; title: string; altitude: string; file: string }[],
  pages: pages as unknown as Record<string, { slug: string; title: string; startLine: number; endLine: number }[]>,
  // The lookup of headings of level 5 or deeper, which the chapter index does not hold (R-CONTENT-011).
  deep: makeDeep({ books: books as { id: string; file: string }[], pages: pages as unknown as Record<string, { slug: string; startLine: number; endLine: number }[]>, readLines }),
};

/** A technical note's title: the first heading of its file in book/notes. Its page comes with R-CONTENT-025. */
export function noteTitle(id: string): string {
  try {
    const line = readFileSync(join(process.cwd(), 'book', 'notes', `${id}.md`), 'utf8').split('\n').find((l) => l.startsWith('# '));
    if (line) return line.slice(2).trim();
  } catch { /* a missing note shows its file name; the check of the map fails on it */ }
  return id;
}
