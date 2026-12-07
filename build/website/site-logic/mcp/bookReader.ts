import fs from 'node:fs';
import path from 'node:path';
import index from '@/book/chapter-index.json';
import books from '@/book/books.json';
import pages from '@/book/book-pages.json';
import booksVersion from '@/book/books-version.json';
import moves from '@/book/book-moves.json';
import exportPin from '@/book/export-pin.json';
import edition from '@/book/edition.json';
import { sectionMarkdown } from '@/site-logic/book-reading/sectionMarkdown';
import { linesFor } from '@/site-logic/book-reading/chapterMarkdown';
import { noteEntries, notesOfPage } from '@/site-logic/book-reading/notesData';
import { extractFigures, safeRegex } from '@/site-logic/book-reading/searchIndex.mjs';
import { searchBooks, type SearchResult } from '@/site-logic/book-reading/search';
import { figureUrl } from '@/site-logic/common/store-address.mjs';
import { ownOrigin } from '@/site-logic/common/deployment.mjs';
import { LIMITS, addressOf, chunk, clip, closestIds, fenced, field, idOfHref } from './reading.mjs';

// The read tools of the MCP server (R-MCP-002 to R-MCP-004): the Book's sections, notes and figures read by their ID, and the search
// of the site shown as a list. They answer from the files built with the site and call no model.

type Entry = { book: string; bookTitle: string; level: number; title: string; anchor: string; page: string; href: string };
const entries = index as Entry[];
const BOOKS = books as { id: string; title: string; altitude: string; file: string; words: number }[];
const PAGES = pages as unknown as Record<string, { slug: string; title: string; startLine: number; endLine: number }[]>;
// A part of a text leaves room under the 24,000 characters of R-MCP-002 for the lines that come with it (address, path, neighbours, notes).
const TEXT_PART = LIMITS.chunk - 1500;
const MEDIA_BASE = process.env.NEXT_PUBLIC_BOOK_MEDIA_BASE ?? '';

export const origin = () => ownOrigin();

/** The words around a figure, from the scan that cuts each of its two parts at 240 characters: a part cut there loses its last partial word. */
function wholeWords(t: string): string {
  const cut = (x: string) => {
    if (x.length < 240) return x;
    const sp = x.lastIndexOf(' ');
    return `${sp > 0 ? x.slice(0, sp) : x} …`;
  };
  if (t.length > 240 && t[240] === ' ') return `${cut(t.slice(0, 240))} ${cut(t.slice(241))}`;
  return cut(t);
}

/** The edition of the Book and of the export a book was built from (R-MCP-005). */
export function editionOf(bookId?: string) {
  const fingerprints = booksVersion as Record<string, string>;
  return {
    name: (edition as { name: string }).name,
    edition: (edition as { edition: string }).edition,
    fingerprint: bookId ? fingerprints[bookId] : undefined,
    exportCommit: (exportPin as { agent_e2_commit: string }).agent_e2_commit,
  };
}

// A section's ID is its address without /read/: `<book>/<chapter>/<section>`, with `#<heading>` for a heading below a section (R-CONTENT-031).
const sectionId = (e: Entry) => idOfHref(e.href);
const byId = new Map(entries.map((e) => [sectionId(e), e]));
const noteIds = () => noteEntries().map((n) => `notes/${n.id}`);
const knownIds = () => [...byId.keys(), ...noteIds()];

function pageOf(e: Entry) {
  return PAGES[e.book]?.find((p) => p.slug === e.page);
}

function figuresOf(e: Entry) {
  const md = sectionText(e) ?? '';
  return extractFigures(md.split('\n')) as { src: string; key: string; alt: string; around: string }[];
}

function sectionText(e: Entry): string | null {
  const pg = pageOf(e);
  const file = BOOKS.find((b) => b.id === e.book)?.file;
  return pg && file ? sectionMarkdown(file, pg, e.anchor) : null;
}

/** The entry an ID names. An old ID still works (R-MCP-004): `<book>/<chapter>#<heading>` finds the section page that holds the heading, and a flat ID of a page that the section split moved leads to its new page. */
function resolve(id: string): Entry | null {
  const direct = byId.get(id);
  if (direct) return direct;
  const [pagePart, anchor] = id.split('#');
  const at = pagePart.indexOf('/');
  if (at < 0) return null;
  const book = pagePart.slice(0, at);
  let page = pagePart.slice(at + 1);
  const moved = (moves as Record<string, string>)[`${book}/${page}`];
  if (moved) page = moved.slice(book.length + 1);
  if (anchor) return entries.find((e) => e.book === book && e.anchor === anchor && (e.page === page || e.page.startsWith(`${page}/`))) ?? null;
  return entries.find((e) => e.book === book && e.page === page) ?? null;
}

const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), 'utf-8');

export type ReadResult = { ok: boolean; id: string; title: string; path: string[]; address: string; text: string; next: string | null; left: number; previous: string | null; following: string | null; notes: { id: string; title: string }[]; kind: 'section' | 'note' | 'figure'; image?: { address: string; alt: string; caption: string; mimeType?: string; data?: string }; closest?: string[] };

/** Reads a section, a note or a figure by its ID (R-MCP-004), in parts of at most 24,000 characters (R-MCP-002). */
export function readSection(rawId: string, next?: string): ReadResult {
  const badNext = next !== undefined && next !== '' && !/^\d+$/.test(next);
  const id = rawId.trim().replace(/^\/?read\//, '').replace(/^https?:\/\/[^/]+\/read\//, '');
  const o = origin();
  const bad = (): ReadResult => ({ ok: false, id: field(id), title: '', path: [], address: '', text: '', next: null, left: 0, previous: null, following: null, notes: [], kind: 'section', closest: closestIds(id, knownIds()) });

  if (badNext) return { ...bad(), closest: undefined, text: `"${field(next)}" is not a next value. Pass the next value of the previous answer, or leave it out to read from the start.` };
  const fig = /^(.*)\/figure-(\d+)$/.exec(id);
  if (fig) {
    const e = resolve(fig[1]);
    const f = e ? figuresOf(e)[Number(fig[2]) - 1] : undefined;
    if (!e || !f) return bad();
    const url = figureUrl(MEDIA_BASE, f.src);
    const address = url.startsWith('http') ? url : `${o}${url}`;
    const caption = wholeWords(f.around || f.alt);
    return { ok: true, id, title: `${e.title}, figure ${fig[2]}`, path: [e.bookTitle, e.title], address: addressOf(o, sectionId(e)), text: [`Caption: ${caption}`, ...(f.alt ? [`Alt text: ${f.alt}`] : []), `Image: ${address}`, `Section: ${addressOf(o, sectionId(e))}`].join('\n'), next: null, left: 0, previous: null, following: null, notes: [], kind: 'figure', image: { address, alt: f.alt, caption, ...imageBlock(f.src) } };
  }

  if (id.startsWith('notes/')) {
    const noteId = id.slice('notes/'.length).split('#')[0];
    const n = noteEntries().find((x) => x.id === noteId);
    if (!n) return bad();
    const body = chunk(read(n.file), next, TEXT_PART);
    return { ok: true, id: `notes/${n.id}`, title: n.title, path: ['Technical notes', n.title], address: addressOf(o, `notes/${n.id}`), text: body.part, next: body.next, left: body.left, previous: null, following: null, notes: [], kind: 'note' };
  }

  const e = resolve(id);
  const md = e ? sectionText(e) : null;
  if (!e || md == null) return bad();
  const body = chunk(md, next, TEXT_PART);
  const order = entries.filter((x) => x.book === e.book);
  const at = order.indexOf(e);
  const notes = (notesOfPage(e.book, e.page)[e.anchor] ?? []).filter((n) => n.kind === 'note').map((n) => ({ id: `notes/${n.id}`, title: n.title }));
  return {
    ok: true,
    id: sectionId(e),
    title: e.title,
    path: [e.bookTitle, PAGES[e.book]?.find((p) => p.slug === e.page)?.title ?? e.page, e.title],
    address: addressOf(o, sectionId(e)),
    text: body.part,
    next: body.next,
    left: body.left,
    previous: at > 0 ? sectionId(order[at - 1]) : null,
    following: at < order.length - 1 ? sectionId(order[at + 1]) : null,
    notes,
    kind: 'section',
  };
}

/** The image of a figure as bytes, when its file is on disk and at most 1 MB; the address alone otherwise (R-MCP-004). A read tool makes no outbound request. */
function imageBlock(src: string): { mimeType?: string; data?: string } {
  try {
    const file = path.join(process.cwd(), 'public', src.replace(/^\//, ''));
    const st = fs.statSync(file);
    if (st.size > 1_000_000) return {};
    const ext = path.extname(file).toLowerCase();
    const mimeType = ext === '.png' ? 'image/png' : ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : ext === '.gif' ? 'image/gif' : ext === '.webp' ? 'image/webp' : undefined;
    return mimeType ? { mimeType, data: fs.readFileSync(file).toString('base64') } : {};
  } catch {
    return {};
  }
}

/** The text a read tool answers: the first line with the address, isvara.io and the edition, then the section's navigation and its text. */
export function sectionAnswer(r: ReadResult): string {
  const ed = editionOf(r.kind === 'section' ? r.id.split('/')[0] : undefined);
  if (!r.ok) return fenced({ source: 'the Book', edition: ed, text: r.closest ? `No section "${field(r.id)}". The closest IDs: ${r.closest.join(', ')}.` : r.text });
  const head = [`Path: ${r.path.join(' > ')}`];
  if (r.previous) head.push(`Previous: ${r.previous}`);
  if (r.following) head.push(`Next: ${r.following}`);
  if (r.notes.length) head.push(`Notes that deepen it: ${r.notes.map((n) => `${n.id} (${n.title})`).join('; ')}`);
  const tail = r.next ? `\n[${r.left} characters left. Call again with next="${r.next}".]` : '';
  return fenced({ source: `the Book`, id: r.id, title: r.title, address: r.address, edition: ed, text: `${head.join('\n')}\n\n${r.text}` }) + tail;
}

export type SearchKind = 'section' | 'note' | 'figure' | 'term' | 'misreading' | 'metric';

export type Hit = { kind: SearchKind; title: string; id: string; snippet: string; address: string; image?: string };

/** The ID read_section takes for a figure a search found: `<section ID>/figure-<n>`, the section being the last one of its page whose text holds the figure. */
function figureId(r: SearchResult): string | null {
  const m = /^\/read\/([^/]+)\/([^#]+)#fig-(.+)$/.exec(r.href);
  if (!m) return null;
  let found: string | null = null;
  for (const e of entries) {
    if (e.book !== m[1] || e.page !== m[2] || e.level > 3) continue;
    const n = figuresOf(e).findIndex((f) => f.key === m[3]);
    if (n >= 0 && e.title === r.title) found = `${sectionId(e)}/figure-${n + 1}`;
  }
  return found;
}

/** The site's own search (R-CONTENT-013) as a list of at most 10 results with snippets of at most 300 characters (R-MCP-002, R-MCP-003). */
export function searchTool(query: string, kind?: SearchKind, regex = false): { hits: Hit[]; more: number; refused?: string } {
  if (query.length > 200) return { hits: [], more: 0, refused: 'The query is longer than 200 characters. Use a shorter one.' };
  if (regex && !safeRegex(query.trim())) return { hits: [], more: 0, refused: 'This pattern is not accepted: patterns are at most 80 characters, with no back-reference and no repeated group inside a repeated group.' };
  const o = origin();
  const all = searchBooks(query, 60, regex);
  const kindOf = (r: SearchResult): SearchKind => (r.kind === 'glossary' ? 'term' : (r.kind as SearchKind));
  const wanted = kind ? all.filter((r) => kindOf(r) === kind) : all;
  const hits = wanted.slice(0, LIMITS.results).map((r) => {
    const id = r.kind === 'figure' ? figureId(r) ?? idOfHref(r.href) : idOfHref(r.href);
    return { kind: kindOf(r), title: r.title, id, snippet: clip(r.snippet), address: `${o}${r.href}`, ...(r.image ? { image: r.image.startsWith('http') ? r.image : `${o}${r.image}` } : {}) };
  });
  return { hits, more: Math.max(0, wanted.length - hits.length) };
}

/** The outline of one book: each section's ID, title and word count (R-MCP-002). Sections of level 4 and deeper are left to read_section. */
export function outline(bookId: string): { title: string; lines: string[] } | null {
  const b = BOOKS.find((x) => x.id === bookId);
  if (!b) return null;
  const lines = entries
    .filter((e) => e.book === bookId && e.level <= 3)
    .map((e) => {
      const words = (sectionText(e) ?? '').split(/\s+/).filter(Boolean).length;
      return `${'  '.repeat(e.level - 1)}${sectionId(e)} | ${e.title} | ${words} words`;
    });
  return { title: `${b.title} (${b.altitude})`, lines };
}

export const bookIds = () => BOOKS.map((b) => b.id);
export { linesFor };
