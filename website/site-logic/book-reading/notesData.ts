import fs from 'node:fs';
import path from 'node:path';
import notesList from '@/book/book-notes.json';
import books from '@/book/books.json';
import index from '@/book/chapter-index.json';
import { noteHtml, noteTitleOf } from './noteHtml.mjs';
import { notesBySection, sectionsOfNote } from './notes.mjs';

export type NoteEntry = { kind: 'note' | 'download'; id: string; file: string; title?: string; href?: string; deepens: { book: string; page: string; heading: string; under?: string }[] };
const list = notesList as NoteEntry[];

const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), 'utf-8');

/** The notes with a page, in the list's order: the order after Part 4. */
export const noteEntries = (): (NoteEntry & { title: string })[] =>
  list.filter((n) => n.kind === 'note').map((n) => ({ ...n, title: noteTitleOf(read(n.file)) || n.id }));

export const noteTitle = (id: string): string => noteEntries().find((n) => n.id === id)?.title ?? id;

export function noteView(id: string) {
  const n = noteEntries().find((x) => x.id === id);
  if (!n) return null;
  return { ...n, html: noteHtml(read(n.file)), sections: sectionsOfNote(n, index, books as { id: string; title: string }[]) as { href: string; title: string; caption: string }[] };
}

/** The notes and downloads that sit at the sections of one page of the Book: { anchor: [{ id, title, kind, href }] }. */
export function notesOfPage(book: string, page: string) {
  const all = notesBySection(list, index, noteTitle) as Record<string, Record<string, { id: string; title: string; kind: string; href: string }[]>>;
  return all[`${book}/${page}`] ?? {};
}
