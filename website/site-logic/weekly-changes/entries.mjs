// The pure part of What's New (R-SITE-003): ordering, lookup and the newest changes since a date.
// A plain module so tests/test-site-pages.mjs imports it with no transpile; whatsNew.ts adds the types and the data.

/** Every entry, newest week first. */
export function sortEntries(list) {
  return [...list].sort((a, b) => (a.week < b.week ? 1 : a.week > b.week ? -1 : 0));
}

export function isWeek(s) {
  return /^\d{4}-w(0[1-9]|[1-4]\d|5[0-3])$/.test(s);
}

/** The newest changes of the entries that end on or after `date` (YYYY-MM-DD), at most `n`; a correction comes first within its week. */
export function newestChanges(list, date, n = 3) {
  const out = [];
  for (const e of sortEntries(list)) {
    if (e.to < date) continue;
    const ordered = [...e.changes].sort((a, b) => (a.kind === 'corrected' ? 0 : 1) - (b.kind === 'corrected' ? 0 : 1));
    for (const c of ordered) out.push({ title: c.title, href: c.href, correction: c.kind === 'corrected', week: e.week });
  }
  return out.slice(0, n);
}
