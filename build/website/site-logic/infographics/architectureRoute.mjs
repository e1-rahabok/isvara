// The lines of the infographic "How Isvara works" on a wide screen (R-CONTENT-030): one drawn line for each arrow, from the measured
// boxes. Straight down inside a band, across to the next band, one line along the right edge of a band for a box that skips another,
// and one line along the bottom edge back to the knowledge box. Pure, so a test can draw a fixture without a browser.
//
// rect: { [boxId]: { x, y, w, h } } in the drawing's own pixels; band: { [boxId]: band index }; order: { [boxId]: index in its band }.
// Returns [{ id, d }] with `d` an SVG path whose last point is the arrow's tip.

const TIP = 2;

export function routeArrows(arrows, rect, band, order, size) {
  const right = (id) => rect[id].x + rect[id].w;
  const bottom = (id) => rect[id].y + rect[id].h;
  const mid = (id) => rect[id].y + rect[id].h / 2;
  const center = (id) => rect[id].x + rect[id].w / 2;
  const kinds = new Map();
  for (const a of arrows) {
    const same = band[a.from] === band[a.to];
    const kind = same ? (Math.abs(order[a.from] - order[a.to]) === 1 ? 'down' : 'skip') : band[a.to] > band[a.from] ? 'across' : 'back';
    kinds.set(a.id, kind);
  }
  // The side slots: arrows that meet one side of a box share it, spread by the height of the box at the other end.
  const slots = new Map();
  const attach = (box, side, arrow, other) => {
    const k = `${box}:${side}`;
    if (!slots.has(k)) slots.set(k, []);
    slots.get(k).push({ arrow, y: other });
  };
  for (const a of arrows) {
    const kind = kinds.get(a.id);
    if (kind === 'across') { attach(a.from, 'R', a.id, mid(a.to)); attach(a.to, 'L', a.id, mid(a.from)); }
    if (kind === 'skip') { attach(a.from, 'R', a.id, mid(a.to)); attach(a.to, 'R', a.id, mid(a.from)); }
    if (kind === 'back') attach(a.to, 'L', a.id, mid(a.from));
  }
  const slotY = (box, side, arrow) => {
    const list = slots.get(`${box}:${side}`).sort((p, q) => p.y - q.y);
    const i = list.findIndex((s) => s.arrow === arrow);
    return rect[box].y + (rect[box].h * (i + 1)) / (list.length + 1);
  };
  // The x of the vertical stretch of a line across a gap between two bands, and of a line along the right edge of a band.
  const bandRight = {};
  const bandLeft = {};
  for (const id of Object.keys(rect)) {
    const b = band[id];
    bandRight[b] = Math.max(bandRight[b] ?? 0, right(id));
    bandLeft[b] = Math.min(bandLeft[b] ?? Infinity, rect[id].x);
  }
  const across = arrows.filter((a) => kinds.get(a.id) === 'across').sort((p, q) => mid(p.from) - mid(q.from) || mid(p.to) - mid(q.to));
  const crossX = new Map();
  const gaps = new Map();
  for (const a of across) {
    const g = band[a.from];
    if (!gaps.has(g)) gaps.set(g, []);
    gaps.get(g).push(a.id);
  }
  for (const [g, ids] of gaps) {
    const gap = bandLeft[g + 1] - bandRight[g];
    ids.forEach((id, i) => crossX.set(id, bandRight[g] + (gap * (i + 1)) / (ids.length + 1)));
  }
  const skipIndex = new Map();
  const out = [];
  for (const a of arrows) {
    const kind = kinds.get(a.id);
    let d;
    if (kind === 'down') {
      const downward = order[a.from] < order[a.to];
      const x = center(a.from);
      d = downward ? `M${x},${bottom(a.from)} V${rect[a.to].y - TIP}` : `M${x},${rect[a.from].y} V${bottom(a.to) + TIP}`;
    } else if (kind === 'across') {
      const y0 = slotY(a.from, 'R', a.id);
      const y1 = slotY(a.to, 'L', a.id);
      d = `M${right(a.from)},${y0} H${crossX.get(a.id)} V${y1} H${rect[a.to].x - TIP}`;
    } else if (kind === 'skip') {
      const b = band[a.from];
      const n = skipIndex.get(b) ?? 0;
      skipIndex.set(b, n + 1);
      const x = bandRight[b] + 8 + n * 8;
      d = `M${right(a.from)},${slotY(a.from, 'R', a.id)} H${x} V${slotY(a.to, 'R', a.id)} H${right(a.to) + TIP}`;
    } else {
      const y = size.h - 8;
      const x = 6;
      d = `M${center(a.from)},${bottom(a.from)} V${y} H${x} V${slotY(a.to, 'L', a.id)} H${rect[a.to].x - TIP}`;
    }
    out.push({ id: a.id, d });
  }
  return out;
}
