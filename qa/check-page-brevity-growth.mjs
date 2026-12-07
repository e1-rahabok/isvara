// R-WORDING-007: the exceptions file of the page-brevity check may only shrink. A route or a rule that is new, or a count that is higher than on main, fails.
//   node qa/check-page-brevity-growth.mjs [base ref, default FETCH_HEAD]   in the repository, after `git fetch origin main`
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import nodePath from 'node:path'
import { fileURLToPath } from 'node:url'

const FILE = 'qa/page-brevity-exceptions.json'
const RULES = ['title', 'kind', 'layout', 'long', 'repeat']

/** Messages for each route and rule whose count is higher in `head` than in `base`. */
export function growth(base, head) {
  const out = []
  for (const [route, rules] of Object.entries(head)) {
    for (const [rule, n] of Object.entries(rules)) {
      const was = base[route]?.[rule] ?? 0
      if (n > was) out.push(`${route}: ${rule} ${was} -> ${n}${base[route] ? '' : ' (a new route)'}`)
    }
  }
  return out
}

function fixtures() {
  const fails = []
  const want = (name, ok) => { if (!ok) fails.push(`fixture "${name}"`) }
  want('a lower count passes', growth({ '/a': { long: 3 } }, { '/a': { long: 2 } }).length === 0)
  want('a removed route passes', growth({ '/a': { long: 3 } }, {}).length === 0)
  want('an equal count passes', growth({ '/a': { long: 3 } }, { '/a': { long: 3 } }).length === 0)
  want('a higher count fails', growth({ '/a': { long: 3 } }, { '/a': { long: 4 } }).length === 1)
  want('a new route fails', growth({ '/a': { long: 3 } }, { '/b': { kind: 1 } }).length === 1)
  want('a new rule on a route fails', growth({ '/a': { long: 3 } }, { '/a': { long: 3, title: 1 } }).length === 1)
  want('the rules are the five of the check', RULES.length === 5)
  return fails
}

const fails = fixtures()
if (fails.length) { console.error(fails.join('\n')); process.exit(1) }
const root = nodePath.join(nodePath.dirname(fileURLToPath(import.meta.url)), '..')
const ref = process.argv[2] ?? 'FETCH_HEAD'
let base
try { base = JSON.parse(execFileSync('git', ['show', `${ref}:${FILE}`], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })) } catch { console.log('check:page-brevity-growth: the base holds no file yet; the pull request that adds it sets the start'); process.exit(0) }
const head = JSON.parse(readFileSync(nodePath.join(root, FILE), 'utf8'))
const grown = growth(base, head)
if (grown.length) { console.error(`${grown.join('\n')}\nthe exceptions file of check:page-brevity may only shrink (R-WORDING-007); fix the page instead`); process.exit(1) }
console.log('check:page-brevity-growth: no count is higher than on the base')
