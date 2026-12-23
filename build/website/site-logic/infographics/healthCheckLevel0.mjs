// The health check Level 0 drawing (R-DIAGRAM-007): the meaning of the author's drawing Health.drawio, designed for the site. The author
// gives the meaning, Claude the look (ruling of 2026-12-23). The meaning is fixed: two columns, Present Health and Future Health, one
// arrow from Now to Future, the three questions with their management, the future question, and the note. Its words are read from
// Agent E2's export at the pinned commit, from the record `sp5-framework/concepts/health-check-level-0`, never from a copy kept here
// (R-CONTENT-001). Only the layout is kept here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const LEVEL0_RECORD = 'sp5-framework/concepts/health-check-level-0';

const exportFile = () => {
  const here = process.env.BOOK_DIR || (process.cwd().endsWith('website') ? join(process.cwd(), 'book') : join(process.cwd(), 'build', 'website', 'book'));
  return join(here, 'export', 'ai-knowledge', 'records.json');
};

/** The cells of one row of a Markdown table, without the backticks. */
const cells = (line) => line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim().replace(/^`|`$/g, ''));

/** The rows of the first table of a section's text, as arrays of cells, without the header and the rule line. */
function tableRows(text) {
  const lines = text.split('\n').filter((l) => l.trim().startsWith('|'));
  return lines.slice(2).map(cells);
}

/** The record of the Level 0 file in the export, read from `records.json` (or the record given, for the fixtures). */
export function level0Record(record) {
  if (record) return record;
  const records = JSON.parse(readFileSync(exportFile(), 'utf8')).records;
  const found = records.find((r) => r.id === LEVEL0_RECORD);
  if (!found) throw new Error(`the export has no record ${LEVEL0_RECORD}`);
  return found;
}

/** The content of the drawing, as the export states it: the two columns, the steps, the arrow and the note. */
export function level0Content(record) {
  const r = level0Record(record);
  const section = (heading) => {
    const s = r.sections.find((x) => x.heading === heading);
    if (!s) throw new Error(`the record ${LEVEL0_RECORD} has no section ${heading}`);
    return s.text;
  };
  const columns = tableRows(section('Columns')).map(([name, time, state]) => ({ name, time, state }));
  const steps = tableRows(section('Steps')).map(([column, step, question, management, meaning]) => ({ column, step: step === 'none' ? '' : step, question, management, meaning }));
  const arrows = tableRows(section('Relationships')).map(([, from, to, label]) => ({ from, to, label: label === 'none' ? '' : label }));
  const note = section('Note').trim();
  if (columns.length !== 2) throw new Error(`the record ${LEVEL0_RECORD} has ${columns.length} columns, the drawing has two`);
  return { columns, steps, arrows, note };
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const INK = '#1B1F24', MUTE = '#586272', LINE = '#D5DCE3', PANEL = '#F4F7F9';
const PRESENT = { accent: '#0F7B8A' }, FUTURE = { accent: '#9A5B00' };
const FONT = "'Segoe UI', Helvetica, Arial, sans-serif";

/** The note wrapped to a callout: about `width` characters to a line. */
const wrap = (text, width) => {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    if (line && (line + ' ' + word).length > width) { lines.push(line); line = word; } else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines;
};

const t = (x, y, content, { size = 16, weight = 400, fill = INK, anchor = 'start' } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" dominant-baseline="central">${esc(content)}</text>`;

/** The nodes and the one arrow of the drawing, in the shape of diagrams.mjs; the text of a place is what the list under the drawing says of it. */
export function level0Nodes(record) {
  const { columns, steps, arrows } = level0Content(record);
  const [present, future] = columns;
  const nodes = [
    { name: present.name, label: [present.name], text: `${present.time}. ${present.state}` },
    { name: future.name, label: [future.name], text: `${future.time}. ${future.state}` },
    ...steps.map((s) => ({ name: s.question, label: [s.question], text: s.meaning })),
  ];
  return { nodes, arrows: arrows.map((a) => ({ from: a.from, to: a.to, ...(a.label ? { label: a.label } : {}) })) };
}

/**
 * The drawing, designed for the site: two cards, one arrow from the Now chip to the Future chip, the note as a callout. Two layouts of the
 * same content: side by side, and stacked with the arrow turned down for a phone. `links` maps a place to its section (a step with no link
 * is not drawn, R-DIAGRAM-002); `aria(label, href)` is the name for screen readers. Every place is one link with the circled arrow marker.
 */
export function drawLevel0(d, links, aria, record) {
  const { columns, steps, note } = level0Content(record);
  const [present, future] = columns;
  const rowsOf = (c) => steps.filter((s) => s.column === c.name && links[s.question]);
  const link = (name, inner, mx, my) => `<a href="${esc(links[name])}" data-box="${esc(name)}" tabindex="0" aria-label="${esc(aria(name, links[name]))}" class="dg-box dg-l0-link">${inner}<g class="dg-open" aria-hidden="true"><circle cx="${mx}" cy="${my}" r="10" fill="#FFFFFF" stroke="#0F7B8A" stroke-width="1.8"/><path d="M ${mx - 2.5} ${my - 4.5} L ${mx + 3} ${my} L ${mx - 2.5} ${my + 4.5}" fill="none" stroke="#0F7B8A" stroke-width="2"/></g></a>`;
  const svg = (cls, W, H, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="group" aria-label="${esc(d.title)}" font-family="${esc(FONT)}" class="dg dg-l0 ${cls}" data-diagram="${esc(d.id)}">\n<rect x="0" y="0" width="${W}" height="${H}" rx="14" fill="#FFFFFF"/>\n${body.join('\n')}\n</svg>\n`;
  const chip = (parts, x, y, label, tone) => {
    const w = Math.round(label.length * 8.6 + 28);
    parts.push(`<rect x="${x}" y="${y}" width="${w}" height="28" rx="14" fill="${tone.accent}"/>`, t(x + w / 2, y + 14, label, { size: 14, weight: 700, fill: '#FFFFFF', anchor: 'middle' }));
    return w;
  };
  // One card: the panel with its coloured top band, the title, the chip of its time with its state, and one row for each step.
  const card = (parts, c, tone, x, y, w, rows, o) => {
    const rowsH = rows.length * o.rowH + Math.max(rows.length - 1, 0) * 12;
    const h = o.rowsY + rowsH + 24;
    parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${PANEL}" stroke="${LINE}" stroke-width="1.5"/>`);
    parts.push(`<path d="M ${x} ${y + 14} a 14 14 0 0 1 14 -14 H ${x + w - 14} a 14 14 0 0 1 14 14 V ${y + 20} H ${x} Z" fill="${tone.accent}"/>`);
    const head = [t(x + 24, y + 52, c.name, { size: 22, weight: 700 })];
    parts.push(links[c.name] ? link(c.name, `<rect x="${x}" y="${y}" width="${w}" height="72" fill="transparent"/>${head[0]}`, x + w - 24, y + 52) : head[0]);
    const chipW = chip(parts, x + 24, y + o.chipY, c.time, tone);
    if (o.stateBesideChip) parts.push(t(x + 24 + chipW + 12, y + o.chipY + 14, c.state, { size: 15, fill: MUTE }));
    else parts.push(t(x + 24, y + o.chipY + 54, c.state, { size: 15, fill: MUTE }));
    rows.forEach((s, i) => {
      const ry = y + o.rowsY + i * (o.rowH + 12), rx = x + 16, rw = w - 32;
      const numbered = s.step !== '';
      const tx = rx + (numbered ? 58 : 20);
      const inner = [`<rect x="${rx}" y="${ry}" width="${rw}" height="${o.rowH}" rx="10" fill="#FFFFFF" stroke="${LINE}" stroke-width="1.2"/>`];
      if (numbered) inner.push(`<circle cx="${rx + 30}" cy="${ry + o.rowH / 2}" r="16" fill="${tone.accent}"/>`, t(rx + 30, ry + o.rowH / 2, s.step, { size: 15, weight: 700, fill: '#FFFFFF', anchor: 'middle' }));
      inner.push(t(tx, ry + o.rowH / 2 - 11, s.question, { size: o.q, weight: 700 }), t(tx, ry + o.rowH / 2 + 12, s.management, { size: o.m, fill: MUTE }));
      parts.push(link(s.question, inner.join(''), rx + rw, ry));
    });
    return { h, chipW };
  };
  const callout = (parts, x, y, w, chars, size, lh) => {
    const lines = wrap(note, chars), h = 24 + lines.length * lh;
    parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#FFFFFF" stroke="${LINE}" stroke-width="1.2"/>`, `<rect x="${x}" y="${y}" width="6" height="${h}" rx="3" fill="${FUTURE.accent}"/>`);
    lines.forEach((l, i) => parts.push(t(x + 24, y + 12 + lh / 2 + i * lh, l, { size, fill: MUTE })));
    return h;
  };
  const arrowName = `${present.name}|${future.name}`;
  const rowsP = rowsOf(present), rowsF = rowsOf(future);
  // Side by side: the arrow crosses the gap from the Now chip to the Future chip.
  const wide = [];
  const wo = { rowsY: 152, rowH: 64, chipY: 72, q: 17, m: 14, stateBesideChip: false };
  const wp = card(wide, present, PRESENT, 24, 24, 416, rowsP, wo);
  card(wide, future, FUTURE, 560, 24, 296, rowsF, wo);
  { const ay = 24 + wo.chipY + 14, x1 = 24 + 24 + wp.chipW + 10, x2 = 560 + 24 - 10;
    wide.push(`<g data-arrow="${esc(arrowName)}"><path d="M ${x1} ${ay} H ${x2 - 10}" stroke="${PRESENT.accent}" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M ${x2 - 14} ${ay - 8} L ${x2} ${ay} L ${x2 - 14} ${ay + 8} Z" fill="${PRESENT.accent}"/></g>`); }
  const wideNoteY = 24 + wp.h + 24, wideNoteH = callout(wide, 24, wideNoteY, 832, 112, 14, 22);
  // Stacked: the same cards one under the other, the arrow turned down between them.
  const narrow = [];
  const no = { rowsY: 128, rowH: 60, chipY: 80, q: 16, m: 13, stateBesideChip: true };
  const np = card(narrow, present, PRESENT, 16, 16, 368, rowsP, no);
  const gapY = 16 + np.h, fy = gapY + 64;
  { const ax = 16 + 24 + np.chipW / 2;
    narrow.push(`<g data-arrow="${esc(arrowName)}"><path d="M ${ax} ${gapY + 6} V ${fy - 20}" stroke="${PRESENT.accent}" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M ${ax - 8} ${fy - 24} L ${ax} ${fy - 8} L ${ax + 8} ${fy - 24} Z" fill="${PRESENT.accent}"/></g>`); }
  const nf = card(narrow, future, FUTURE, 16, fy, 368, rowsF, no);
  const narrowNoteY = fy + nf.h + 16, narrowNoteH = callout(narrow, 16, narrowNoteY, 368, 50, 13, 20);
  return svg('dg-l0-wide', 880, wideNoteY + wideNoteH + 24, wide) + svg('dg-l0-narrow', 400, narrowNoteY + narrowNoteH + 16, narrow);
}
