// The rules of which diagram a visitor sees (R-DIAGRAM-004), pure so a page test and a fixture can read them.
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** A diagram with no review date is a draft. */
export const isDraftDiagram = (entry) => !(typeof entry?.reviewed === 'string' && DATE.test(entry.reviewed));

/** On isvara.io nothing is shown unless reviewed; the parallel site shows drafts, marked. */
export const shownDiagrams = (map, { live }) => (map.diagrams ?? []).filter((d) => !live || !isDraftDiagram(d));

/** The diagrams the sitemap lists: reviewed ones only. */
export const indexedDiagrams = (map) => (map.diagrams ?? []).filter((d) => !isDraftDiagram(d));

/**
 * The diagrams that list a page of the Book, for the link on that page. `pageOf(section)` gives the { book, page } a section lives on.
 * Each comes with whether it is a draft, so the page marks the link (T-DIAGRAM-004c).
 */
export function diagramsOfPage(map, book, page, pageOf, { live }) {
  return shownDiagrams(map, { live })
    .filter((d) => (d.boxes ?? []).some((b) => (b.sections ?? []).some((s) => { const p = pageOf(s); return p && p.book === book && p.page === page; })))
    .map((d) => ({ id: d.id, draft: isDraftDiagram(d) }));
}
