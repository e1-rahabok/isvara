// The Core Web Vitals assertion of the pull request's Lighthouse run (R-PERF-001, T-PERF-001a, T-PERF-001b, T-PERF-003c).
//
//   node ../../qa/lighthouse-assert.mjs <dir>   <dir> holds <page>-<n>.json reports, five runs of each page (three in older reports); the median of each measure is judged
//
// A report is Lighthouse's JSON output on its mobile profile. LCP and TBT come in milliseconds, CLS is unitless.
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export const LIMITS = { lcpMs: 2500, cls: 0.1, tbtMs: 200 }
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com']

export function median(values) {
  const v = values.filter((n) => Number.isFinite(n)).sort((a, b) => a - b)
  if (!v.length) return NaN
  const mid = Math.floor(v.length / 2)
  return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2
}

const numeric = (report, id) => report?.audits?.[id]?.numericValue

// The problems of one page: each names the page and the measure. An empty list passes.
export function assertPage(page, reports, limits = LIMITS) {
  const problems = []
  if (!reports.length) return [`${page}: no report`]
  const lcp = median(reports.map((r) => numeric(r, 'largest-contentful-paint')))
  const cls = median(reports.map((r) => numeric(r, 'cumulative-layout-shift')))
  const tbt = median(reports.map((r) => numeric(r, 'total-blocking-time')))
  if (!(lcp <= limits.lcpMs)) problems.push(`${page}: LCP ${Math.round(lcp)} ms is over ${limits.lcpMs} ms`)
  if (!(cls <= limits.cls)) problems.push(`${page}: CLS ${cls.toFixed(3)} is over ${limits.cls}`)
  if (!(tbt <= limits.tbtMs)) problems.push(`${page}: Total Blocking Time ${Math.round(tbt)} ms is over ${limits.tbtMs} ms`)
  const fonts = new Set()
  for (const r of reports) {
    for (const item of r?.audits?.['network-requests']?.details?.items ?? []) {
      let host = ''
      try { host = new URL(item.url).host } catch { /* not an address */ }
      if (FONT_HOSTS.includes(host)) fonts.add(host)
    }
  }
  for (const host of fonts) problems.push(`${page}: a font comes from ${host} (R-PERF-003)`)
  return problems
}

export function assertDirectory(dir, limits = LIMITS) {
  const pages = new Map()
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
    const page = file.replace(/-\d+\.json$/, '')
    if (!pages.has(page)) pages.set(page, [])
    pages.get(page).push(JSON.parse(readFileSync(`${dir}/${file}`, 'utf8')))
  }
  if (!pages.size) return [`${dir}: no report`]
  return [...pages].flatMap(([page, reports]) => assertPage(page, reports, limits))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2]
  if (!dir) { console.error('usage: node ../../qa/lighthouse-assert.mjs <dir>'); process.exit(2) }
  const problems = assertDirectory(dir)
  for (const p of problems) console.error(`FAIL ${p}`)
  if (problems.length) process.exit(1)
  console.log('lighthouse-assert: every page is inside the Core Web Vitals limits')
}
