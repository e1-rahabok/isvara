// Old addresses keep working (R-CONTENT-015). Pure: next.config.mjs reads it, the tests import it.
//
// bookMoveRedirects: each key of book/book-moves.json ("<book>/<page>", an address of an earlier
// edition) answers 308 to its value, the page that holds the text now, or the Part's opening page
// when the Book no longer holds the chapter. A browser keeps the #section across a redirect.
// guideRedirects: /guide, /guide/<book> and /map answer 308 to /learn once /learn exists. Before
// that the site map keeps them live (requirements/site-map.md), so nothing redirects to a missing page.

export function bookMoveRedirects(moves) {
  return Object.entries(moves).map(([from, to]) => ({
    source: `/read/${from}`,
    destination: `/read/${to}`,
    permanent: true,
  }));
}

export function guideRedirects({ learnBuilt }) {
  if (!learnBuilt) return [{ source: '/map', destination: '/guide', permanent: true }];
  return [
    { source: '/guide', destination: '/learn', permanent: true },
    { source: '/guide/:book', destination: '/learn', permanent: true },
    { source: '/map', destination: '/learn', permanent: true },
  ];
}
