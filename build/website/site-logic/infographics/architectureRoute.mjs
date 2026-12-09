// The lines of one picture of the infographic "How Isvara works" on a wide screen (R-CONTENT-030): one drawn line for each arrow,
// routed from the measured boxes. Pure, so a test can draw a fixture without a browser.
//
// The rules of the drawing:
//  - a line leaves and enters a box through the side that faces the other box, and across a gap between two bands it runs in a lane;
//  - boxes in one row of the grid give a straight line;
//  - arrows that leave one box through the same side share one lane and one exit point, like the branches of a tree;
//  - lanes in a gap are ordered so that no two lines cross, found by trying every order (a gap holds a handful of lanes);
//  - every corner is rounded, and the last stretch before a box is long enough to show a shaft behind the arrowhead.
//
// rect: { [boxId]: { x, y, w, h } } in the drawing's own pixels, the box itself; full: { [boxId]: { y, h } } the box with its open
// detail, used for the line that runs down inside a band. band: { [boxId]: band index }.
// Returns [{ id, d, points }]: `d` is an SVG path whose last point is the arrow's tip, `points` the corners of the line before rounding.

export const RADIUS = 10;     // the rounding of a corner
export const HEAD = 14;       // the length of the arrowhead
export const SHAFT = 26;      // the least straight stretch before the arrowhead, after the last corner
export const SPACE = 14;      // the least distance between two lines that touch one side of a box

const EPS = 0.5;
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(lo, hi));

/** The path of a line through points, with rounded corners. */
export function rounded(points, radius = RADIUS) {
  const p = points.filter((pt, i) => i === 0 || Math.abs(pt[0] - points[i - 1][0]) > 1e-6 || Math.abs(pt[1] - points[i - 1][1]) > 1e-6);
  if (p.length < 2) return '';
  let d = `M${r(p[0][0])},${r(p[0][1])}`;
  for (let i = 1; i < p.length - 1; i++) {
    const [a, b, c] = [p[i - 1], p[i], p[i + 1]];
    const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const k = Math.min(radius, l1 / 2, l2 / 2);
    const s = [b[0] - ((b[0] - a[0]) / l1) * k, b[1] - ((b[1] - a[1]) / l1) * k];
    const e = [b[0] + ((c[0] - b[0]) / l2) * k, b[1] + ((c[1] - b[1]) / l2) * k];
    d += ` L${r(s[0])},${r(s[1])} Q${r(b[0])},${r(b[1])} ${r(e[0])},${r(e[1])}`;
  }
  const last = p[p.length - 1];
  return `${d} L${r(last[0])},${r(last[1])}`;
}
const r = (n) => Math.round(n * 10) / 10;

/** The segments of a polyline, each { x1, y1, x2, y2 }. */
const segments = (pts) => pts.slice(1).map((q, i) => ({ x1: pts[i][0], y1: pts[i][1], x2: q[0], y2: q[1] }));

/** True when two segments of different lines cross or run along one another (a touch at an end of a line is a join). */
export function segmentsClash(s, t) {
  const sh = Math.abs(s.y1 - s.y2) < EPS;
  const th = Math.abs(t.y1 - t.y2) < EPS;
  const [sx0, sx1] = [Math.min(s.x1, s.x2), Math.max(s.x1, s.x2)];
  const [sy0, sy1] = [Math.min(s.y1, s.y2), Math.max(s.y1, s.y2)];
  const [tx0, tx1] = [Math.min(t.x1, t.x2), Math.max(t.x1, t.x2)];
  const [ty0, ty1] = [Math.min(t.y1, t.y2), Math.max(t.y1, t.y2)];
  if (sh && th) return Math.abs(s.y1 - t.y1) < EPS && Math.min(sx1, tx1) - Math.max(sx0, tx0) > EPS;
  if (!sh && !th) return Math.abs(s.x1 - t.x1) < EPS && Math.min(sy1, ty1) - Math.max(sy0, ty0) > EPS;
  const [h, v] = sh ? [s, t] : [t, s];
  const [hx0, hx1] = [Math.min(h.x1, h.x2), Math.max(h.x1, h.x2)];
  const [vy0, vy1] = [Math.min(v.y1, v.y2), Math.max(v.y1, v.y2)];
  return v.x1 > hx0 + EPS && v.x1 < hx1 - EPS && h.y1 > vy0 + EPS && h.y1 < vy1 - EPS;
}

/** How many pairs of lines of different arrows clash. Lines of one tree (one source and side) may share their trunk. */
export function clashes(lines, tree = (l) => l.id) {
  let n = 0;
  for (let i = 0; i < lines.length; i++) for (let j = i + 1; j < lines.length; j++) {
    if (tree(lines[i]) === tree(lines[j])) continue;
    const a = segments(lines[i].points);
    const b = segments(lines[j].points);
    if (a.some((s) => b.some((t) => segmentsClash(s, t)))) n++;
  }
  return n;
}

const permutations = (list) => (list.length <= 1 ? [list] : list.flatMap((x, i) => permutations([...list.slice(0, i), ...list.slice(i + 1)]).map((rest) => [x, ...rest])));

/** Spread wanted heights along the side of a box so that each is at least SPACE from the next, as near as possible to what it wants. */
function spread(wants, lo, hi) {
  const order = wants.map((w, i) => ({ w, i })).sort((a, b) => a.w - b.w);
  const ys = order.map((o) => clamp(o.w, lo, hi));
  for (let k = 1; k < ys.length; k++) ys[k] = Math.max(ys[k], ys[k - 1] + SPACE);
  const over = ys.length ? ys[ys.length - 1] - hi : 0;
  if (over > 0) for (let k = ys.length - 1; k >= 0; k--) ys[k] = Math.max(lo + k * SPACE, ys[k] - over);
  const out = [];
  order.forEach((o, k) => { out[o.i] = ys[k]; });
  return out;
}

export function routeArrows(arrows, rect, band, full = {}) {
  const right = (id) => rect[id].x + rect[id].w;
  const bottom = (id) => rect[id].y + rect[id].h;
  const middle = (id) => rect[id].y + rect[id].h / 2;
  const center = (id) => rect[id].x + rect[id].w / 2;
  const fullBottom = (id) => (full[id] ? full[id].y + full[id].h : bottom(id));

  // Which way each arrow goes: down or up inside a band, or across to the band on its right or left.
  const kind = (a) => (band[a.from] === band[a.to] ? (middle(a.from) <= middle(a.to) ? 'down' : 'up') : band[a.to] > band[a.from] ? 'right' : 'left');
  const out = new Map();

  // Inside a band: one straight line, from the box (and its open detail) to the box under it.
  for (const a of arrows) {
    const k = kind(a);
    if (k !== 'down' && k !== 'up') continue;
    const x = center(a.to);
    const pts = k === 'down' ? [[x, fullBottom(a.from)], [x, rect[a.to].y]] : [[x, rect[a.from].y], [x, fullBottom(a.to)]];
    out.set(a.id, { id: a.id, points: pts, gap: null });
  }

  // Across: the arrows that leave one box through one side form a tree.
  const across = arrows.filter((a) => kind(a) === 'right' || kind(a) === 'left');
  const trees = new Map();
  for (const a of across) {
    const side = kind(a) === 'right' ? 'R' : 'L';
    const key = `${a.from}:${side}`;
    if (!trees.has(key)) trees.set(key, { key, from: a.from, side, arrows: [], gap: side === 'R' ? band[a.from] : band[a.from] - 1 });
    trees.get(key).arrows.push(a);
  }
  const treeList = [...trees.values()];

  // The sides of the boxes: each entry is a tree leaving or an arrow entering; its height is what the other end asks for, spread apart.
  const sides = new Map();
  const touch = (box, side, entry) => { const k = `${box}:${side}`; if (!sides.has(k)) sides.set(k, []); sides.get(k).push(entry); };
  for (const t of treeList) {
    t.exit = { kind: 'exit', tree: t };
    touch(t.from, t.side, t.exit);
    for (const a of t.arrows) { a.entry = { kind: 'enter', arrow: a }; touch(a.to, t.side === 'R' ? 'L' : 'R', a.entry); }
  }
  // First the arrivals, as they ask for the middle of the box they come from; then the exits, as they ask for where the arrivals are.
  for (const [k, list] of sides) {
    const [box] = k.split(':');
    const ents = list.filter((e) => e.kind === 'enter');
    if (!ents.length) continue;
    const ys = spread(ents.map((e) => middle(e.arrow.from)), rect[box].y + RADIUS + 2, bottom(box) - RADIUS - 2);
    ents.forEach((e, i) => { e.y = ys[i]; });
  }
  for (const [k, list] of sides) {
    const [box] = k.split(':');
    const exits = list.filter((e) => e.kind === 'exit');
    if (!exits.length) continue;
    const wants = exits.map((e) => {
      const ys = e.tree.arrows.map((a) => a.entry.y);
      const mean = ys.reduce((p, q) => p + q, 0) / ys.length;
      const inside = ys.filter((y) => y >= rect[box].y + RADIUS && y <= bottom(box) - RADIUS).sort((p, q) => Math.abs(p - mean) - Math.abs(q - mean));
      return inside.length ? inside[0] : mean;
    });
    const ys = spread(wants, rect[box].y + RADIUS + 2, bottom(box) - RADIUS - 2);
    exits.forEach((e, i) => { e.y = ys[i]; });
  }
  // A small jog is worse than none: level a pair of ends that are nearly level, where both boxes allow it.
  for (const t of treeList) for (const a of t.arrows) {
    const d = a.entry.y - t.exit.y;
    if (d !== 0 && Math.abs(d) < 9) {
      const lo = rect[a.to].y + RADIUS;
      const hi = bottom(a.to) - RADIUS;
      const alone = t.arrows.length === 1;
      if (alone && t.exit.y >= lo && t.exit.y <= hi) a.entry.y = t.exit.y;
    }
  }

  // The lanes of each gap: the trees that cross it, in the order with no clashes (or the fewest).
  const gaps = new Map();
  for (const t of treeList) { if (!gaps.has(t.gap)) gaps.set(t.gap, []); gaps.get(t.gap).push(t); }
  const build = (t, x) => t.arrows.map((a) => {
    const sx = t.side === 'R' ? right(t.from) : rect[t.from].x;
    const ex = t.side === 'R' ? rect[a.to].x : right(a.to);
    return { id: a.id, tree: t.key, points: [[sx, t.exit.y], [x, t.exit.y], [x, a.entry.y], [ex, a.entry.y]] };
  });
  for (const [, list] of gaps) {
    // The room between the two bands: from the nearest right edge on the left to the nearest left edge on the right.
    const sample = list[0];
    const leftEdge = Math.max(...Object.keys(rect).filter((id) => band[id] === sample.gap).map(right));
    const rightEdge = Math.min(...Object.keys(rect).filter((id) => band[id] === sample.gap + 1).map((id) => rect[id].x));
    const lo = leftEdge + RADIUS + SHAFT + 2;
    const hi = rightEdge - (RADIUS + SHAFT + 2);
    const lane = (i, n) => (n === 1 ? clamp((lo + hi) / 2, lo, hi) : lo + ((hi - lo) * i) / (n - 1));
    let best = null;
    for (const order of permutations(list)) {
      const lines = order.flatMap((t, i) => build(t, lane(i, order.length)));
      const score = clashes(lines, (l) => l.tree);
      if (!best || score < best.score) best = { score, order };
      if (score === 0) break;
    }
    best.order.forEach((t, i) => {
      const x = lane(i, best.order.length);
      for (const l of build(t, x)) out.set(l.id, { ...l, gap: sample.gap });
    });
  }

  return arrows.map((a) => {
    const l = out.get(a.id);
    // A line that is level at both ends is one straight stretch; the lane is not a corner then.
    const pts = l.points.filter((p, i, all) => i === 0 || i === all.length - 1 || !(Math.abs(all[0][1] - all[all.length - 1][1]) < EPS));
    return { id: a.id, points: pts, d: rounded(pts) };
  });
}
