// The weekly refresh's draft What's New entry (R-SITE-003):
//   node scripts/draft-weekly-entry.mjs --changes pages.json [--today YYYY-MM-DD] [--dry-run] [--post post.md]
// pages.json: { added: [{title, href}], changed: [...], corrected: [...] }, written by refresh-report.mjs --pages.
// Adds the entry to site-logic/weekly-changes/changes.json, or with --dry-run prints it and the post and writes nothing.
import { readFileSync, writeFileSync } from 'node:fs'
import { addEntry, draftEntry, postText } from './lib/weekly-entry-draft.mjs'

const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : undefined }
const file = new URL('../site-logic/weekly-changes/changes.json', import.meta.url)
const pages = JSON.parse(readFileSync(arg('--changes') ?? 'pages.json', 'utf8'))
const entry = draftEntry({ today: arg('--today') ?? new Date().toISOString().slice(0, 10), ...pages })
const post = postText(entry)
if (process.argv.includes('--dry-run')) {
  console.log(JSON.stringify(entry, null, 2)); console.log('\n' + post)
} else {
  writeFileSync(file, JSON.stringify(addEntry(JSON.parse(readFileSync(file, 'utf8')), entry), null, 2) + '\n')
  if (arg('--post')) writeFileSync(arg('--post'), post + '\n')
  console.log(`What's New: draft entry ${entry.week} written (${entry.changes.length} changes)`)
}
