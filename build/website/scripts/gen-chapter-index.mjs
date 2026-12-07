// Regenerate book/chapter-index.json, book/book-pages.json and book/book-outline.json from the book Markdown.
//
// The rules are in scripts/lib/book-pages.mjs: how a book is cut into pages (for length only), and how each chapter and section is
// numbered (from the heading hierarchy, never from a count of pages: R-CONTENT-028, requirements/book-numbering.md).
// Run: node scripts/gen-chapter-index.mjs
import fs from 'node:fs';
import { buildBook } from './lib/book-pages.mjs';

// Top-level sections to drop from the site (reader pages + citation index) because they are Word artifacts that don't render as
// real pages: the auto-generated "Contents" TOC. The book Markdown keeps them. Only leading and/or trailing runs are supported.
const EXCLUDE = { 'exec-summary': new Set(['Contents']) };

// Part 4 keeps the numbers of the Word book: Super Metrics (1) and Automation (2) have no page (R-CONTENT-002), so its first
// chapter on the site is 3 (R-CONTENT-028).
const FIRST_CHAPTER = { 'part-4': 3 };

const books = JSON.parse(fs.readFileSync('book/books.json', 'utf-8'));
const index = [];
const bookPages = {};
const outlines = {};
for (const b of books) {
  const r = buildBook(b, fs.readFileSync(b.file, 'utf-8'), { exclude: EXCLUDE[b.id], firstChapter: FIRST_CHAPTER[b.id] ?? 1 });
  bookPages[b.id] = r.pages;
  outlines[b.id] = r.outline;
  index.push(...r.entries);
}

fs.writeFileSync('book/chapter-index.json', JSON.stringify(index, null, 2) + '\n');
fs.writeFileSync('book/book-pages.json', JSON.stringify(bookPages, null, 2) + '\n');
fs.writeFileSync('book/book-outline.json', JSON.stringify(outlines, null, 2) + '\n');

// Slim, minified client artifacts so the full 665-entry index never ships to the browser.
// jump-index: the fields the "Jump to" search (AskPanel) and the home Library need, h1-h3 only.
// anchor-pages: the anchor -> page map HashResolver uses to forward stray /read/<slug>#anchor links.
const jumpIndex = index
  .filter((e) => e.level <= 3)
  .map((e) => ({ title: e.title, bookTitle: e.bookTitle, href: e.href, level: e.level, book: e.book, ...(e.num ? { num: e.num } : {}) }));
// An anchor that more than one page holds (Overview under several chapters) lists every page, in document order, so the resolver can
// prefer the page under the chapter the link came from (R-CONTENT-031).
const anchorPages = {};
for (const e of index) {
  const m = (anchorPages[e.book] ??= {});
  const cur = m[e.anchor];
  if (cur === undefined) m[e.anchor] = e.page;
  else if (typeof cur === 'string') { if (cur !== e.page) m[e.anchor] = [cur, e.page]; }
  else if (!cur.includes(e.page)) cur.push(e.page);
}
fs.writeFileSync('book/jump-index.json', JSON.stringify(jumpIndex) + '\n');
fs.writeFileSync('book/anchor-pages.json', JSON.stringify(anchorPages) + '\n');

const pageCount = Object.values(bookPages).reduce((s, p) => s + p.length, 0);
console.log('wrote', index.length, 'index entries (', jumpIndex.length, 'client jump entries ) across', pageCount, 'pages');
for (const [id, p] of Object.entries(bookPages)) console.log('  ', id, '->', p.length, 'pages');
