// The rules of which diagram a visitor sees (R-DIAGRAM-004), pure so a page test and a fixture can read them.
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** A diagram with no review date is unreviewed: not indexed, and not shown on isvara.io. */
export const isUnreviewedDiagram = (entry) => !(typeof entry?.reviewed === 'string' && DATE.test(entry.reviewed));

/** On isvara.io nothing is shown unless reviewed; the parallel site shows them, with no mark. */
export const shownDiagrams = (map, { live }) => (map.diagrams ?? []).filter((d) => !live || !isUnreviewedDiagram(d));

/** The diagrams the sitemap lists: reviewed ones only. */
export const indexedDiagrams = (map) => (map.diagrams ?? []).filter((d) => !isUnreviewedDiagram(d));

/**
 * The diagrams that list a page of the Book, for the link on that page. `pageOf(section)` gives the { book, page } a section lives on.
 * Each comes with whether it is unreviewed (T-DIAGRAM-004c).
 */
export function diagramsOfPage(map, book, page, pageOf, { live }) {
  return shownDiagrams(map, { live })
    .filter((d) => (d.boxes ?? []).some((b) => (b.sections ?? []).some((s) => { const p = pageOf(s); return p && p.book === book && p.page === page; })))
    .map((d) => ({ id: d.id, unreviewed: isUnreviewedDiagram(d) }));
}

/**
 * The diagram a Book page opens with, when the author placed one there (R-DIAGRAM-008): the entry whose `place` names this page.
 * The author's placement is the reason it shows on isvara.io too, so the review date does not decide it.
 */
export const placedDiagram = (map, book, page) =>
  (map.diagrams ?? []).find((d) => d.place && d.place.book === book && d.place.page === page) ?? null;
