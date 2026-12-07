import map from '@/book/diagram-map.json';
import index from '@/book/chapter-index.json';
import { drawCadence, CORRECTED } from './cadenceMap.mjs';
import { DIAGRAMS, diagramOf, diagramTexts, drawDiagram, omitted } from './diagrams.mjs';
import { diagramsOfPage, indexedDiagrams, isDraftDiagram, shownDiagrams } from './diagramRules.mjs';
import { resolveSection, viewOfSection } from '../book-reading/bookMap.mjs';
import { viewData } from '../book-reading/learnData';
import { isLiveSite } from '@/site-logic/common/deployment.mjs';

// The data of the pages under /infographics (R-DIAGRAM-001 to R-DIAGRAM-004), read at build time, server only.
type Entry = { id: string; reviewed?: string; boxes: { box: string; sections: object[] }[] };
const entries = (map as unknown as { diagrams: Entry[] }).diagrams;
const live = isLiveSite();

/** The addresses to build: every diagram on the parallel site, none on isvara.io (R-DIAGRAM-004). */
export const diagramIds = (): string[] => shownDiagrams({ diagrams: entries }, { live }).map((d: { id: string }) => d.id);

export function diagramModel(id: string) {
  const d = diagramOf(id);
  const entry = entries.find((e) => e.id === id);
  if (!d || !entry || (live && isDraftDiagram(entry))) return null;
  const sections = Object.fromEntries(entry.boxes.map((b) => [b.box, b.sections.map((s) => viewOfSection(viewData, s))]));
  const links = Object.fromEntries(Object.entries(sections).filter(([, v]) => v.length > 0).map(([k, v]) => [k, v[0].href]));
  return {
    id,
    title: d.title as string,
    description: d.description as string,
    draft: isDraftDiagram(entry),
    svg: d.html ? '' : (drawDiagram(d, links) as string),
    html: d.html ? (drawCadence(links, Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, v[0]?.heading]))) as string) : null,
    corrected: d.html ? (CORRECTED as { what: string; why: string }[]) : (((d as { corrected?: { what: string; why: string }[] }).corrected ?? [])),
    original: !!(d as { original?: boolean }).original,
    texts: (diagramTexts(d, links) as { name: string; label: string; text: string }[]).map((t) => ({ ...t, sections: sections[t.name] ?? [] })),
    omitted: omitted(d, links) as string[],
  };
}

/** The diagrams that list a page of the Book, for its link: none on isvara.io until reviewed. */
export function diagramsForPage(book: string, page: string): { id: string; title: string; draft: boolean }[] {
  const pageOf = (s: object) => { const r = resolveSection(index as never, s, viewData.deep); const e = r.entry as { book: string; page: string } | undefined; return e ? { book: e.book, page: e.page } : null; };
  return (diagramsOfPage({ diagrams: entries }, book, page, pageOf, { live }) as { id: string; draft: boolean }[])
    .map((x) => ({ ...x, title: diagramOf(x.id)?.title as string }));
}

/** The addresses the sitemap lists: reviewed diagrams only. */
export const diagramAddresses = (): string[] => (indexedDiagrams({ diagrams: entries }) as { id: string }[]).map((d) => `/infographics/${d.id}`);
export const allDiagramIds = (): string[] => DIAGRAMS.map((d: { id: string }) => d.id);

/** Every drawing the build shows, for the list on /learn: the parallel site marks a draft, isvara.io shows none until reviewed. */
export const listedDiagrams = (): { id: string; title: string; draft: boolean }[] => diagramIds().map((id) => ({ id, title: diagramOf(id)?.title as string, draft: isDraftDiagram(entries.find((e) => e.id === id) as Entry) }));

/** The SP5 drawing is the front door of "the SP5 framework, in order" on /learn: the parallel site shows its link, marked while it is a draft. */
export const sp5Door = (): { href: string; draft: boolean } | null => {
  const e = entries.find((x) => x.id === 'sp5');
  return e && diagramIds().includes('sp5') ? { href: '/infographics/sp5', draft: isDraftDiagram(e) } : null;
};
