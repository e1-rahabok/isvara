// R-PERF-002, T-PERF-002d: a Book page's text is sent once. Reads the built page of that address in the build output and counts the address of its first
// figure: the figure's own `id` and its `src` make two; a second copy of the text in the page's data would add more.
//   node ../../qa/check-book-text-once.mjs            the real build
//   node ../../qa/check-book-text-once.mjs --selftest  a page with the text twice must fail
import { readFileSync } from 'node:fs'

export const count = (html) => html.split('fig-image46').length - 1
export const problems = (html) => {
  const n = count(html)
  return n === 1 ? [] : [`/read/part-3/cpu/architecture: the first figure's id is in the page ${n} times; it must be once, so the text is sent once`]
}

if (process.argv.includes('--selftest')) {
  const once = '<p><img id="fig-image46" src="x"></p>'
  const twice = once + '<script>self.__next_f.push([1,"<img id=\\"fig-image46\\" src=x>"])</script>'
  if (problems(once).length || !problems(twice).length) { console.error('FAIL selftest: one copy must pass and two must fail'); process.exit(1) }
  console.log('check-book-text-once: selftest passes')
} else {
  const bad = problems(readFileSync(['.next', 'server', 'app', 'read', 'part-3', 'cpu', 'architecture.html'].join('/'), 'utf8'))
  for (const p of bad) console.error(`FAIL ${p}`)
  if (bad.length) process.exit(1)
  console.log('check-book-text-once: the text of /read/part-3/cpu/architecture is sent once')
}
