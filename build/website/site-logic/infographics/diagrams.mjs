// The six diagrams of the Book's doors (R-DIAGRAM-003), as data, and the one function that draws any of them (R-DIAGRAM-001).
// A diagram is a grid of boxes and the arrows between them. The words of every box are in this file, taken from Agent E2's knowledge
// and the Book's own chapter names; every box opens a section of the Book through book/diagram-map.json (R-DIAGRAM-002).
// Review times and pillar names come from facts.json, which `npm run check:diagram-facts` compares with Agent E2's export (R-DIAGRAM-003).
import facts from './facts.json' with { type: 'json' };
import { cadenceNodes } from './cadenceMap.mjs';
import { originals, drawOriginal } from './originals.mjs';
import { fileWording } from './diagramWords.mjs';
import { level0Nodes, drawLevel0 } from './healthCheckLevel0.mjs';

const W = 440;           // the width of every drawing: at 375 px it shows at 78%, so a 15-unit font reads at 11.7 px
const PAD = 14, GAP = 12, ROW_GAP = 36, TOP = 44;
const LINE = 20;

const { pillars: P } = facts;

/**
 * The diagrams as data. `wording` reads the words of wording/infographic-other.md (R-WORDING-001): the title and the sentence of each
 * drawing, and the words of the boxes of the SP5 drawing. The other boxes are replaced by the author's original (originals.mjs) and move
 * with it. name: the box as the author's review and diagram-map.json call it. label: the lines drawn in the box. text: what a tap shows and the list repeats.
 */
export function diagrams(wording) {
const pillars = P.join(', ');
const DIAGRAMS = [
  {
    id: 'sp5',
    intro: true,   // the sentence under the title defines SP5 and SDDC, which the drawing's own words use before any list does (R-WS-039)
    title: wording('infographic-other', 'sp5-title'),
    description: wording('infographic-other', 'sp5-description'),
    cols: 6,
    nodes: [
      { name: 'Strategy', label: [wording('infographic-other', 'sp5-strategy-label'), wording('infographic-other', 'sp5-strategy-label-second')], row: 0, col: 0, span: 6, tone: 'a', text: wording('infographic-other', 'sp5-strategy-text') },
      { name: 'Policy', label: wording('infographic-other', 'sp5-policy-label').split('\n'), row: 1, col: 0, span: 2, tone: 'b', text: wording('infographic-other', 'sp5-policy-text') },
      { name: 'People', label: wording('infographic-other', 'sp5-people-label').split('\n'), row: 1, col: 2, span: 2, tone: 'b', text: wording('infographic-other', 'sp5-people-text') },
      { name: 'Process', label: wording('infographic-other', 'sp5-process-label').split('\n'), row: 1, col: 4, span: 2, tone: 'b', text: wording('infographic-other', 'sp5-process-text') },
      { name: 'Availability', label: wording('infographic-other', 'sp5-availability-label').split('\n'), row: 2, col: 0, span: 2, tone: 'c', text: wording('infographic-other', 'sp5-availability-text', { pillar: P[0] }) },
      { name: 'Performance', label: wording('infographic-other', 'sp5-performance-label').split('\n'), row: 2, col: 2, span: 2, tone: 'c', text: wording('infographic-other', 'sp5-performance-text', { pillar: P[1] }) },
      { name: 'Security', label: wording('infographic-other', 'sp5-security-label').split('\n'), row: 2, col: 4, span: 2, tone: 'c', text: wording('infographic-other', 'sp5-security-text', { pillar: P[2] }) },
      { name: 'Capacity', label: wording('infographic-other', 'sp5-capacity-label').split('\n'), row: 3, col: 0, span: 3, tone: 'c', text: wording('infographic-other', 'sp5-capacity-text', { pillar: P[3] }) },
      { name: 'Value', label: wording('infographic-other', 'sp5-value-label').split('\n'), row: 3, col: 3, span: 3, tone: 'c', text: wording('infographic-other', 'sp5-value-text', { pillar: P[4] }) },
      { name: 'Inventory and Configuration', label: wording('infographic-other', 'sp5-inventory-and-configuration-label').split('\n'), row: 4, col: 0, span: 6, tone: 'd', text: wording('infographic-other', 'sp5-inventory-and-configuration-text') },
      { name: 'Platform', label: [wording('infographic-other', 'sp5-platform-label'), wording('infographic-other', 'sp5-platform-label-second')], row: 5, col: 0, span: 6, tone: 'e', text: wording('infographic-other', 'sp5-platform-text') },
    ],
    arrows: [
      { from: 'Strategy', to: 'Policy' }, { from: 'Strategy', to: 'People' }, { from: 'Strategy', to: 'Process' },
      { from: 'Capacity', to: 'Inventory and Configuration' }, { from: 'Value', to: 'Inventory and Configuration' },
      { from: 'Inventory and Configuration', to: 'Platform' },
    ],
  },
  {
    id: 'proactive',
    title: wording('infographic-other', 'proactive-title'),
    description: wording('infographic-other', 'proactive-description'),
    cols: 6,
    nodes: [],   // the boxes are the author's original (originals.mjs)
    arrows: [],
  },
  {
    id: 'cadence',
    title: wording('infographic-other', 'cadence-title'),
    description: wording('infographic-other', 'cadence-description'),
    html: true,
    nodes: cadenceNodes(),
    arrows: [],
  },
  {
    id: 'alert-flow',
    title: wording('infographic-other', 'alert-flow-title'),
    description: wording('infographic-other', 'alert-flow-description'),
    cols: 6,
    nodes: [],   // the boxes are the author's original (originals.mjs)
    arrows: [],
  },
  {
    id: 'pillars',
    title: wording('infographic-other', 'pillars-title'),
    description: wording('infographic-other', 'pillars-description', { pillars }),
    cols: 6,
    nodes: [],   // the boxes are the author's original (originals.mjs)
    arrows: [],
  },
  {
    id: 'consumer-provider',
    title: wording('infographic-other', 'consumer-provider-title'),
    description: wording('infographic-other', 'consumer-provider-description'),
    cols: 6,
    nodes: [
      { name: 'Tenant portal', label: [wording('infographic-other', 'consumer-provider-label-tenant-portal'), wording('infographic-other', 'consumer-provider-label-the-consumer-side')], row: 0, col: 0, span: 6, tone: 'a', text: wording('infographic-other', 'consumer-provider-text-tenants-consume-and-pay-for') },
      { name: 'IaaS management', label: [wording('infographic-other', 'consumer-provider-label-iaas-management')], row: 1, col: 0, span: 6, tone: 'b', text: wording('infographic-other', 'consumer-provider-text-the-services-above-the-platform') },
      { name: 'Private cloud operations', label: [wording('infographic-other', 'consumer-provider-label-private-cloud'), wording('infographic-other', 'consumer-provider-label-operations')], row: 2, col: 0, span: 4, tone: 'c', text: wording('infographic-other', 'consumer-provider-text-day-to-day-running-noc') },
      { name: 'Security operations', label: [wording('infographic-other', 'consumer-provider-label-security'), wording('infographic-other', 'consumer-provider-label-operations-2')], row: 2, col: 4, span: 2, tone: 'c', text: wording('infographic-other', 'consumer-provider-text-threat-compliance-audit-and-events') },
      { name: 'Cloud platform management', label: [wording('infographic-other', 'consumer-provider-label-cloud-platform-management')], row: 3, col: 0, span: 6, tone: 'd', text: wording('infographic-other', 'consumer-provider-text-vcf-as-a-broadcom-product') },
      { name: 'Virtualization', label: [wording('infographic-other', 'consumer-provider-label-virtualization'), wording('infographic-other', 'consumer-provider-label-servers-storage-and-network')], row: 4, col: 0, span: 6, tone: 'e', text: wording('infographic-other', 'consumer-provider-text-the-virtualization-manager-over-servers') },
    ],
    arrows: [
      { from: 'Tenant portal', to: 'IaaS management' }, { from: 'IaaS management', to: 'Private cloud operations' },
      { from: 'IaaS management', to: 'Security operations' },
      { from: 'Private cloud operations', to: 'Cloud platform management' }, { from: 'Security operations', to: 'Cloud platform management' },
      { from: 'Cloud platform management', to: 'Virtualization' },
    ],
  },
  {
    // R-DIAGRAM-007: the author's drawing as drawn (originals.mjs); its words come from Agent E2's export (healthCheckLevel0.mjs), only the title and the sentence are wording.
    id: 'health-check-level-0',
    title: wording('infographic-other', 'health-check-level-0-title'),
    description: wording('infographic-other', 'health-check-level-0-description'),
    designed: true,   // drawn by healthCheckLevel0.mjs: the author's meaning, the site's look
    ...level0Nodes(),
  },
];

// The drawings ported from their originals at the original's positions (originals.mjs): their boxes and words are the original's.
const ORIGINALS = originals(wording);
for (const d of DIAGRAMS) {
  const o = ORIGINALS[d.id];
  if (!o) continue;
  d.original = true;
  d.corrected = o.corrected;
  if (o.nodes) { d.nodes = o.nodes; d.arrows = []; }
}

return DIAGRAMS;
}

/** The diagrams with the words of the wording file, for the checks and the scripts that read them from the folder. */
export const DIAGRAMS = diagrams(fileWording);

export const ids = () => DIAGRAMS.map((d) => d.id);
export const diagramOf = (id) => DIAGRAMS.find((d) => d.id === id);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const TONE = { a: 'var(--accent)', b: 'var(--ink3)', c: 'var(--ink2)', d: 'var(--mute)', e: 'var(--ink3)', f: 'var(--danger, #b3261e)' };

/** The laid-out boxes: x, y, w, h of each node. Columns share the width; a row is as tall as its tallest box. */
export function layout(d, drawn = d.nodes) {
  const colW = (W - 2 * PAD - (d.cols - 1) * GAP) / d.cols;
  const rows = [...new Set(drawn.map((n) => n.row))].sort((a, b) => a - b);
  const heightOf = Object.fromEntries(rows.map((r) => [r, Math.max(...drawn.filter((n) => n.row === r).map((n) => n.label.length * LINE + 14))]));
  let y = TOP;
  const top = {};
  for (const r of rows) { top[r] = y; y += heightOf[r] + ROW_GAP; }
  const boxes = Object.fromEntries(drawn.map((n) => {
    const span = n.span ?? 1;
    return [n.name, { ...n, x: PAD + n.col * (colW + GAP), y: top[n.row], w: span * colW + (span - 1) * GAP, h: heightOf[n.row] }];
  }));
  const bottom = rows.length ? top[rows[rows.length - 1]] + heightOf[rows[rows.length - 1]] : TOP;
  return { boxes, height: bottom + 16 };
}

const edge = (b, tx, ty) => {
  // Where the line from the centre of box b towards (tx, ty) leaves b.
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2, dx = tx - cx, dy = ty - cy;
  if (dx === 0 && dy === 0) return [cx, cy];
  const k = Math.min(dx === 0 ? Infinity : (b.w / 2) / Math.abs(dx), dy === 0 ? Infinity : (b.h / 2) / Math.abs(dy));
  return [cx + dx * k, cy + dy * k];
};
const f = (n) => Math.round(n * 10) / 10;

function arrowPath(a, A, B) {
  if (a.via === 'right' || a.via === 'left') {
    const right = a.via === 'right';
    const x = right ? W - 6 : 6;
    const [x1] = [right ? A.x + A.w : A.x];
    const x2 = right ? B.x + B.w : B.x;
    const y1 = A.y + A.h / 2, y2 = B.y + B.h / 2;
    return `M ${f(x1)} ${f(y1)} H ${x} V ${f(y2)} H ${f(x2 + (right ? 5 : -5))}`;
  }
  const [x1, y1] = edge(A, B.x + B.w / 2, B.y + B.h / 2);
  const [x2, y2] = edge(B, A.x + A.w / 2, A.y + A.h / 2);
  return `M ${f(x1)} ${f(y1)} L ${f(x2)} ${f(y2)}`;
}

/**
 * The SVG of one diagram. `links` maps a box name to the href of its section; a box with no link is not drawn (R-DIAGRAM-002), and
 * neither is an arrow to it. Every word is SVG text. Colours are the site's variables, so both themes follow.
 */
const wording = fileWording;
export function drawDiagram(d, links) {
  if (d.original) return drawOriginal(d, links);
  if (d.designed) return drawLevel0(d, links, (label, href) => (/^\/infographics\//.test(href) ? wording('infographic-other', 'box-drawing-label', { label }) : wording('infographic-other', 'box-link-label', { label })));
  const drawn = d.nodes.filter((n) => links[n.name]);
  const { boxes, height } = layout(d, drawn);
  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${f(height)}" width="${W}" height="${f(height)}" role="group" aria-label="${esc(d.title)}" font-family="inherit" class="dg" data-diagram="${esc(d.id)}">`);
  out.push('<defs><marker id="dg-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="context-stroke"/></marker></defs>');
  out.push(`<text x="${PAD}" y="26" font-size="17" font-weight="700" fill="var(--ink)">${esc(d.title)}</text>`);
  for (const a of d.arrows) {
    const A = boxes[a.from], B = boxes[a.to];
    if (!A || !B) continue;
    const stroke = a.tone === 'alert' ? 'var(--danger, #b3261e)' : 'var(--mute)';
    out.push(`<path data-link="${esc(a.from)}|${esc(a.to)}" d="${arrowPath(a, A, B)}" fill="none" stroke="${stroke}" stroke-width="1.6" marker-end="url(#dg-head)"/>`);
    if (a.label) {
      // The word on an arrow (R-DIAGRAM-007): at the middle of the line, above it, as SVG text.
      const [x1, y1] = edge(A, B.x + B.w / 2, B.y + B.h / 2), [x2, y2] = edge(B, A.x + A.w / 2, A.y + A.h / 2);
      out.push(`<text x="${f((x1 + x2) / 2)}" y="${f((y1 + y2) / 2 - 6)}" text-anchor="middle" font-size="13" fill="var(--ink2)" data-arrow-label="${esc(a.from)}|${esc(a.to)}">${esc(a.label)}</text>`);
    }
  }
  for (const n of Object.values(boxes)) {
    const lines = n.label.map((t, i) => `<text x="${f(n.x + n.w / 2)}" y="${f(n.y + 22 + i * LINE)}" text-anchor="middle" font-size="${i === 0 ? 16 : 15}" font-weight="${i === 0 ? 700 : 400}" fill="var(--ink)">${esc(t)}</text>`).join('');
    const label = n.label.join(' ');
    // The name read aloud says where the box goes: another drawing of the site, or a section of the Book (R-DIAGRAM-011).
    const toDrawing = /^\/infographics\//.test(links[n.name]);
    const aloud = toDrawing ? wording('infographic-other', 'box-drawing-label', { label }) : wording('infographic-other', 'box-link-label', { label });
    // The marker of a box that opens (R-DIAGRAM-011), the same circled arrow as the performance drawing, at the top right corner; it carries no words.
    const marker = d.marker ? `<g class="dg-open" aria-hidden="true"><circle cx="${f(n.x + n.w)}" cy="${f(n.y)}" r="10" fill="#FFFFFF" stroke="#0F7B8A" stroke-width="1.8"/><path d="M ${f(n.x + n.w - 2.5)} ${f(n.y - 4.5)} L ${f(n.x + n.w + 3)} ${f(n.y)} L ${f(n.x + n.w - 2.5)} ${f(n.y + 4.5)}" fill="none" stroke="#0F7B8A" stroke-width="2"/></g>` : '';
    out.push(`<a href="${esc(links[n.name])}" data-box="${esc(n.name)}" tabindex="0" aria-label="${esc(aloud)}" class="dg-box"><rect x="${f(n.x)}" y="${f(n.y)}" width="${f(n.w)}" height="${f(n.h)}" rx="8" fill="var(--panel2)" stroke="${TONE[n.tone] ?? 'var(--mute)'}" stroke-width="1.6"/>${lines}${marker}</a>`);
  }
  out.push('</svg>');
  return out.join('\n') + '\n';
}

/** The text of every drawn box, for the list under the drawing and for the checks. */
export const diagramTexts = (d, links = Object.fromEntries(d.nodes.map((n) => [n.name, true]))) =>
  d.nodes.filter((n) => links[n.name]).map((n) => ({ name: n.name, label: n.label.reduce((a, t) => a + (/^[A-Z]/.test(t) ? '. ' : ' ') + t), text: n.text }));

/** The boxes with no section: they are left out of the drawing, and the page says where it stops. */
export const omitted = (d, links) => d.nodes.filter((n) => !links[n.name]).map((n) => n.name);
