// T-CONTENT-030n (R-CONTENT-030): the lines of the two pictures of "How Isvara works". On a fixture of boxes laid out as the page lays
// them out, every arrow is drawn, no two lines cross or run along one another, every corner is rounded, every arrow has a straight
// shaft before its head, and a planted crossing is found.
//   node ../../qa/test-architecture-route.mjs
import { ARROWS, FIGURES, visible } from '../build/website/site-logic/infographics/architecture.mjs'
import { HEAD, RADIUS, SHAFT, clashes, routeArrows, segmentsClash } from '../build/website/site-logic/infographics/architectureRoute.mjs'

const problems = []
const expect = (ok, name) => { if (!ok) problems.push(name) }

// A box is 260 wide and 92 tall, a row is 92 + 44 apart, a gap between bands is 112. A box with a span covers the rows.
const W = 260, H = 92, ROW = H + 44, GAP = 112
function layout(figure, open = null) {
  const rect = {}, band = {}, full = {}
  const rows = new Map()
  figure.bands.forEach((b, bi) => [...b.boxes, ...b.anchors].forEach((id) => {
    const row = figure.row[id]
    const [r0, r1] = Array.isArray(row) ? row : [row, row]
    const y = (r0 - 1) * ROW + (open && rows.get(id) ? 0 : 0)
    const h = (r1 - r0) * ROW + H
    rect[id] = { x: bi * (W + GAP), y, w: W, h }
    full[id] = { y, h: id === open ? h + 200 : h }
    band[id] = bi
    rows.set(id, row)
  }))
  return { rect, band, full }
}

for (const deployment of [{ answer: true, store: true }, { answer: false, store: false }, { answer: true, store: false }, { answer: false, store: true }]) {
  const shown = visible(deployment)
  for (const figure of FIGURES) {
    const { rect, band, full } = layout(figure)
    const ids = Object.keys(rect)
    const mine = shown.arrows.filter((a) => ids.includes(a.from) && ids.includes(a.to))
    const label = `${figure.id} (answer ${deployment.answer}, store ${deployment.store})`
    const lines = routeArrows(mine, rect, band, full, { w: 900, h: 700 })
    expect(lines.length === mine.length, `${label}: one line for each arrow (${lines.length} of ${mine.length})`)
    const tree = (l) => { const a = mine.find((x) => x.id === l.id); return `${a.from}:${band[a.to] > band[a.from] ? 'R' : 'L'}` }
    expect(clashes(lines, tree) === 0, `${label}: no two lines cross or run along one another`)
    for (const l of lines) {
      expect(l.d.startsWith('M'), `${label}: ${l.id} has a path`)
      // Every corner is rounded: a path with a bend holds a curve.
      expect(l.points.length <= 2 || /Q/.test(l.d), `${label}: ${l.id} has rounded corners`)
      // The last stretch is straight and long enough for the head and a visible shaft.
      const p = l.points, [a, b] = [p[p.length - 2], p[p.length - 1]]
      const last = Math.hypot(b[0] - a[0], b[1] - a[1])
      const bends = p.length > 2
      expect(last >= (bends ? RADIUS + SHAFT : HEAD + SHAFT), `${label}: ${l.id} runs ${Math.round(last)} px before its head, at least ${bends ? RADIUS + SHAFT : HEAD + SHAFT}`)
      // The line starts and ends on an edge of a box.
      const arrow = mine.find((x) => x.id === l.id)
      const onEdge = (id, pt) => { const q = rect[id]; return (Math.abs(pt[0] - q.x) < 1 || Math.abs(pt[0] - (q.x + q.w)) < 1) && pt[1] >= q.y && pt[1] <= q.y + q.h || (Math.abs(pt[1] - q.y) < 1 || Math.abs(pt[1] - (q.y + q.h)) < 1 || Math.abs(pt[1] - (full[id].y + full[id].h)) < 1) && pt[0] >= q.x && pt[0] <= q.x + q.w }
      expect(onEdge(arrow.from, p[0]) && onEdge(arrow.to, p[p.length - 1]), `${label}: ${l.id} runs from a box edge to a box edge`)
    }
    // A line must not run through a box it does not touch.
    for (const l of lines) {
      const arrow = mine.find((x) => x.id === l.id)
      for (const id of ids.filter((i) => i !== arrow.from && i !== arrow.to)) {
        const q = rect[id]
        const hits = l.points.slice(1).some((pt, i) => { const s = { x1: l.points[i][0], y1: l.points[i][1], x2: pt[0], y2: pt[1] }; const inX = Math.max(Math.min(s.x1, s.x2), q.x + 1) < Math.min(Math.max(s.x1, s.x2), q.x + q.w - 1) || (Math.abs(s.x1 - s.x2) < 0.5 && s.x1 > q.x + 1 && s.x1 < q.x + q.w - 1); const inY = Math.max(Math.min(s.y1, s.y2), q.y + 1) < Math.min(Math.max(s.y1, s.y2), q.y + q.h - 1) || (Math.abs(s.y1 - s.y2) < 0.5 && s.y1 > q.y + 1 && s.y1 < q.y + q.h - 1); return inX && inY })
        expect(!hits, `${label}: ${l.id} does not run through the box ${id}`)
      }
    }
  }
}

// A line down inside a band starts under the open detail of the box above it.
{
  const figure = FIGURES[0]
  const { rect, band, full } = layout(figure, 'book')
  const a = ARROWS.find((x) => x.id === 'A01')
  const [l] = routeArrows([a], rect, band, full, { w: 900, h: 700 })
  expect(l.points[0][1] === full.book.y + full.book.h, 'A01 starts below the open detail of the box above')
}

// The check finds what it should: two planted crossing lines, and a planted run along one another.
expect(segmentsClash({ x1: 0, y1: 5, x2: 10, y2: 5 }, { x1: 5, y1: 0, x2: 5, y2: 10 }), 'a planted crossing is found')
expect(segmentsClash({ x1: 0, y1: 5, x2: 10, y2: 5 }, { x1: 4, y1: 5, x2: 12, y2: 5 }), 'a planted overlap is found')
expect(!segmentsClash({ x1: 0, y1: 5, x2: 10, y2: 5 }, { x1: 10, y1: 5, x2: 10, y2: 12 }), 'a join at an end is not a clash')

if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log('test:architecture-route: every line is routed without a crossing, with rounded corners and a shaft before its head')
