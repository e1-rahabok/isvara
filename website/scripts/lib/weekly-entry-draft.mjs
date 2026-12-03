// The draft What's New entry of the weekly refresh (R-SITE-003). Pure: every input is passed in, so tests/test-weekly-entry-draft.mjs
// runs it on fixtures. The author reviews the entry in the refresh's pull request and posts the short text it holds.

const DAY = 86_400_000
const iso = (ms) => new Date(ms).toISOString().slice(0, 10)

/** ISO 8601 week of a date, as 'YYYY-wNN' (the week id of an entry; Monday starts the week). */
export function isoWeek(date) {
  const d = new Date(`${date}T00:00:00Z`)
  const thursday = new Date(d.getTime() + (3 - ((d.getUTCDay() + 6) % 7)) * DAY)
  const year = thursday.getUTCFullYear()
  const week = Math.ceil(((thursday.getTime() - Date.UTC(year, 0, 1)) / DAY + 1) / 7)
  return `${year}-w${String(week).padStart(2, '0')}`
}

/** The span of the week that ended the day before `today` (a Monday): { from, to } as YYYY-MM-DD. */
export function lastWeek(today) {
  const t = Date.parse(`${today}T00:00:00Z`)
  return { from: iso(t - 7 * DAY), to: iso(t - DAY) }
}

/**
 * today: YYYY-MM-DD. added, changed, corrected: [{ title, href }] pages of the Book. A page in `corrected` is listed once, as a correction.
 * site: [{ title, text, href }] changes of the site itself, written by hand.
 */
export function draftEntry({ today, added = [], changed = [], corrected = [], site = [] }) {
  const { from, to } = lastWeek(today)
  const fixed = new Set(corrected.map((p) => p.href))
  const rest = (list) => list.filter((p) => !fixed.has(p.href))
  const changes = [
    ...rest(added).map((p) => ({ kind: 'added', title: p.title, text: 'A new page of the Book.', href: p.href })),
    ...rest(changed).map((p) => ({ kind: 'changed', title: p.title, text: 'The text of this page changed.', href: p.href })),
    ...corrected.map((p) => ({ kind: 'corrected', title: p.title, text: 'The text of this page was corrected.', href: p.href })),
    ...site.map((s) => ({ kind: 'site', title: s.title, text: s.text, href: s.href })),
  ]
  const n = (k) => changes.filter((c) => c.kind === k).length
  const parts = [[n('added'), 'added'], [n('changed'), 'changed'], [n('corrected'), 'corrected']].filter(([c]) => c > 0).map(([c, w]) => `${c} ${c === 1 ? 'page' : 'pages'} ${w}`)
  return {
    week: isoWeek(to),
    from,
    to,
    title: parts.length ? `Draft: ${parts.join(', ')}` : 'Draft: no change to the Book',
    summary: parts.length ? `Pages of the Book this week: ${parts.join(', ')}. The author reviews this draft before it is posted.` : 'No page of the Book changed this week.',
    changes,
  }
}

/** The list with the entry added; an entry of the same week is replaced, so a second run of one week writes one entry. */
export function addEntry(list, entry) {
  return [entry, ...list.filter((e) => e.week !== entry.week)]
}

/** The short post for LinkedIn, X, Reddit and VMUG channels, for the author to post. `base` is the site's address. */
export function postText(entry, base = 'https://isvara.io') {
  const lines = entry.changes.filter((c) => c.kind !== 'site').map((c) => `- ${c.kind === 'corrected' ? 'Correction: ' : ''}${c.title}`)
  return [`New this week on isvara.io (${entry.from} to ${entry.to}):`, ...(lines.length ? lines : ['- No page of the Book changed']), `All changes: ${base}/whats-new/${entry.week}`].join('\n')
}
