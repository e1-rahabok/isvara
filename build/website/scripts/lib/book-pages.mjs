// The pages, the index entries and the numbers of one book (R-CONTENT-028). Used by scripts/gen-chapter-index.mjs and by
// qa/check-book-numbers.mjs, so the rule is written once and the check can run it on a fixture Part.
//
// Pagination: a book is split into chapter PAGES. A page boundary is every TOP-level heading (the SHALLOWEST level the
// book actually uses), plus, for a top section whose body exceeds `threshold` words, each of its next-level headings after the
// first. Pages are cut for length only: the numbers never come from the pages (see numberHeadings).
import GithubSlugger from 'github-slugger';

export const THRESHOLD = 22000; // words; a top section larger than this is sub-split at its next-level headings

const stripTags = (s) => { let t = s; for (let prev = ''; prev !== t;) { prev = t; t = t.replace(/<[^<>]*>/g, ''); } return t; }; // repeated, so "<<b>script>" leaves no tag

export function headingText(raw) {
  return stripTags(raw)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`~]/g, '')
    .replace(/\\(?=[^\w\s])/g, '') // drop Markdown escape backslashes (e.g. "Cost \| Capacity" -> "Cost | Capacity")
    .replace(/\s+/g, ' ')
    .trim();
}
/** The slug of a title, as a page address takes it. */
export const slugOf = (title) => new GithubSlugger().slug(title);
const words = (s) => (s.match(/\S+/g) || []).length;

/** The headings of a book's lines (fence-aware), with their line index. */
export function readHeadings(lines) {
  const headings = [];
  let inFence = false;
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*(```|~~~)/.test(lines[i])) { inFence = !inFence; continue; }
    if (inFence) continue;
    const m = /^(#{1,6})\s+(.+?)\s*$/.exec(lines[i]);
    if (!m) continue;
    const title = headingText(m[2]);
    if (title) headings.push({ level: m[1].length, title, line: i });
  }
  return headings;
}

/**
 * The number of each heading, from the heading hierarchy alone (R-CONTENT-028, requirements/book-numbering.md).
 *
 * A heading's depth is its parent's depth plus 1, where the parent is the nearest earlier heading of a shallower level, so a
 * heading that skips a level ("####" straight under "##") sits one level below its parent. In a book with a "PART n" heading
 * that heading is depth 1, a chapter is depth 2 and a section depth 3; in a book without one (the Executive Summary) a chapter
 * is depth 1 and a section depth 2. A chapter is numbered by its place among the chapters of the book from `firstChapter`; a
 * section by its chapter and its place in it. Deeper headings and the Part heading have no number.
 *
 * `headings` are in document order. Returns the same objects with `kind` ('part' | 'chapter' | 'section' | 'deeper'),
 * `num` ('' for part and deeper) and `chapterNum` (the number of the chapter the heading is in, '' before the first).
 */
export function numberHeadings(headings, { partBook, firstChapter = 1 }) {
  const stack = [];
  let chapter = firstChapter - 1;
  let section = 0;
  let inChapter = '';
  const chapterDepth = partBook ? 2 : 1;
  return headings.map((h) => {
    while (stack.length && stack[stack.length - 1] >= h.level) stack.pop();
    const depth = stack.length + 1;
    stack.push(h.level);
    let kind, num = '';
    if (depth < chapterDepth) { kind = 'part'; inChapter = ''; }
    else if (depth === chapterDepth) { kind = 'chapter'; chapter++; section = 0; num = `${chapter}`; inChapter = num; }
    else if (depth === chapterDepth + 1) { kind = 'section'; section++; num = `${chapter}.${section}`; }
    else kind = 'deeper';
    return { ...h, depth, kind, num, chapterNum: inChapter };
  });
}

/**
 * Pages, index entries and outline of one book.
 * b = { id, title, altitude }, text = the book's Markdown, opts = { threshold, exclude: Set of top headings to drop, firstChapter }
 */
export function buildBook(b, text, { threshold = THRESHOLD, exclude, firstChapter = 1 } = {}) {
  let lines = text.split('\n');
  let headings = readHeadings(lines);

  // The book's top heading level: h1 where h1s exist, else the shallowest level present.
  const TOP = headings.length ? Math.min(...headings.map((h) => h.level)) : 1;

  // Drop a leading and/or trailing run of excluded top-level sections (see gen-chapter-index.mjs).
  let startCut = 0;
  if (exclude) {
    const bookH1s = headings.filter((h) => h.level === TOP);
    let endCut = lines.length;
    for (let j = bookH1s.length - 1; j >= 0 && exclude.has(bookH1s[j].title); j--) endCut = bookH1s[j].line;
    for (let j = 0; j < bookH1s.length && exclude.has(bookH1s[j].title); j++) {
      startCut = j + 1 < bookH1s.length ? bookH1s[j + 1].line : endCut;
    }
    if (endCut < lines.length) lines = lines.slice(0, endCut);
    headings = headings.filter((h) => h.line >= startCut && h.line < endCut);
  }

  const partBook = headings.some((h) => h.level === TOP && /^part\s+\d+/i.test(h.title));
  headings = numberHeadings(headings, { partBook, firstChapter });

  // Prefix sum of words per line, for O(1) range word counts (used by the size-based depth split).
  const prefixWords = new Array(lines.length + 1).fill(0);
  for (let i = 0; i < lines.length; i++) prefixWords[i + 1] = prefixWords[i] + words(lines[i]);
  const rangeWords = (a, e) => prefixWords[Math.min(e, lines.length)] - prefixWords[a];

  const h1s = headings.filter((h) => h.level === TOP);
  const h1Words = new Map();
  for (let j = 0; j < h1s.length; j++) {
    const start = h1s[j].line;
    const end = j + 1 < h1s.length ? h1s[j + 1].line : lines.length;
    h1Words.set(start, rangeWords(start, end));
  }

  // Page boundaries: every h1; plus its h2s when the h1 either exceeds the threshold OR is a "PART n" section. A PART splits at
  // EVERY h2; a non-PART oversized h1 keeps its first h2 on the h1 page.
  const boundaryLines = new Set(h1s.map((h) => h.line));
  // Every numbered section is a page of its own (R-CONTENT-031).
  for (const h of headings) if (h.kind === 'section') boundaryLines.add(h.line);
  let curH1 = null;
  let curH1IsPart = false;
  let firstH2Seen = false;
  for (const h of headings) {
    if (h.level === TOP) { curH1 = h.line; curH1IsPart = /^part\s+\d+/i.test(h.title); firstH2Seen = false; }
    else if (h.level === TOP + 1 && curH1 != null && ((h1Words.get(curH1) || 0) > threshold || curH1IsPart)) {
      if (firstH2Seen || curH1IsPart) boundaryLines.add(h.line);
      firstH2Seen = true;
    }
  }

  // Depth split: any page still over the threshold is split at the shallowest heading level inside it that has >=2 headings.
  const headingByLine = new Map(headings.map((h) => [h.line, h]));
  for (let pass = 0; pass < 50; pass++) {
    let changed = false;
    const bl = [...boundaryLines].sort((a, z) => a - z);
    for (let i = 0; i < bl.length; i++) {
      const s = bl[i];
      const e = i + 1 < bl.length ? bl[i + 1] : lines.length;
      if (rangeWords(s, e) <= threshold) continue;
      const sLevel = headingByLine.get(s)?.level ?? 0;
      const inner = headings.filter((h) => h.line > s && h.line < e && h.level > sLevel && !boundaryLines.has(h.line));
      if (!inner.length) continue;
      const byLevel = new Map();
      for (const h of inner) { if (!byLevel.has(h.level)) byLevel.set(h.level, []); byLevel.get(h.level).push(h); }
      const levels = [...byLevel.keys()].sort((a, z) => a - z);
      const splitLevel = levels.find((L) => byLevel.get(L).length >= 2) ?? levels[0];
      const heads = byLevel.get(splitLevel);
      const from = heads.length === 1 ? 0 : 1;
      for (let k = from; k < heads.length; k++) {
        if (!boundaryLines.has(heads[k].line)) { boundaryLines.add(heads[k].line); changed = true; }
      }
    }
    if (!changed) break;
  }

  const boundaries = headings.filter((h) => boundaryLines.has(h.line));

  // Pages: book-unique url-slug, the number of the page's own heading (never a count of pages), and the line range to slice.
  // A page cut at a heading with no number of its own takes the number of the heading it sits in.
  // A section's address sits under its chapter's: /read/<book>/<chapter>/<section> (R-CONTENT-031), so the same section title under two
  // chapters gives two addresses and no slug takes a counter. A page cut deeper (a section too long for one page) sits under its section.
  const pageSlugger = new GithubSlugger();
  const childSeen = new Map(); // parent slug -> { slug: count } of the pages under it
  const childSlug = (parent, title) => {
    const base = slugOf(title);
    const seen = childSeen.get(parent) ?? childSeen.set(parent, new Map()).get(parent);
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return `${parent}/${n === 1 ? base : `${base}-${n}`}`; // the second page of a title in one chapter takes -2 (R-CONTENT-031)
  };
  let lastNum = '';
  let chapterSlug = '';
  let sectionSlug = '';
  const pages = boundaries.map((h, idx) => {
    let slug;
    if (h.kind === 'section') { slug = childSlug(chapterSlug, h.title); sectionSlug = slug; }
    else if (h.kind === 'deeper' && chapterSlug) slug = childSlug(sectionSlug || chapterSlug, h.title);
    else { slug = pageSlugger.slug(h.title); if (h.kind === 'chapter') { chapterSlug = slug; sectionSlug = ''; } }
    const num = h.num || (h.kind === 'deeper' ? lastNum : '');
    lastNum = h.num || lastNum;
    const startLine = idx === 0 ? startCut : h.line;
    const endLine = (idx + 1 < boundaries.length ? boundaries[idx + 1].line : lines.length) - 1;
    return { slug, title: h.title, level: h.level - TOP + 1, num, chapter: h.kind === 'part' ? '' : h.chapterNum, startLine, endLine };
  });

  // Index entries: per-page slugger for anchors (matches rehype-slug on each rendered page). rehype-slug slugs EVERY heading and
  // advances its dedup counter over all of them, so the slugger advances over every in-range heading; only 4 levels are recorded.
  const entries = [];
  const outline = []; // each chapter with its sections, each with the page it is on and its anchor
  for (const page of pages) {
    const anchorSlugger = new GithubSlugger();
    for (const h of headings) {
      if (h.line < page.startLine || h.line > page.endLine) continue;
      const anchor = anchorSlugger.slug(h.title);
      if (h.level - TOP + 1 > 4) continue;
      const e = {
        book: b.id,
        bookTitle: b.title,
        altitude: b.altitude,
        level: h.level - TOP + 1,
        title: h.title,
        anchor,
        page: page.slug,
        // The heading a page starts with is the page itself: its address has no fragment (R-CONTENT-031).
        href: `/read/${b.id}/${page.slug}${h.line === page.startLine || (page.startLine === startCut && h.line === boundaries[0].line) ? '' : `#${anchor}`}`,
      };
      if (h.num) e.num = h.num;
      entries.push(e);
      const item = { num: h.num, title: h.title, page: page.slug, anchor };
      if (h.kind === 'chapter') outline.push({ ...item, sections: [] });
      else if (h.kind === 'section') outline[outline.length - 1]?.sections.push(item);
    }
  }

  return { pages, entries, outline };
}
