// Headings of level 5 and deeper (R-CONTENT-011): the chapter index stops at level 4, so the course map finds a deeper heading here, in the
// Book's own Markdown. Only the course map's lookup, `check:book-map` and the text of a section read it; the chapter index and its
// consumers (the reader, the jump index, search, check-links) stay at level 4. Pure: the caller hands in the lines of a book.
import GithubSlugger from 'github-slugger';

/** The text of a heading as the reader's anchors and the index see it. */
export function headingText(raw) {
  return raw
    .replace(/<[^>]+>/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`~]/g, '')
    .replace(/\\(?=[^\w\s])/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Every heading of a page, in order: { level, line, title, slug }. The slug is the page's own (rehype-slug dedupes per page). */
export function headingsOfPage(lines, page) {
  const slugger = new GithubSlugger();
  const heads = [];
  let inFence = false;
  for (let i = page.startLine; i <= Math.min(page.endLine, lines.length - 1); i++) {
    if (/^\s*(```|~~~)/.test(lines[i])) { inFence = !inFence; continue; }
    if (inFence) continue;
    const m = /^(#{1,6})\s+(.+?)\s*$/.exec(lines[i]);
    if (!m) continue;
    const title = headingText(m[2]);
    if (!title) continue;
    heads.push({ level: m[1].length, line: i, title, slug: slugger.slug(title) });
  }
  return heads;
}

/**
 * The lookup the course map uses for a heading of level 5 or deeper. `books` is books.json, `pages` is book-pages.json, `readLines(file)` the
 * lines of a book's Markdown. Results are cached per page.
 */
export function makeDeep({ books, pages, readLines }) {
  const cache = new Map();
  const headings = (bookId, page) => {
    const key = `${bookId}/${page.slug}`;
    if (!cache.has(key)) {
      const file = books.find((b) => b.id === bookId)?.file;
      cache.set(key, file ? headingsOfPage(readLines(file), page) : []);
    }
    return cache.get(key);
  };
  return {
    /** Entries shaped like the chapter index's, for the headings of level 5 or deeper that match `s` (`heading`, `page`, `under`). */
    find(s) {
      const hits = [];
      for (const page of pages[s.book] ?? []) {
        if (s.page && page.slug !== s.page && !page.slug.startsWith(`${s.page}/`)) continue; // a chapter's sections sit on pages under it (R-CONTENT-031)
        const heads = headings(s.book, page);
        for (let i = 0; i < heads.length; i++) {
          const h = heads[i];
          if (h.level < 5 || h.title !== s.heading) continue;
          if (s.under) {
            const chain = (Array.isArray(s.under) ? [...s.under] : [s.under]).reverse();
            let at = i, level = h.level, ok = true;
            for (const name of chain) {
              let parent = -1;
              for (let j = at - 1; j >= 0; j--) if (heads[j].level < level) { parent = j; break; }
              if (parent < 0 || heads[parent].title !== name) { ok = false; break; }
              at = parent; level = heads[parent].level;
            }
            if (!ok) continue;
          }
          const inside = [];
          for (let j = i + 1; j < heads.length && heads[j].level > h.level; j++) if (heads[j].level === h.level + 1) inside.push(heads[j].title);
          hits.push({ book: s.book, page: page.slug, level: h.level, title: h.title, anchor: h.slug, line: h.line, deep: true, inside });
        }
      }
      return hits;
    },
  };
}
