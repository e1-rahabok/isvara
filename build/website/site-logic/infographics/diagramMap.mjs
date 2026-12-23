// The check of book/diagram-map.json (R-DIAGRAM-002, T-DIAGRAM-002a; R-DIAGRAM-004, T-DIAGRAM-004b): each box of each diagram names at least one
// section of the Book that exists, and a review date needs a line of the author's word that names the diagram. Pure.
import { resolveSection } from '../book-reading/bookMap.mjs';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * `diagrams` are the diagrams as data (diagrams.mjs); `interview` is the text of the interview rounds, or null when it cannot be read;
 * `requireAll` makes a box of the data with no entry in the map a problem (the real six are drawn whole).
 */
export function checkDiagramMap(map, { index, bookIds, deep, diagrams, interview = null, file = 'book/diagram-map.json', requireAll = true }) {
  const problems = [];
  const say = (m) => problems.push(`${file}: ${m}`);
  if (!map || typeof map !== 'object' || Array.isArray(map)) { say('is not an object'); return problems; }
  if (!Array.isArray(map.diagrams) || map.diagrams.length === 0) { say('has no `diagrams` array, or an empty one'); return problems; }
  const seen = new Set();
  map.diagrams.forEach((d, di) => {
    const w = `diagram ${d?.id ?? di + 1}`;
    if (!d || typeof d.id !== 'string' || !d.id) { say(`diagram ${di + 1}: has no \`id\``); return; }
    if (seen.has(d.id)) say(`${w}: listed twice`);
    seen.add(d.id);
    const data = diagrams.find((x) => x.id === d.id);
    if (!data) say(`${w}: is not a diagram of the site`);
    if (d.openBeforeReview !== undefined && typeof d.openBeforeReview !== 'boolean') say(`${w}: \`openBeforeReview\` is not true or false`);
    if (d.reviewed !== undefined) {
      if (!DATE.test(d.reviewed)) say(`${w}: \`reviewed\` is "${d.reviewed}", not YYYY-MM-DD`);
      else if (interview === null) say(`${w}: has a review date and the interview rounds cannot be read to find the author's word`);
      else if (!interview.split('\n').some((l) => { const t = l.toLowerCase(); return (t.includes((data?.title ?? d.id).toLowerCase()) || t.includes(d.id.toLowerCase())) && /\breviewed\b/.test(t); })) say(`${w}: has a review date and no line of the author's word in the interview rounds names it and says reviewed`);
    }
    if (!Array.isArray(d.boxes) || d.boxes.length === 0) { say(`${w}: has no boxes`); return; }
    for (const b of d.boxes) if (b?.opens !== undefined && !(typeof b.opens === 'string' && /^\/infographics\/[a-z0-9-]+$/.test(b.opens))) say(`${w}, box ${b.box}: `+'`opens` is not the address of a drawing of the site');
    const names = new Set();
    d.boxes.forEach((b, bi) => {
      const bw = `${w}, box ${b?.box ?? bi + 1}`;
      if (!b || typeof b.box !== 'string' || !b.box) { say(`${w}, box ${bi + 1}: has no \`box\``); return; }
      names.add(b.box);
      if (data && !data.nodes.some((n) => n.name === b.box)) say(`${bw}: is not a box of the diagram`);
      if (!Array.isArray(b.sections) || b.sections.length === 0) { say(`${bw}: names no section`); return; }
      b.sections.forEach((s, si) => {
        if (!s || typeof s.book !== 'string' || !bookIds.includes(s.book)) { say(`${bw}, section ${si + 1}: book "${s?.book}" is not an id of book/books.json`); return; }
        if (typeof s.heading !== 'string' || !s.heading) { say(`${bw}, section ${si + 1}: has no \`heading\``); return; }
        const r = resolveSection(index, s, deep);
        if (r.error) say(`${bw}, section ${si + 1}: ${r.error}`);
      });
    });
    if (requireAll && data) for (const n of data.nodes) if (!names.has(n.name)) say(`${w}: the box "${n.name}" has no entry, so it would not be drawn`);
  });
  return problems;
}
