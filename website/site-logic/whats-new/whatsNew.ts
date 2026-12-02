import raw from './whats-new.json';
import { isWeek, newestChanges, sortEntries } from './entries.mjs';

// What's New (R-SITE-003): one entry for each week, newest first. The weekly workflow adds a draft entry to
// whats-new.json in its pull request; the author reviews and posts. A week's address, /whats-new/<year>-w<week>,
// is never reused.

export type ChangeKind = 'added' | 'changed' | 'corrected' | 'site';
export type Change = { kind: ChangeKind; title: string; text: string; href: string };
export type Entry = { week: string; from: string; to: string; title: string; summary: string; changes: Change[] };
export type Recent = { title: string; href: string; correction: boolean; week: string };

export const KIND_LABEL: Record<ChangeKind, string> = {
  added: 'Added',
  changed: 'Changed',
  corrected: 'Correction',
  site: 'On the site',
};
/** The order the kinds are listed in under one week. */
export const KIND_ORDER: ChangeKind[] = ['added', 'changed', 'corrected', 'site'];

export { isWeek };

export function entries(list: Entry[] = raw as Entry[]): Entry[] {
  return sortEntries(list) as Entry[];
}

export function entryOf(week: string, list?: Entry[]): Entry | undefined {
  return entries(list).find((e) => e.week === week);
}

/** The three newest changes since `date`, for the home page's "Since your last visit". */
export function newestSince(date: string, n = 3, list: Entry[] = raw as Entry[]): Recent[] {
  return newestChanges(list, date, n) as Recent[];
}
