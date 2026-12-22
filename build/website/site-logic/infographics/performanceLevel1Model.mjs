// The model of the page of the performance Level 1 drawing (R-DIAGRAM-008): the content of the export, the flows that exist as pages,
// the svg, and the text of every box. Pure but for the export it reads (or the records it is given, for fixtures).
import { AGENT_E2_REPO } from '../build-your-ai/rules.mjs';
import { level1Content, level1Record, exportRecords, boxText, LEVEL1_ID } from './performanceLevel1.mjs';
import { drawLevel1 } from './performanceLevel1Draw.mjs';

/** The short name of a flow on a chip: "Windows is slow" becomes "Windows". */
const chipOf = (title) => title.replace(/\s+is slow$/i, '');

/** The flows the file names that have no page in the export: [{ box, id }]. A page of the site is made from each record of the export. */
export function missingFlows(record, records) {
  const have = new Set(records.map((r) => r.id));
  const c = level1Content(level1Record(record, records));
  return Object.entries(c.flows).flatMap(([box, ids]) => ids.filter((id) => !have.has(id)).map((id) => ({ box, id })));
}

/** The model of the page. The first argument reads the words of the wording folder. `record` and `records` are for fixtures. */
export function level1Model(wording, { record = null, records = null } = {}) {
  const all = records ?? exportRecords();
  const content = level1Content(level1Record(record, all));
  const titleOf = Object.fromEntries(all.map((r) => [r.id, r.title]));
  const links = {};
  for (const [box, ids] of Object.entries(content.flows)) {
    const ok = ids.filter((id) => titleOf[id]);
    if (ok.length) links[box] = ok.map((id) => ({ id, href: `/knowledge/${id}`, label: titleOf[id], chip: chipOf(titleOf[id]) }));
  }
  const words = {
    title: wording('infographic-performance-level-1', 'title'),
    legendScore: wording('infographic-performance-level-1', 'legend-score'),
    legendNone: wording('infographic-performance-level-1', 'legend-none'),
    legendHost: wording('infographic-performance-level-1', 'legend-host'),
    legendOpen: wording('infographic-performance-level-1', 'legend-open'),
    openFlow: (flow) => wording('infographic-performance-level-1', 'open-flow', { flow }),
  };
  const noFlow = content.boxes.map((b) => b.name).filter((n) => !links[n]);
  return {
    id: LEVEL1_ID,
    title: words.title,
    description: wording('infographic-performance-level-1', 'description'),
    svg: drawLevel1(content, links, words),
    texts: content.boxes.map((b) => ({ name: b.name, label: b.name, text: boxText(b), flows: links[b.name] ?? [] })),
    reference: `${AGENT_E2_REPO}/blob/main/ai-knowledge/sp5-framework/performance/${LEVEL1_ID}.md`,
    noFlow,
    noFlowLine: content.noFlowLine,
    content,
  };
}
