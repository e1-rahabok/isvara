import map from '@/book/diagram-map.json';
import index from '@/book/chapter-index.json';
import { drawCadence, CORRECTED } from './cadenceMap.mjs';
import { DIAGRAMS, diagramOf, diagramTexts, drawDiagram, omitted } from './diagrams.mjs';
import { diagramsOfPage, indexedDiagrams, isUnreviewedDiagram, opensBeforeReview, placedDiagram, shownDiagrams } from './diagramRules.mjs';
import { resolveSection, viewOfSection } from '../book-reading/bookMap.mjs';
import { viewData } from '../book-reading/learnData';
import { isLiveSite } from '@/site-logic/common/deployment.mjs';

// The data of the pages under /infographics (R-DIAGRAM-001 to R-DIAGRAM-004), read at build time, server only.
type Entry = { id: string; reviewed?: string; openBeforeReview?: boolean; boxes: { box: string; opens?: string; sections: object[] }[] };
const entries = (map as unknown as { diagrams: Entry[] }).diagrams;
const live = isLiveSite();

/** The addresses to build: every diagram on the parallel site, none on isvara.io (R-DIAGRAM-004). */
export const diagramIds = (): string[] => shownDiagrams({ diagrams: entries }, { live }).map((d: { id: string }) => d.id);

/** The address each box opens: the page the entry names in `opens` (R-DIAGRAM-010), else its first section of the Book. */
function boxLinks(entry: Entry, sections: Record<string, { href: string }[]>): Record<string, string> {
  const opens = Object.fromEntries(entry.boxes.filter((b) => b.opens).map((b) => [b.box, b.opens as string]));
  return { ...Object.fromEntries(Object.entries(sections).filter(([, v]) => v.length > 0).map(([k, v]) => [k, v[0].href])), ...opens };
}

export function diagramModel(id: string) {
  const d = diagramOf(id);
  const entry = entries.find((e) => e.id === id);
  if (!d || !entry || (live && isUnreviewedDiagram(entry) && !opensBeforeReview(entry))) return null;
  const sections = Object.fromEntries(entry.boxes.map((b) => [b.box, b.sections.map((s) => viewOfSection(viewData, s))]));
  const links = boxLinks(entry, sections);
  return {
    id,
    title: d.title as string,
    description: d.description as string,
    intro: !!(d as { intro?: boolean }).intro,
    unreviewed: isUnreviewedDiagram(entry),
    svg: d.html ? '' : (drawDiagram(d, links) as string),
    html: d.html ? (drawCadence(links, Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, v[0]?.heading]))) as string) : null,
    corrected: d.html ? (CORRECTED as { what: string; why: string }[]) : (((d as { corrected?: { what: string; why: string }[] }).corrected ?? [])),
    original: !!(d as { original?: boolean }).original,
    texts: (diagramTexts(d, links) as { name: string; label: string; text: string }[]).map((t) => ({ ...t, sections: sections[t.name] ?? [] })),
    omitted: omitted(d, links) as string[],
  };
}

/** The diagrams that list a page of the Book, for its link: none on isvara.io until reviewed. */
export function diagramsForPage(book: string, page: string): { id: string; title: string; unreviewed: boolean }[] {
  const pageOf = (s: object) => { const r = resolveSection(index as never, s, viewData.deep); const e = r.entry as { book: string; page: string } | undefined; return e ? { book: e.book, page: e.page } : null; };
  return (diagramsOfPage({ diagrams: entries }, book, page, pageOf, { live }) as { id: string; unreviewed: boolean }[])
    .map((x) => ({ ...x, title: diagramOf(x.id)?.title as string }));
}

/** The addresses the sitemap lists: reviewed diagrams only. */
export const diagramAddresses = (): string[] => (indexedDiagrams({ diagrams: entries }) as { id: string }[]).map((d) => `/infographics/${d.id}`);
export const allDiagramIds = (): string[] => DIAGRAMS.map((d: { id: string }) => d.id);

/** The SP5 drawing is the front door of "the SP5 framework, in order" on /learn: the parallel site shows its link. */
export const sp5Door = (): { href: string } | null => {
  const e = entries.find((x) => x.id === 'sp5');
  return e && diagramIds().includes('sp5') ? { href: '/infographics/sp5' } : null;
};

/**
 * The drawing a Book page opens with (R-DIAGRAM-008): its SVG, with each box linking to its section, and the author's text of each box.
 * Null for a page the author placed no drawing on. Built on isvara.io too: the author's placement shows it there.
 */
export function placedFigure(book: string, page: string) {
  const entry = placedDiagram({ diagrams: entries }, book, page) as Entry | null;
  const d = entry && diagramOf(entry.id);
  if (!entry || !d || d.html) return null;
  const sections = Object.fromEntries(entry.boxes.map((b) => [b.box, b.sections.map((s) => viewOfSection(viewData, s))]));
  const links = boxLinks(entry, sections);
  return {
    id: entry.id,
    title: d.title as string,
    svg: drawDiagram(d, links) as string,
    texts: (diagramTexts(d, links) as { name: string; label: string; text: string }[]),
  };
}
