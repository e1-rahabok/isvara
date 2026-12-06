// Draws the rough sketches of design/design-directions.md from one list of parts per sketch, and writes the
// same parts as text under each image, in the style of build/website/scripts/draw-wireframes.mjs: grey boxes on the real
// screen grid. A sketch adds two things a wireframe does not need: a thick outline on the part that carries
// the direction's big idea, and marks drawn inside a part (lines, dots, cells, struck text), each with the
// words that describe it. Edit SKETCHES below, never an SVG or a generated text block.
//
//   node build/website/scripts/draw-directions.mjs          redraw design/directions/*.svg and the text blocks
//   node build/website/scripts/draw-directions.mjs --check  exit 1 if an image or a text block is out of date (CI)
//
// A sketch is a desktop screen 1,440 pixels wide with a 12-column grid inside a 1,200 pixel content width.
// A part names its columns (c = first column, w = columns wide) and its top and height in screen pixels.
// A mark is placed in screen pixels. A line of a part that starts with "~" is drawn struck through.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const DOC = join(ROOT, 'design', 'design-directions.md');
const OUT = join(ROOT, 'design', 'directions');

const S = { w: 1440, cols: 12, content: 1200, gap: 24, k: 2 / 3 };
const MARGIN = (S.w - S.content) / 2;
const COL = (S.content - S.gap * (S.cols - 1)) / S.cols;
const colX = (c) => MARGIN + (c - 1) * (COL + S.gap);
const colW = (w) => w * COL + (w - 1) * S.gap;

const HEADER = { c: 1, w: 12, y: 0, h: 64, kind: 'header', t: 'Header', l: ['isvara · Read · Ask · Applications · Practice · Tools · How it\'s built · Downloads · About us · Search ⌘K · theme'] };

// The cross-section of direction 1: six layers, four resources, and how deep the knowledge base is in each
// cell today (3 deep, 2 partial, 1 little, 0 none), read from the knowledge model's table Areas and coverage.
const LAYERS = [
  ['Application', 'application teams'],
  ['Guest OS', 'Windows and Linux teams'],
  ['VM: the virtual motherboard', 'VMware team'],
  ['ESXi host', 'VMware team'],
  ['Cluster', 'VMware team'],
  ['Physical', 'server, network, storage teams'],
];
const SHAFTS = ['CPU', 'Memory', 'Storage', 'Network'];
const DEPTH = [
  [0, 0, 0, 0],
  [2, 2, 2, 1],
  [3, 3, 3, 2],
  [3, 3, 3, 2],
  [3, 3, 2, 1],
  [1, 1, 1, 0],
];

function strips(x, y, w, n, gap, beliefs) {
  // Rows of the board of beliefs: a struck belief, a verdict and a link, separated by rules.
  return beliefs.slice(0, n).map((b, i) => ({ type: 'strip', x, y: y + i * gap, w, text: b[0], verdict: b[1] }));
}

const SKETCHES = [
  {
    id: 'cross-section-home', title: 'Direction 1: the cross-section, home page', address: '/', h: 880,
    parts: [
      HEADER,
      { c: 1, w: 12, y: 80, h: 56, t: 'Lead line', l: ['Every team sees one layer. The drawing shows all of them, and the path a problem takes.'] },
      { c: 1, w: 9, y: 152, h: 592, kind: 'idea', t: 'The cross-section: layers down, resources across', l: [] },
      { c: 10, w: 3, y: 152, h: 292, t: 'Selected cell: VM × Storage', l: ['How it works: n articles', 'How it is measured: n', 'How it is managed: n', 'How it fails: n flows', 'Start here →'] },
      { c: 10, w: 3, y: 460, h: 140, kind: 'input', t: 'Ask at this layer', l: ['Ask about VM × Storage', 'or drop a screenshot here'] },
      { c: 10, w: 3, y: 616, h: 128, t: 'This week', l: ['Cells with changes are marked', 'n added · n changed'] },
      { c: 1, w: 12, y: 760, h: 92, t: 'Across every layer: how it is managed', l: ['Performance · Capacity · Availability · Security · Value', 'The KPIs, class of service and the limits of the catalog'] },
    ],
    marks: [
      { type: 'section', x: 132, y: 186, w: 870, h: 548, t: 'Six layers from Application to Physical, each named with the team that reads it; four columns CPU, Memory, Storage, Network; each cell shaded by how many articles it holds, dashed when it holds none yet and links to Contribute' },
      { type: 'trace', t: 'One storage problem traced down the Storage column: the application is slow, the Guest OS shows a long queue, the VM reads 40 ms, the ESXi host splits it in its latency stack, the array reads 2 ms' },
    ],
  },
  {
    id: 'correction-home', title: 'Direction 2: the correction, home page', address: '/', h: 952,
    parts: [
      HEADER,
      { c: 1, w: 12, y: 84, h: 56, kind: 'idea', t: 'The answer', l: ['Operations still run on complaints, alerts and firefighting. There is an answer: from reactive to proactive, from alert-driven to insight-driven.'] },
      { c: 1, w: 8, y: 156, h: 236, kind: 'idea', t: 'Quote of the week', l: ['~"Our SLA is cluster availability 99.95%."', 'SLA is not measured on infrastructure.', 'A vSphere cluster running 1000 VM does not have 1 SLA. It has 1000 SLA.', 'To take to your team: how many of our VMs met their SLA this month?', 'Read why · Ask about it · Share'] },
      { c: 9, w: 4, y: 156, h: 110, kind: 'input', t: 'For a CIO: the SP5 corrections', l: ['Eleven corrections on one page', 'Print · Send to my team'] },
      { c: 9, w: 4, y: 282, h: 110, kind: 'input', t: 'Quiz of the week', l: ['Five questions on this correction', 'Your score, shareable, against others'] },
      { c: 1, w: 8, y: 408, h: 196, t: 'The evidence', l: ['One cluster, each VM measured against its own SLA,', 'from the knowledge file; sample data, labelled'] },
      { c: 9, w: 4, y: 408, h: 196, t: 'Who stands behind it', l: ['Operationalize Your World: a framework,', 'workshops and a curriculum for VCF;', 'the author\'s books', 'Not an official Broadcom publication'] },
      { c: 1, w: 12, y: 620, h: 212, t: 'The board of corrections', l: ['The author\'s SP5 corrections, one row each, each linking to its page of the Book'] },
      { c: 1, w: 12, y: 848, h: 76, kind: 'input', t: 'Check a claim', l: ['Paste a sentence or a paragraph copied from a blog, a forum post or a vendor note', 'Agent E2 says where it agrees with the knowledge base and where not, with sources'] },
    ],
    marks: [
      { type: 'scatter', x: 140, y: 472, w: 640, h: 116, n: 90, dark: 6, seed: 7, t: 'One dot per VM in one cluster: most meet their SLA, a few miss it while the cluster reads up' },
      ...strips(140, 700, 1160, 5, 26, [
        ['"No alert fired, so all is well."', 'wrong'],
        ['"One dashboard for the whole team."', 'wrong'],
        ['"Keep utilization at 80%."', 'wrong'],
        ['"Agree the SLA first."', 'misleading'],
        ['"Automate first, then operate."', 'wrong'],
      ]).map((m, i) => (i === 0 ? { ...m, t: 'Rows of mistakes, each struck through, with its verdict (wrong or misleading) and a link to the page of the Book that corrects it' } : m)),
    ],
  },
  {
    id: 'correction-article', title: 'Direction 2: the correction, a page of the Book', address: '/read/part-3/cpu#architecture', h: 760,
    parts: [
      HEADER,
      { c: 1, w: 12, y: 80, h: 56, t: 'Trail', l: ['The Book / Technology / CPU · Part 3, CPU: Architecture'] },
      { c: 9, w: 4, y: 152, h: 150, kind: 'input', t: 'Actions', l: ['Ask about this', 'Download the book', 'Report a mistake'] },
      { c: 1, w: 8, y: 152, h: 470, t: 'The page, at reading width', l: ['The Word book\'s text, unchanged', 'Links beside the paragraphs that name another page'] },
      { c: 9, w: 4, y: 318, h: 304, t: 'Margin notes, beside their paragraph', l: [] },
      { c: 1, w: 12, y: 638, h: 92, t: 'End of the page', l: ['Next page in the Book · the courses that use it · last changed'] },
    ],
    marks: [
      { type: 'textlines', x: 140, y: 234, w: 760, h: 370, t: 'The Book\'s text as lines, in paragraphs' },
      { type: 'note', x: 950, y: 370, w: 350, h: 60, text: 'Limits: the catalog\'s bands', t: 'Beside a paragraph that names a limit: the catalog\'s band bar' },
      { type: 'note', x: 950, y: 446, w: 350, h: 60, text: 'Read first: The World of Metrics', t: 'Beside the paragraph that builds on it: the page to read first' },
      { type: 'note', x: 950, y: 522, w: 350, h: 60, text: 'Figure, full size', t: 'Beside a figure: open it full size' },
    ],
  },
  {
    id: 'live-estate-home', title: 'Direction 3: the live estate, home page', address: '/', h: 880,
    parts: [
      HEADER,
      { c: 1, w: 12, y: 80, h: 56, t: 'Label', l: ['Sample estate: 4 clusters, 21 hosts, 746 VMs, one recorded week. Sample data, labelled on every view.'] },
      { c: 1, w: 4, y: 152, h: 282, t: 'What the dashboard shows', l: ['Cluster utilization 42%, all green', 'The usual view of a private cloud'] },
      { c: 5, w: 8, y: 152, h: 442, kind: 'idea', t: 'Who waited', l: ['One dot per VM, in its cluster; the colour is the band of its worst wait, from the catalog'] },
      { c: 1, w: 4, y: 450, h: 144, t: 'Three cluster scores', l: ['Performance · Consumption · Risk', 'Each 0 to 100, from the catalog\'s models', 'Each opens the article on its model'] },
      { c: 1, w: 12, y: 610, h: 60, kind: 'input', t: 'The week', l: ['Mon · Tue · Wed · Thu · Fri · Sat · Sun · ▶ play · recorded readings, never simulated'] },
      { c: 1, w: 6, y: 686, h: 166, kind: 'when', t: 'A VM, once clicked', l: ['Its worst wait and its band', 'Why: the article on that counter', 'The belief it breaks, struck', 'Ask about this VM'] },
      { c: 7, w: 6, y: 686, h: 166, kind: 'input', t: 'Your own estate', l: ['Drop an RVTools export and the four counters:', 'the same view, scored the same way', 'Or open the PCM demo, which reads a live lab'] },
    ],
    marks: [
      { type: 'flat', x: 140, y: 250, w: 340, h: 160, t: 'A flat utilization line over the week' },
      { type: 'islands', x: 560, y: 220, w: 740, h: 360, t: 'Four clusters drawn as fields of dots; most dots pale, a few dark where a VM waited' },
    ],
  },
  {
    id: 'field-journal-home', title: 'Direction 4: the field journal, home page', address: '/', h: 880,
    parts: [
      HEADER,
      { c: 1, w: 12, y: 80, h: 92, kind: 'idea', t: 'Masthead', l: ['isvara · the field reference for running a large private cloud', 'Edition of week 48, 2026 · 288 entries · n added · n corrected'] },
      { c: 1, w: 7, y: 188, h: 440, t: 'Lead entry', l: ['A long read, set as a reference book sets it'] },
      { c: 8, w: 2, y: 188, h: 440, t: 'Margin', l: ['Notes beside the text'] },
      { c: 10, w: 3, y: 188, h: 440, t: 'In this edition', l: ['Added · Changed · Corrected', 'The index: Architecture,', 'IT management, Product', 'Today\'s question'] },
      { c: 1, w: 12, y: 644, h: 132, t: 'Plates', l: ['Field charts from the knowledge files, each a door to its entry'] },
      { c: 1, w: 12, y: 792, h: 60, kind: 'input', t: 'Ask the reference', l: ['A question, a screenshot or a CSV file; the answer cites its entries'] },
    ],
    marks: [
      { type: 'textlines', x: 140, y: 262, w: 640, h: 210, cap: true, t: 'Columns of text with a drop capital' },
      { type: 'plate', x: 140, y: 486, w: 640, h: 126, text: 'Plate: a field chart, its caption and sample', t: 'A figure plate inside the lead entry' },
      { type: 'bars', x: 842, y: 262, w: 170, h: 350, t: 'Short notes in the margin: a misreading, a band bar, the next entry' },
      { type: 'plates', x: 140, y: 704, w: 1160, h: 62, n: 4, t: 'Four plates side by side' },
    ],
  },
];

const STYLE = {
  part: { fill: '#f3f3f3', stroke: '#8a8a8a', width: 1.2, dash: '' },
  input: { fill: '#dcdcdc', stroke: '#5c5c5c', width: 1.2, dash: '' },
  when: { fill: '#ffffff', stroke: '#5c5c5c', width: 1.2, dash: '6 4' },
  header: { fill: '#e6e6e6', stroke: '#8a8a8a', width: 1.2, dash: '' },
  idea: { fill: '#f3f3f3', stroke: '#1a1a1a', width: 3, dash: '' },
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const f = (n) => n.toFixed(1);

// A small seeded generator, so a redraw gives the same dots.
function rng(seed) {
  return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
}

// An SVG with a repeated attribute is not XML, and GitHub shows no image for it: extra may set its own fill.
function text(x, y, s, size = 10.5, extra = '') {
  const fill = /\sfill=/.test(extra) ? '' : ' fill="#333"';
  return `<text x="${f(x)}" y="${f(y)}" font-size="${size}"${fill}${extra}>${esc(s)}</text>`;
}

// Width of a line of text in drawn pixels, near enough to draw a strike through it.
const textWidth = (s, size) => s.length * size * 0.5;

function drawMark(m, P) {
  const o = [];
  const X = (x) => P.ox + x * S.k, Y = (y) => P.oy + y * S.k, L = (v) => v * S.k;
  if (m.type === 'section') {
    const labelW = 210, headH = 24, shaftW = (m.w - labelW) / SHAFTS.length, rowH = (m.h - headH - 20) / LAYERS.length;
    SHAFTS.forEach((s, j) => o.push(text(X(m.x + labelW + j * shaftW + 8), Y(m.y + 16), s, 10, ' font-weight="bold"')));
    LAYERS.forEach(([name, team], i) => {
      const ry = m.y + headH + i * rowH;
      o.push(text(X(m.x), Y(ry + 22), name, 9.5, ' font-weight="bold"'));
      o.push(text(X(m.x), Y(ry + 40), team, 9, ' fill="#666"'));
      DEPTH[i].forEach((d, j) => {
        const fill = ['#ffffff', '#f4f4f4', '#e2e2e2', '#c8c8c8'][d];
        const dash = d === 0 ? ' stroke-dasharray="4 3"' : '';
        o.push(`<rect x="${f(X(m.x + labelW + j * shaftW + 3))}" y="${f(Y(ry + 3))}" width="${f(L(shaftW - 6))}" height="${f(L(rowH - 6))}" fill="${fill}" stroke="#9a9a9a" stroke-width="0.8"${dash}/>`);
      });
    });
    o.push(text(X(m.x), Y(m.y + m.h - 2), 'Darker cell: more articles today. Dashed: none yet, opens Contribute.', 9, ' fill="#555"'));
    P.section = { x: m.x + labelW, y: m.y + headH, shaftW, rowH };
  } else if (m.type === 'trace') {
    const s = P.section, cx = s.x + 2 * s.shaftW + 22;
    const notes = ['slow page', 'long disk queue', '40 ms', 'latency stack', 'datastore', 'array: 2 ms'];
    const pts = notes.map((_, i) => [cx, s.y + i * s.rowH + s.rowH / 2]);
    o.push(`<polyline points="${pts.map(([x, y]) => `${f(X(x))},${f(Y(y))}`).join(' ')}" fill="none" stroke="#1a1a1a" stroke-width="2.4"/>`);
    pts.forEach(([x, y], i) => {
      o.push(`<circle cx="${f(X(x))}" cy="${f(Y(y))}" r="3.6" fill="#1a1a1a"/>`);
      o.push(text(X(x + 12), Y(y + 4), notes[i], 9.5, ' font-weight="bold" fill="#1a1a1a"'));
    });
  } else if (m.type === 'scatter') {
    const r = rng(m.seed);
    for (let i = 0; i < m.n; i++) {
      const dark = i < m.dark;
      const x = m.x + 10 + r() * (m.w - 20), y = dark ? m.y + 8 + r() * m.h * 0.3 : m.y + m.h * 0.62 + r() * m.h * 0.32;
      o.push(`<circle cx="${f(X(x))}" cy="${f(Y(y))}" r="${dark ? 3.2 : 2.2}" fill="${dark ? '#1a1a1a' : '#a8a8a8'}"/>`);
    }
    o.push(`<line x1="${f(X(m.x))}" y1="${f(Y(m.y + m.h))}" x2="${f(X(m.x + m.w))}" y2="${f(Y(m.y + m.h))}" stroke="#8a8a8a" stroke-width="0.8"/>`);
  } else if (m.type === 'strip') {
    const size = 10;
    o.push(`<line x1="${f(X(m.x))}" y1="${f(Y(m.y + 10))}" x2="${f(X(m.x + m.w))}" y2="${f(Y(m.y + 10))}" stroke="#c4c4c4" stroke-width="0.8"/>`);
    const tw = textWidth(m.text, size);
    o.push(text(X(m.x), Y(m.y), m.text, size, ` textLength="${f(tw)}" lengthAdjust="spacingAndGlyphs"`));
    o.push(`<line x1="${f(X(m.x))}" y1="${f(Y(m.y) - 3.4)}" x2="${f(X(m.x) + tw)}" y2="${f(Y(m.y) - 3.4)}" stroke="#1a1a1a" stroke-width="1.4"/>`);
    o.push(text(X(m.x + 760), Y(m.y), m.verdict, size, ' font-weight="bold"'));
    o.push(text(X(m.x + 900), Y(m.y), 'the article →', size, ' fill="#555"'));
  } else if (m.type === 'textlines') {
    const r = rng(11);
    let y = m.y;
    if (m.cap) o.push(`<rect x="${f(X(m.x))}" y="${f(Y(m.y - 4))}" width="${f(L(46))}" height="${f(L(46))}" fill="#bdbdbd"/>`);
    while (y < m.y + m.h - 10) {
      const lines = 3 + Math.floor(r() * 3);
      for (let i = 0; i < lines && y < m.y + m.h - 10; i++, y += 16) {
        const indent = m.cap && y < m.y + 44 ? 56 : 0;
        const w = (i === lines - 1 ? 0.45 + r() * 0.3 : 0.92 + r() * 0.08) * (m.w - indent);
        o.push(`<rect x="${f(X(m.x + indent))}" y="${f(Y(y))}" width="${f(L(w))}" height="${f(L(6))}" fill="#cfcfcf"/>`);
      }
      y += 14;
    }
  } else if (m.type === 'note' || m.type === 'plate') {
    o.push(`<rect x="${f(X(m.x))}" y="${f(Y(m.y))}" width="${f(L(m.w))}" height="${f(L(m.h))}" fill="#ffffff" stroke="#8a8a8a" stroke-width="0.9"${m.type === 'plate' ? ' stroke-dasharray="3 2"' : ''}/>`);
    o.push(text(X(m.x + 10), Y(m.y + 22), m.text, 9.5));
  } else if (m.type === 'flat') {
    const r = rng(3);
    const pts = Array.from({ length: 29 }, (_, i) => [m.x + (i * m.w) / 28, m.y + m.h * 0.55 + (r() - 0.5) * 12]);
    o.push(`<line x1="${f(X(m.x))}" y1="${f(Y(m.y + m.h))}" x2="${f(X(m.x + m.w))}" y2="${f(Y(m.y + m.h))}" stroke="#8a8a8a" stroke-width="0.8"/>`);
    o.push(`<polyline points="${pts.map(([x, y]) => `${f(X(x))},${f(Y(y))}`).join(' ')}" fill="none" stroke="#6a6a6a" stroke-width="1.6"/>`);
  } else if (m.type === 'islands') {
    const r = rng(5);
    const centres = [[0.22, 0.32, 0.17, 130], [0.6, 0.3, 0.15, 90], [0.3, 0.76, 0.14, 80], [0.72, 0.74, 0.09, 24]];
    centres.forEach(([cx, cy, rad, n], c) => {
      for (let i = 0; i < n; i++) {
        const a = r() * Math.PI * 2, d = Math.sqrt(r()) * rad * m.w;
        const x = m.x + cx * m.w + Math.cos(a) * d, y = m.y + cy * m.h + Math.sin(a) * d * 0.55;
        const dark = (c === 2 && r() < 0.3) || r() < 0.03;
        o.push(`<circle cx="${f(X(x))}" cy="${f(Y(y))}" r="${dark ? 3.2 : 2.3}" fill="${dark ? '#1a1a1a' : '#b4b4b4'}"/>`);
      }
      o.push(text(X(m.x + cx * m.w - 30), Y(m.y + cy * m.h - rad * m.w * 0.55 - 12), `cluster ${c + 1}`, 9, ' fill="#555"'));
    });
  } else if (m.type === 'bars') {
    for (let y = m.y, i = 0; y < m.y + m.h - 30; y += 74, i++) {
      o.push(`<rect x="${f(X(m.x))}" y="${f(Y(y))}" width="${f(L(m.w * (0.7 + (i % 3) * 0.1)))}" height="${f(L(6))}" fill="#bdbdbd"/>`);
      o.push(`<rect x="${f(X(m.x))}" y="${f(Y(y + 14))}" width="${f(L(m.w * 0.55))}" height="${f(L(6))}" fill="#d4d4d4"/>`);
    }
  } else if (m.type === 'plates') {
    const gap = 24, w = (m.w - gap * (m.n - 1)) / m.n;
    for (let i = 0; i < m.n; i++) o.push(`<rect x="${f(X(m.x + i * (w + gap)))}" y="${f(Y(m.y))}" width="${f(L(w))}" height="${f(L(m.h))}" fill="#ffffff" stroke="#8a8a8a" stroke-width="0.9" stroke-dasharray="3 2"/>`);
  }
  return o;
}

function svg(sk) {
  const W = Math.round(S.w * S.k) + 40, H = Math.round(sk.h * S.k) + 96;
  const P = { ox: 20, oy: 60 };
  const o = [];
  o.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="-apple-system,Segoe UI,Helvetica,Arial,sans-serif">`);
  o.push(`<rect width="${W}" height="${H}" fill="#ffffff"/>`);
  o.push(`<text x="20" y="26" font-size="15" font-weight="bold" fill="#222">${esc(sk.title)}</text>`);
  o.push(`<text x="20" y="44" font-size="11.5" fill="#555">${esc(sk.address)} · desktop, 1,440 px wide · a rough sketch</text>`);
  o.push(`<text x="${W - 20}" y="26" font-size="11" fill="#555" text-anchor="end">Thick outline: the direction's big idea</text>`);
  o.push(`<text x="${W - 20}" y="44" font-size="11" fill="#555" text-anchor="end">Darker: something the visitor uses · dashed: only in that case</text>`);
  o.push(`<rect x="${P.ox}" y="${P.oy}" width="${S.w * S.k}" height="${sk.h * S.k}" rx="8" fill="#fafafa" stroke="#333" stroke-width="1.5"/>`);
  for (const p of sk.parts) {
    const st = STYLE[p.kind || 'part'];
    const full = p.kind === 'header';
    const x = full ? 0 : colX(p.c), w = full ? S.w : colW(p.w);
    const X = P.ox + x * S.k, Y = P.oy + p.y * S.k, Wd = w * S.k, Hd = p.h * S.k;
    o.push(`<rect x="${f(X)}" y="${f(Y)}" width="${f(Wd)}" height="${f(Hd)}" rx="5" fill="${st.fill}" stroke="${st.stroke}" stroke-width="${st.width}"${st.dash ? ` stroke-dasharray="${st.dash}"` : ''}/>`);
    o.push(`<text x="${f(X + 8)}" y="${f(Y + 17)}" font-size="12" font-weight="bold" fill="#222">${esc(p.t)}</text>`);
    p.l.filter(Boolean).forEach((line, i) => {
      const ly = Y + 17 + 15 * (i + 1);
      if (17 + 15 * (i + 1) >= Hd) return;
      const struck = line.startsWith('~'), s = struck ? line.slice(1) : line;
      const size = struck ? 12 : 10.5;
      const fit = struck ? ` font-family="Georgia,serif" textLength="${f(textWidth(s, size))}" lengthAdjust="spacingAndGlyphs"` : '';
      o.push(`<text x="${f(X + 8)}" y="${f(ly)}" font-size="${size}" fill="#1a1a1a"${fit}>${esc(s)}</text>`);
      if (struck) o.push(`<line x1="${f(X + 8)}" y1="${f(ly - 4)}" x2="${f(X + 8 + textWidth(s, size))}" y2="${f(ly - 4)}" stroke="#1a1a1a" stroke-width="1.6"/>`);
    });
  }
  for (const m of sk.marks || []) o.push(...drawMark(m, P));
  o.push(`<text x="20" y="${H - 14}" font-size="10.5" fill="#777">Drawn by build/website/scripts/draw-directions.mjs; the same parts are listed as text under the image.</text>`);
  o.push('</svg>');
  return o.join('\n') + '\n';
}

function textBlock(sk) {
  const lines = [`<!-- direction sketch ${sk.id}: generated by build/website/scripts/draw-directions.mjs, do not edit -->`,
    `![${sk.title}](directions/${sk.id}.svg)`, '',
    '<details><summary>The parts, top to bottom</summary>', ''];
  const order = [...sk.parts].sort((a, b) => a.y - b.y || a.c - b.c);
  order.forEach((p, i) => {
    const where = p.kind === 'header' ? 'full width' : `columns ${p.c} to ${p.c + p.w - 1} of ${S.cols}`;
    const what = p.l.filter(Boolean).map((l) => (l.startsWith('~') ? `${l.slice(1)} (struck through)` : l)).join('; ');
    const tag = { input: ', to use', when: ', only in that case', idea: ', the big idea' }[p.kind] || '';
    lines.push(`${i + 1}. **${p.t}** (${where}${tag})${what ? `: ${what}` : ''}`);
  });
  const drawn = (sk.marks || []).filter((m) => m.t);
  if (drawn.length) {
    lines.push('', 'Drawn inside the parts:', '');
    drawn.forEach((m) => lines.push(`- ${m.t}`));
  }
  lines.push('', '</details>', `<!-- end direction sketch ${sk.id} -->`);
  return lines.join('\n');
}

const check = process.argv.includes('--check');
let doc = readFileSync(DOC, 'utf8');
const stale = [];
if (!existsSync(OUT)) mkdirSync(OUT, { recursive: true });
for (const sk of SKETCHES) {
  const file = join(OUT, `${sk.id}.svg`), body = svg(sk);
  if (!existsSync(file) || readFileSync(file, 'utf8') !== body) { stale.push(`design/directions/${sk.id}.svg`); if (!check) writeFileSync(file, body); }
  const re = new RegExp(`<!-- direction sketch ${sk.id}:[\\s\\S]*?<!-- end direction sketch ${sk.id} -->`);
  if (!re.test(doc)) { console.error(`design/design-directions.md has no block for sketch ${sk.id}`); process.exit(1); }
  const next = doc.replace(re, textBlock(sk));
  if (next !== doc) { stale.push(`text of ${sk.id}`); doc = next; }
}
if (check) {
  if (stale.length) { console.error(`Out of date, run node build/website/scripts/draw-directions.mjs: ${stale.join(', ')}`); process.exit(1); }
  console.log(`${SKETCHES.length} sketches and their text are up to date`);
} else {
  writeFileSync(DOC, doc);
  console.log(`${SKETCHES.length} sketches drawn; ${stale.length} changed`);
}
