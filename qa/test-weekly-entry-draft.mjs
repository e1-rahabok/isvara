// T-SITE-003a (R-SITE-003): the weekly workflow's draft entry, by a dry run on a fixture.
//   node ../../qa/test-weekly-entry-draft.mjs
// With 1 added, 2 changed and 1 corrected page, the draft lists all four with the correction marked, the post names them,
// and a second run of the same week writes one entry.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { addEntry, draftEntry, isoWeek, postText } from '../build/website/scripts/lib/weekly-entry-draft.mjs'

const problems = []
const expect = (ok, name) => { if (!ok) problems.push(name) }

const pages = {
  added: [{ title: 'Added page', href: '/page-1-added' }],
  changed: [{ title: 'Changed one', href: '/page-1-one' }, { title: 'Changed two', href: '/page-2-two' }],
  corrected: [{ title: 'Corrected page', href: '/page-3-fixed' }],
}
const entry = draftEntry({ today: '2026-12-07', ...pages })
expect(entry.week === '2026-w49' && entry.from === '2026-11-30' && entry.to === '2026-12-06', `the week is 2026-w49, Monday to Sunday (${entry.week} ${entry.from} ${entry.to})`)
expect(entry.changes.length === 4, 'the draft lists all four pages')
expect(entry.changes.filter((c) => c.kind === 'added').length === 1 && entry.changes.filter((c) => c.kind === 'changed').length === 2, 'one added, two changed')
const fixed = entry.changes.filter((c) => c.kind === 'corrected')
expect(fixed.length === 1 && fixed[0].title === 'Corrected page', 'the corrected page is marked as a correction')
const post = postText(entry)
expect(['Added page', 'Changed one', 'Changed two', 'Correction: Corrected page', '/whats-new/2026-w49'].every((s) => post.includes(s)), 'the post names the four pages and links the entry')
// A page marked corrected and also listed as changed shows once, as a correction.
const both = draftEntry({ today: '2026-12-07', changed: [pages.corrected[0]], corrected: pages.corrected })
expect(both.changes.length === 1 && both.changes[0].kind === 'corrected', 'a corrected page is listed once')
expect(draftEntry({ today: '2026-12-07' }).changes.length === 0, 'a week with no change lists none')
// An entry of the same week is never overwritten; another week keeps its own.
const written = { ...entry, title: 'By hand' }
expect(addEntry([written], entry)[0].title === 'By hand' && addEntry([written], entry).length === 1, 'an entry of the week written by hand stays')
expect(addEntry([{ ...entry, week: '2026-w48' }], entry).length === 2, 'another week gets its own entry')
// No draft marker reaches the published text.
expect(![entry.title, entry.summary, ...entry.changes.map((c) => c.text)].some((t) => /draft/i.test(t)), 'no draft marker in the entry text')
// The site's own changes are listed.
const withSite = draftEntry({ today: '2026-12-07', site: [{ title: 'A site change', text: 'The header changed.', href: '/manual' }] })
expect(withSite.changes.length === 1 && withSite.changes[0].kind === 'site', 'the site changes are listed')
// ISO weeks across a year end.
expect(isoWeek('2026-12-06') === '2026-w49' && isoWeek('2027-01-03') === '2026-w53' && isoWeek('2027-01-04') === '2027-w01', 'week numbers follow ISO 8601')

// The script's dry run writes nothing and prints the entry and the post.
const dir = mkdtempSync(join(tmpdir(), 'draft-'))
writeFileSync(join(dir, 'pages.json'), JSON.stringify(pages))
const out = execFileSync('node', ['scripts/draft-weekly-entry.mjs', '--changes', join(dir, 'pages.json'), '--today', '2026-12-21', '--dry-run'], { encoding: 'utf8' })
expect(out.includes('"kind": "corrected"') && out.includes('New this week on isvara.io'), 'the dry run prints the entry and the post')
writeFileSync(join(dir, 'none.json'), '{}')
const none = execFileSync('node', ['scripts/draft-weekly-entry.mjs', '--changes', join(dir, 'none.json'), '--today', '2026-12-07', '--post', join(dir, 'post.md')], { encoding: 'utf8' })
expect(none.includes('nothing changed') && !existsSync(join(dir, 'post.md')), 'a week with no change writes no entry and no post')
// A week that already has an entry (2026-w49, written by hand) is left alone.
const held = execFileSync('node', ['scripts/draft-weekly-entry.mjs', '--changes', join(dir, 'pages.json'), '--today', '2026-12-07', '--post', join(dir, 'post2.md')], { encoding: 'utf8' })
expect(held.includes('already has an entry') && !existsSync(join(dir, 'post2.md')), 'an existing entry of the week is left as it is')

if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log('test:weekly-entry-draft: the draft entry and its post pass')
