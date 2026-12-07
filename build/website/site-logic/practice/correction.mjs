// The correction block under the home page's quote of the week (R-SITE-002, T-SITE-002i; the author, 2026-12-07).
// Text only, never written here: the author's line of the CIO brief's correction that answers the week's belief (leaders.json, matched on
// the belief), else the Book's sentences of the quote and those after it in the same paragraph. Two or three sentences. The page adds
// the opening "The above is wrong. Reason is" from wording/home.md.

/** The sentences of a text: a stop, then a space and a capital letter, a digit or an opening quotation mark. */
export const sentencesOf = (text) => text.replace(/\s+/g, ' ').trim().split(/(?<=[.!?]["”’]?)\s+(?=[A-Z0-9“"‘(])/).filter(Boolean)

const MAX = 3
const MIN = 2

/** A CIO brief line opens with its title between double quotation marks and then goes on: the marks go, the title ends with a stop,
 *  and a title that is a question is left out, because a question does not follow "Reason is". */
function fromLeader(line) {
  const m = /^\s*["“]([^"”]+)["”]\.?\s*(.*)$/s.exec(line)
  if (!m) return line.trim()
  const title = m[1].trim(), rest = m[2].trim()
  if (/\?$/.test(title) && rest) return rest
  return `${/[.!?]$/.test(title) ? title : `${title}.`}${rest ? ` ${rest}` : ''}`
}

function fromBook(week) {
  const flat = (s) => s.replace(/\s+/g, ' ').trim()
  const first = sentencesOf(week.quote)[0]
  const out = []
  let started = false
  for (const p of week.paragraphs) {
    const ss = sentencesOf(p)
    let from = 0
    if (!started) {
      from = ss.findIndex((s) => flat(s) === flat(first) || flat(s).startsWith(flat(first)))
      if (from < 0) continue
      started = true
    }
    for (const s of ss.slice(from)) if (out.length < MAX) out.push(s)
    if (out.length >= MIN) break
  }
  return out.join(' ')
}

/** The correction of a week: a string of two or three sentences, or null for a week with no belief (a method). */
export function correctionFor(week, leaders) {
  if (!week.strike) return null
  const leader = leaders.find((l) => l.strike === week.strike)
  const text = leader ? sentencesOf(fromLeader(leader.line)).slice(0, MAX).join(' ') : fromBook(week)
  return text || null
}
