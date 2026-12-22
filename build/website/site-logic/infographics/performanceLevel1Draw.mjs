// The SVG of the performance Level 1 drawing (R-DIAGRAM-008). Pure: the content of the export, the links and the words come in as arguments.
import { SIZE, LABEL_AT, places } from './performanceLevel1.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const f = (n) => Math.round(n * 10) / 10;
const GREEN = { fill: '#E4F2E0', stroke: '#2E7D32', ink: '#14331A' };
const GREY = { fill: '#F1F1F1', stroke: '#8A8A8A', ink: '#333333' };
const RED = '#C62828';
const LINE = '#555555';
const ICON = '#0F7B8A';
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
const PAIR_OFFSET = 9;
const GAP = 4;

/** Where the line from `p` along `d` leaves the rectangle `r` (p inside r). */
function exitPoint(r, p, d) {
  let t = Infinity;
  if (d.x > 0) t = Math.min(t, (r.x + r.w - p.x) / d.x); else if (d.x < 0) t = Math.min(t, (r.x - p.x) / d.x);
  if (d.y > 0) t = Math.min(t, (r.y + r.h - p.y) / d.y); else if (d.y < 0) t = Math.min(t, (r.y - p.y) / d.y);
  return { x: p.x + d.x * t, y: p.y + d.y * t };
}

/**
 * `content`: from level1Content. `links`: { box name: [{ href, label }] } for the boxes whose flow exists as a page.
 * `words`: { title, legendScore, legendNone, legendHost, legendOpen, openFlow(label) } for the legend and the labels read aloud.
 */
export function drawLevel1(content, links, words) {
  const spot = places(content.boxes.map((b) => b.name));
  const centre = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
  const has = (a, b) => content.arrows.some((x) => x.from === a && x.to === b);
  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE.width} ${SIZE.height}" width="${SIZE.width}" height="${SIZE.height}" role="group" aria-label="${esc(words.title)}" font-family="${esc(FONT)}" class="dg dg-original" data-diagram="level1" data-original="${SIZE.width}">`);
  out.push(`<defs><marker id="l1-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="context-stroke"/></marker></defs>`);
  out.push(`<rect x="0" y="0" width="${SIZE.width}" height="${SIZE.height}" fill="#FFFFFF"/>`);

  // The arrows first, so a box covers a line that passes behind it. Each carries its word.
  for (const a of content.arrows) {
    const A = spot[a.from], B = spot[a.to];
    if (!A || !B) continue;
    const ca = centre(A), cb = centre(B);
    const dx = cb.x - ca.x, dy = cb.y - ca.y, len = Math.hypot(dx, dy);
    const u = { x: dx / len, y: dy / len }, n = { x: u.y, y: -u.x };
    const off = has(a.to, a.from) ? PAIR_OFFSET : 0;
    const pa = { x: ca.x + n.x * off, y: ca.y + n.y * off }, pb = { x: cb.x + n.x * off, y: cb.y + n.y * off };
    const s = exitPoint(A, pa, u), e = exitPoint(B, pb, { x: -u.x, y: -u.y });
    const s2 = { x: s.x + u.x * GAP, y: s.y + u.y * GAP }, e2 = { x: e.x - u.x * GAP, y: e.y - u.y * GAP };
    const colour = a.hostOnly ? RED : LINE;
    const t = LABEL_AT[`${a.from}|${a.to}`] ?? 0.5;
    const m = { x: s2.x + (e2.x - s2.x) * t, y: s2.y + (e2.y - s2.y) * t };
    const gap = off ? 13 : 12;
    const lx = m.x + n.x * gap, ly = m.y + n.y * gap;
    const anchor = n.x > 0.6 ? 'start' : n.x < -0.6 ? 'end' : 'middle';
    const tx = anchor === 'middle' ? lx : m.x + n.x * 8;
    const ty = anchor === 'middle' ? ly : m.y + n.y * 6;
    out.push(`<g data-link="${esc(a.from)}|${esc(a.to)}" data-arrow="${esc(a.from)}|${esc(a.to)}"><path d="M ${f(s2.x)} ${f(s2.y)} L ${f(e2.x)} ${f(e2.y)}" fill="none" stroke="${colour}" stroke-width="${a.hostOnly ? 2.2 : 1.6}" marker-end="url(#l1-head)"/>`
      + `<text x="${f(tx)}" y="${f(ty)}" text-anchor="${anchor}" dominant-baseline="central" font-size="13" fill="${colour}" stroke="#FFFFFF" stroke-width="4" stroke-linejoin="round" paint-order="stroke" data-arrow-label="${esc(a.from)}|${esc(a.to)}">${esc(a.label)}</text></g>`);
  }

  // The boxes: green with a score, grey and dashed with none. A box with a flow is a link; a box with none is drawn and stays plain.
  for (const b of content.boxes) {
    const r = spot[b.name], tone = b.scored ? GREEN : GREY;
    const flows = links[b.name] ?? [];
    const dash = b.scored ? '' : ' stroke-dasharray="7 5"';
    const rect = `<rect x="${f(r.x)}" y="${f(r.y)}" width="${r.w}" height="${r.h}" rx="9" fill="${tone.fill}" stroke="${tone.stroke}" stroke-width="2"${dash}/>`;
    const cx = r.x + r.w / 2;
    const label = `<text x="${f(cx)}" y="${f(r.y + (flows.length > 1 ? 24 : r.h / 2))}" text-anchor="middle" dominant-baseline="central" font-size="16" font-weight="700" fill="${tone.ink}">${esc(b.name)}</text>`;
    const icon = (href, name) => `<g class="dg-open" aria-hidden="true"><circle cx="${f(r.x + r.w)}" cy="${f(r.y)}" r="10" fill="#FFFFFF" stroke="${ICON}" stroke-width="1.8"/><path d="M ${f(r.x + r.w - 2.5)} ${f(r.y - 4.5)} L ${f(r.x + r.w + 3)} ${f(r.y)} L ${f(r.x + r.w - 2.5)} ${f(r.y + 4.5)}" fill="none" stroke="${ICON}" stroke-width="2"/></g>`;
    if (flows.length === 1) {
      out.push(`<a href="${esc(flows[0].href)}" data-box="${esc(b.name)}" tabindex="0" aria-label="${esc(words.openFlow(flows[0].label))}" class="dg-box">${rect}${label}${icon()}</a>`);
    } else if (flows.length > 1) {
      // Two flows (Guest OS: Windows and Linux): the box opens neither; each flow is its own link inside it.
      const w = (r.w - 36) / flows.length;
      const chips = flows.map((fl, i) => {
        const x = r.x + 12 + i * (w + 12), y = r.y + r.h - 34;
        return `<a href="${esc(fl.href)}" data-box-flow="${esc(b.name)}" tabindex="0" aria-label="${esc(words.openFlow(fl.label))}" class="dg-chip"><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="26" rx="6" fill="#FFFFFF" stroke="${ICON}" stroke-width="1.8"/><text x="${f(x + w / 2)}" y="${f(y + 13)}" text-anchor="middle" dominant-baseline="central" font-size="14" font-weight="600" fill="${tone.ink}">${esc(fl.chip)}</text></a>`;
      }).join('');
      out.push(`<g data-box="${esc(b.name)}">${rect}${label}${chips}</g>`);
    } else {
      out.push(`<g data-box="${esc(b.name)}" data-plain="true">${rect}${label}</g>`);
    }
  }

  // The key, in a strip under the drawing.
  const ky = 806, item = (x) => x;
  out.push(`<g data-key="true"><rect x="12" y="${ky - 26}" width="${SIZE.width - 24}" height="62" rx="9" fill="#FFFFFF" stroke="#C9C9C9" stroke-width="1.2"/>`
    + `<rect x="30" y="${ky - 11}" width="46" height="22" rx="5" fill="${GREEN.fill}" stroke="${GREEN.stroke}" stroke-width="2"/><text x="88" y="${ky}" dominant-baseline="central" font-size="14" fill="#222222">${esc(words.legendScore)}</text>`
    + `<rect x="${item(300)}" y="${ky - 11}" width="46" height="22" rx="5" fill="${GREY.fill}" stroke="${GREY.stroke}" stroke-width="2" stroke-dasharray="7 5"/><text x="${item(358)}" y="${ky}" dominant-baseline="central" font-size="14" fill="#222222">${esc(words.legendNone)}</text>`
    + `<path d="M 590 ${ky} L 636 ${ky}" stroke="${RED}" stroke-width="2.2" marker-end="url(#l1-head)" fill="none"/><text x="648" y="${ky}" dominant-baseline="central" font-size="14" fill="#222222">${esc(words.legendHost)}</text>`
    + `<circle cx="1090" cy="${ky}" r="10" fill="#FFFFFF" stroke="${ICON}" stroke-width="1.8"/><path d="M 1087.5 ${ky - 4.5} L 1093 ${ky} L 1087.5 ${ky + 4.5}" fill="none" stroke="${ICON}" stroke-width="2"/><text x="1110" y="${ky}" dominant-baseline="central" font-size="14" fill="#222222">${esc(words.legendOpen)}</text></g>`);
  out.push('</svg>');
  return out.join('\n') + '\n';
}
