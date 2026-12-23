// The health check Level 0 drawing (R-DIAGRAM-007): its boxes, arrows and the words of each box are read from Agent E2's export at
// the pinned commit, from the record `sp5-framework/concepts/health-check-level-0`, never from a copy kept here (R-CONTENT-001).
// Only the places of the boxes are kept here: they follow the author's draw.io (Present Health left, Future Health right, the groups
// Health and Risk in the chain of the three questions, Efficiency with Capacity and Value under Future Health).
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

/** The boxes and arrows of the drawing, as the export states them: { boxes: [{ name, pillar, question, meaning }], arrows: [{ from, to, label }] }. */
export function level0Content(record) {
  const r = level0Record(record);
  const section = (heading) => {
    const s = r.sections.find((x) => x.heading === heading);
    if (!s) throw new Error(`the record ${LEVEL0_RECORD} has no section ${heading}`);
    return s.text;
  };
  const boxes = tableRows(section('Boxes')).map(([name, pillar, question, meaning]) => ({ name, pillar: pillar === 'none' ? '' : pillar, question, meaning }));
  const arrows = tableRows(section('Relationships')).map(([, from, to, label]) => ({ from, to, label: label === 'none' ? '' : label }));
  return { boxes, arrows };
}

// Where each box sits on the grid of seven columns: the author's draw.io puts Present Health and Future Health side by side, the groups
// Health and Risk in the chain of the three questions, and Efficiency with Capacity and Value under Future Health.
export const COLUMNS = 7;   // the middle column is the room for the word on the arrow between Present Health and Future Health
const PLACE = {
  'Present Health': { row: 0, col: 0, span: 3, tone: 'a' },
  'Future Health': { row: 0, col: 4, span: 3, tone: 'a' },
  Health: { row: 1, col: 0, span: 3, tone: 'a' },
  'Is it up?': { row: 2, col: 0, span: 3, tone: 'b' },
  'Is it fast?': { row: 3, col: 0, span: 3, tone: 'b' },
  Risk: { row: 4, col: 0, span: 3, tone: 'a' },
  'Is it safe?': { row: 5, col: 0, span: 3, tone: 'b' },
  Efficiency: { row: 1, col: 4, span: 3, tone: 'a' },
  Capacity: { row: 2, col: 4, span: 3, tone: 'b' },
  Value: { row: 3, col: 4, span: 3, tone: 'b' },
};

/** The nodes and arrows of the drawing in the shape of diagrams.mjs; the text of a box is its question and its meaning. */
export function level0Nodes(record) {
  const { boxes, arrows } = level0Content(record);
  const nodes = boxes.map((b) => {
    const place = PLACE[b.name];
    if (!place) throw new Error(`the export names a box this drawing has no place for: ${b.name}`);
    const text = [b.question, b.meaning].filter(Boolean).join(' ');
    return { name: b.name, label: [b.name], ...place, text };
  });
  return { nodes, arrows: arrows.map((a) => ({ from: a.from, to: a.to, ...(a.label ? { label: a.label } : {}) })) };
}
