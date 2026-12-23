// The performance Level 1 drawing (R-DIAGRAM-008): its boxes, arrows, labels, scores and the flow each box opens are read from Agent E2's
// export at the pinned commit, from the record `sp5-framework/performance/performance-level-1`, never from a copy kept here (R-CONTENT-001).
// Only the places of the boxes are kept here: the layout is this site's, because the file holds a chart that draws itself.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const LEVEL1_ID = 'performance-level-1';
export const LEVEL1_RECORD = 'sp5-framework/performance/performance-level-1';

const exportFile = () => {
  const here = process.env.BOOK_DIR || (process.cwd().endsWith('website') ? join(process.cwd(), 'book') : join(process.cwd(), 'build', 'website', 'book'));
  return join(here, 'export', 'ai-knowledge', 'records.json');
};

/** The records of the export, read from `records.json`. */
export const exportRecords = () => JSON.parse(readFileSync(exportFile(), 'utf8')).records;

/** The record of the Level 1 file (or the record given, for fixtures). */
export function level1Record(record, records = null) {
  if (record) return record;
  const found = (records ?? exportRecords()).find((r) => r.id === LEVEL1_RECORD);
  if (!found) throw new Error(`the export has no record ${LEVEL1_RECORD}`);
  return found;
}

const cells = (line) => line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim().replace(/^`|`$/g, ''));

/** Every table of a section's text, as arrays of rows of cells, without the header and the rule line. */
function tablesOf(text) {
  const tables = [];
  let current = [];
  for (const line of text.split('\n')) {
    if (line.trim().startsWith('|')) current.push(line);
    else if (current.length) { tables.push(current); current = []; }
  }
  if (current.length) tables.push(current);
  return tables.map((t) => t.slice(2).map(cells));
}

/**
 * What the file says: { boxes: [{ name, type, role, score, scored }], arrows: [{ from, to, label, hostOnly }],
 * flows: { box: [flow ids] }, noFlow: [box names], noFlowLine }.
 */
export function level1Content(record) {
  const r = level1Record(record);
  const section = (heading) => {
    const s = r.sections.find((x) => x.heading === heading);
    if (!s) throw new Error(`the record ${LEVEL1_RECORD} has no section ${heading}`);
    return s.text;
  };
  const arrows = tablesOf(section('Relationships'))[0].map(([, from, to, label, host]) => ({ from, to, label, hostOnly: /^yes/i.test(host ?? '') }));
  const [roles, scores] = tablesOf(section('Boxes'));
  const boxes = roles.map(([name, type, role]) => {
    const score = scores.find((s) => s[0] === name)?.[1] ?? '';
    return { name, type, role, score, scored: score !== '' && !/^no score/i.test(score) };
  });
  const flows = {};
  let noFlowLine = '';
  for (const line of section('Next flow of each box').split('\n')) {
    const m = line.match(/^- ([^:]+): (.*)$/);
    if (!m) continue;
    const ids = [...m[2].matchAll(/`([^`]+)`/g)].map((x) => x[1]);
    if (ids.length) flows[m[1].trim()] = ids;
    else if (/no Level 2 flow/i.test(m[2]) || /no Level 2 flow/i.test(m[1])) noFlowLine = line.replace(/^- /, '');
  }
  const noFlow = boxes.map((b) => b.name).filter((n) => !flows[n]);
  return { boxes, arrows, flows, noFlow, noFlowLine };
}

// The places of the boxes on a canvas of 1166 by 900: the stack of the performance map from the top (Cluster, ESXi host) down to
// the Guest OS and what holds it. The columns are 310 apart so that the word on an arrow fits on its line.
// Where the word of an arrow sits on its line, as a fraction from its box: the default is the middle. Two long lines that cross
// (ESXi host with Datastore, Resource pool with VM) carry their words near their own box, clear of the crossing.
export const LABEL_AT = {
  'ESXi host|Datastore': 0.2, 'Datastore|ESXi host': 0.2,
  'Resource pool|VM (virtual motherboard)': 0.2, 'VM (virtual motherboard)|Resource pool': 0.2,
};
export const SIZE = { width: 1166, height: 900 };
const BOX = { w: 206, h: 50 };
const COL = [118, 428, 738, 1048];
const ROW = [70, 230, 390, 550, 710];
const PLACE = {
  Cluster: [1, 0],
  'Distributed switch': [3, 0],
  'Resource pool': [0, 1],
  'ESXi host': [2, 1],
  'Port group': [3, 1],
  Datastore: [0, 2],
  'VM (virtual motherboard)': [2, 2],
  'Datastore cluster': [0, 3],
  'Guest OS': [2, 3],
  'Business Application': [3, 3],
  'Kubernetes': [2, 4],
  Applications: [1, 4],
  'vSphere VM Folder': [3, 4],
};

/** The place of every box: { name: { x, y, w, h } } with (x, y) the top left corner. Throws on a box with no place. */
export function places(names) {
  const out = {};
  for (const name of names) {
    const p = PLACE[name];
    if (!p) throw new Error(`the export names a box this drawing has no place for: ${name}`);
    const h = name === 'Guest OS' ? 78 : BOX.h;
    out[name] = { x: COL[p[0]] - BOX.w / 2, y: ROW[p[1]] - BOX.h / 2, w: BOX.w, h };
  }
  return out;
}

/** The text of a box for the list under the drawing and for a tap. */
// The text of a box for the list and for a tap: its role, then its score when it has one. The score cell of the file is a metric name,
// "Yes" for a score with no name given yet, or "No score ..." for none.
export function boxText(b) {
  const role = /[.!?]$/.test(b.role) ? b.role : `${b.role}.`;
  if (!b.scored) return role;
  return /^yes$/i.test(b.score) ? `${role} It has a performance score.` : `${role} Score: ${b.score}.`;
}
