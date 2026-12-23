// The health check Level 0 drawing (R-DIAGRAM-007): the author's drawing Health.drawio, drawn as the author drew it. Its words are read
// from Agent E2's export at the pinned commit, from the record `sp5-framework/concepts/health-check-level-0`, never from a copy kept
// here (R-CONTENT-001). Only the places are kept here: the author's own positions, in the drawing's units, less the corner of the
// area the drawing uses (100, 490). Two columns of text, Present Health at the left and Future Health at the right, and one arrow
// from Now to Future. No box is drawn: the author's drawing has none.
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
const INK = '#1B1F24';
export const WIDTH = 785, HEIGHT = 400;   // the area the drawing uses, in its own units (x from 100 to 885, y from 490 to 890)
// The places, in the units of the author's drawing less (100, 490): the left column starts at x 10, the right column at x 583.
const L = 10, R = 583;
const TITLE_Y = 45, TIME_Y = 130, STATE_Y = [191, 210], RISK_Y = [185, 205], STEP_Y = [251, 270, 289], FUTURE_STEP_Y = [255, 275], NOTE_Y = 325, NOTE_LINE = 13.3;

/** The note wrapped as the drawing wraps it: about 52 characters to a line at its size. */
const wrap = (text, width = 52) => {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    if (line && (line + ' ' + word).length > width) { lines.push(line); line = word; } else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines;
};

const text = (x, y, t, size = 16) => `<text x="${x}" y="${y}" font-size="${size}" fill="${INK}" dominant-baseline="central">${esc(t)}</text>`;

/**
 * The drawing as an original (originals.mjs): its markup, the places that open a section of the Book, and the nodes and the arrow
 * for the list under the drawing. The name of a box is the name the author's review and diagram-map.json use.
 */
export function level0Original(record) {
  const { columns, steps, arrows, note } = level0Content(record);
  const [present, future] = columns;
  const ofColumn = (c) => steps.filter((s) => s.column === c.name);
  const presentSteps = ofColumn(present), futureSteps = ofColumn(future);
  const stepLine = (s) => `${s.step}. ${s.question} ${s.management}.`;
  const body = [
    text(L, TITLE_Y, present.name), text(R, TITLE_Y, future.name),
    text(L, TIME_Y, present.time), text(R, TIME_Y, future.time),
    // The arrow of the drawing, from Now to Future: an outlined block arrow.
    `<path d="M59 125 H542 V114 L569 130 L542 146 V135 H59 Z" fill="#FFFFFF" stroke="#000000" stroke-width="1.5" data-arrow="${esc(present.name)}|${esc(future.name)}"/>`,
    ...present.state.split(/(?<=\.)\s+/).map((t, i) => text(L + 1, STATE_Y[i], t)),
    ...future.state.split(/(?<=\.)\s+/).map((t, i) => text(R, RISK_Y[i], t)),
    ...presentSteps.map((s, i) => text(L + 1, STEP_Y[i], stepLine(s))),
    ...futureSteps.flatMap((s) => [text(R, FUTURE_STEP_Y[0], s.question), text(R, FUTURE_STEP_Y[1], `${s.management}.`)]),
    ...wrap(note).map((t, i) => text(L + 1, NOTE_Y + i * NOTE_LINE, t, 11)),
  ].join('\n');
  // A place starts at the middle of its line of text, so the book icon at its top right corner sits level with that line. The three steps keep their icons in one column at the right of the longest line.
  const wide = (t) => Math.round(t.length * 8.4 + 16);
  const boxes = [
    { name: present.name, x: L, y: TITLE_Y, w: wide(present.name), h: 30 }, { name: future.name, x: R, y: TITLE_Y, w: wide(future.name), h: 30 },
    ...presentSteps.map((s, i) => ({ name: s.question, x: L, y: STEP_Y[i], w: 430, h: 19 })),
    ...futureSteps.map((s) => ({ name: s.question, x: R, y: 265, w: 190, h: 39 })),
  ];
  const nodes = [
    { name: present.name, label: [present.name], text: `${present.time}. ${present.state}` },
    { name: future.name, label: [future.name], text: `${future.time}. ${future.state}` },
    ...[...presentSteps, ...futureSteps].map((s) => ({ name: s.question, label: [s.question], text: `${s.question} ${s.meaning}` })),
  ];
  return { width: WIDTH, height: HEIGHT, body, boxes, nodes, arrows: arrows.map((a) => ({ from: a.from, to: a.to, ...(a.label ? { label: a.label } : {}) })) };
}
