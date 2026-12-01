// Regenerate book/chapter-index.json + book/book-pages.json from the book Markdown.
//
// Pagination: each book is split into chapter PAGES. A page boundary is every TOP-level heading —
// the SHALLOWEST level the book actually uses (parts: h1; the Executive Summary's chapters are h2s,
// which once silently produced a zero-page book and 404s when this assumed h1) — plus, for any
// top section whose body exceeds THRESHOLD words, each of its next-level headings AFTER the first
// (the lead-in and its first sub-heading stay on the section's page, so no near-empty lead-in
// pages). Each page is the Markdown slice between consecutive boundary headings. Recorded levels
// are NORMALISED so the top level is always 1 — every consumer (home Library level-1 filter,
// sidebar indentation, the outline) keeps its semantics whatever the raw heading depths are.
//
// Anchors: rehype-slug (the reader) dedupes heading ids WITHIN each rendered page, so we reset the
// github-slugger at each page boundary here to match. Page url-slugs use a separate book-level
// slugger so they stay unique per book. Run: node scripts/gen-chapter-index.mjs
import fs from 'node:fs';
import GithubSlugger from 'github-slugger';

const THRESHOLD = 22000; // words; an h1 larger than this is sub-split at its h2 boundaries

// Top-level (h1) sections to drop from the site (reader pages + citation index) because they are
// Word artifacts that don't render as real pages: the auto-generated "Contents" TOC (its hyperlinks
// are stripped by the reader, leaving a blank page — the site's own nav is the table of contents).
// The book Markdown keeps them (they still feed the model context); they just aren't browsable. Only
// leading and/or trailing runs of excluded h1s are supported. (Per-Part front matter and Part 4's
// Epilogue are h2/prose, not h1, so they are stripped in agent-e2's project/tools/book_conversion.py instead.)
const EXCLUDE = { 'exec-summary': new Set(['Contents']) };

const books = JSON.parse(fs.readFileSync('book/books.json', 'utf-8'));

function headingText(raw) {
  return raw
    .replace(/<[^>]+>/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`~]/g, '')
    .replace(/\\(?=[^\w\s])/g, '') // drop Markdown escape backslashes (e.g. "Cost \| Capacity" -> "Cost | Capacity")
    .replace(/\s+/g, ' ')
    .trim();
}
const words = (s) => (s.match(/\S+/g) || []).length;

const index = [];
const bookPages = {};

for (const b of books) {
  let lines = fs.readFileSync(b.file, 'utf-8').split('\n');

  // Pass 1: collect headings (fence-aware) with their line index.
  let headings = [];
  let inFence = false;
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*(```|~~~)/.test(lines[i])) { inFence = !inFence; continue; }
    if (inFence) continue;
    const m = /^(#{1,6})\s+(.+?)\s*$/.exec(lines[i]);
    if (!m) continue;
    const title = headingText(m[2]);
    if (title) headings.push({ level: m[1].length, title, line: i });
  }

  // The book's top heading level: h1 where h1s exist, else the shallowest level present.
  const TOP = headings.length ? Math.min(...headings.map((h) => h.level)) : 1;

  // Drop a leading and/or trailing run of excluded top-level sections. Trailing: truncate the line
  // array at the start of the trailing run (remaining indices stay aligned to the real file). Leading:
  // start the book at the first non-excluded top heading (earlier lines then fall before the first
  // page and are never sliced). Both just narrow the [startCut, endCut) window the pager sees.
  const excl = EXCLUDE[b.id];
  let startCut = 0; // where the book's readable content begins (after any leading excluded run)
  if (excl) {
    const bookH1s = headings.filter((h) => h.level === TOP);
    let endCut = lines.length;
    for (let j = bookH1s.length - 1; j >= 0 && excl.has(bookH1s[j].title); j--) endCut = bookH1s[j].line;
    for (let j = 0; j < bookH1s.length && excl.has(bookH1s[j].title); j++) {
      startCut = j + 1 < bookH1s.length ? bookH1s[j + 1].line : endCut;
    }
    if (endCut < lines.length) lines = lines.slice(0, endCut);
    headings = headings.filter((h) => h.line >= startCut && h.line < endCut);
  }

  // Prefix sum of words per line, for O(1) range word counts (used by the size-based depth split).
  const prefixWords = new Array(lines.length + 1).fill(0);
  for (let i = 0; i < lines.length; i++) prefixWords[i + 1] = prefixWords[i] + words(lines[i]);
  const rangeWords = (a, e) => prefixWords[Math.min(e, lines.length)] - prefixWords[a];

  // Word count per top section (top heading to the next), to decide which ones sub-split.
  const h1s = headings.filter((h) => h.level === TOP);
  const h1Words = new Map();
  for (let j = 0; j < h1s.length; j++) {
    const start = h1s[j].line;
    const end = j + 1 < h1s.length ? h1s[j + 1].line : lines.length;
    h1Words.set(start, rangeWords(start, end));
  }

  // Page boundaries: every h1; plus its h2s when the h1 either exceeds THRESHOLD words OR is a
  // "PART n" section. A PART splits at EVERY h2 (its lead-in is the Table of Contents, a page in its
  // own right, so every chapter is listed separately, including the first); a non-PART oversized h1
  // keeps its first h2 on the h1 page to avoid a near-empty lead-in.
  const boundaryLines = new Set(h1s.map((h) => h.line));
  let curH1 = null;
  let curH1IsPart = false;
  let firstH2Seen = false;
  for (const h of headings) {
    if (h.level === TOP) { curH1 = h.line; curH1IsPart = /^part\s+\d+/i.test(h.title); firstH2Seen = false; }
    else if (h.level === TOP + 1 && curH1 != null && ((h1Words.get(curH1) || 0) > THRESHOLD || curH1IsPart)) {
      if (firstH2Seen || curH1IsPart) boundaryLines.add(h.line);
      firstH2Seen = true;
    }
  }

  // Depth split: the h1/h2 pass only splits one level deep, so a single oversized h2 (whose chapters
  // are h3, as in the new Parts where every chapter sits under one "PART n" h1) would still be one
  // huge page. Iteratively split any page still over THRESHOLD at the shallowest heading level inside
  // it that has >=2 headings (else the shallowest available), keeping the first sub-heading on the
  // lead page. Repeats until every page fits or has no deeper heading to split on.
  const headingByLine = new Map(headings.map((h) => [h.line, h]));
  for (let pass = 0; pass < 50; pass++) {
    let changed = false;
    const bl = [...boundaryLines].sort((a, z) => a - z);
    for (let i = 0; i < bl.length; i++) {
      const s = bl[i];
      const e = i + 1 < bl.length ? bl[i + 1] : lines.length;
      if (rangeWords(s, e) <= THRESHOLD) continue;
      const sLevel = headingByLine.get(s)?.level ?? 0;
      const inner = headings.filter((h) => h.line > s && h.line < e && h.level > sLevel && !boundaryLines.has(h.line));
      if (!inner.length) continue; // oversized but nothing deeper to split on — leave it
      const byLevel = new Map();
      for (const h of inner) { if (!byLevel.has(h.level)) byLevel.set(h.level, []); byLevel.get(h.level).push(h); }
      const levels = [...byLevel.keys()].sort((a, z) => a - z);
      const splitLevel = levels.find((L) => byLevel.get(L).length >= 2) ?? levels[0];
      const heads = byLevel.get(splitLevel);
      const from = heads.length === 1 ? 0 : 1; // >=2: keep the first on the lead page; ==1: split before it
      for (let k = from; k < heads.length; k++) {
        if (!boundaryLines.has(heads[k].line)) { boundaryLines.add(heads[k].line); changed = true; }
      }
    }
    if (!changed) break;
  }

  const boundaries = headings.filter((h) => boundaryLines.has(h.line));

  // Pages: book-unique url-slug, display number, and the line range to slice.
  const pageSlugger = new GithubSlugger();
  let major = 0;
  let minor = 0;
  const pages = boundaries.map((h, idx) => {
    const slug = pageSlugger.slug(h.title);
    if (h.level === TOP) {
      // Number "PART n" sections by their real part number (PART 4 -> 4, not 3, since PART 3 is a
      // separate book); everything else just counts up.
      const pm = /^part\s+(\d+)/i.exec(h.title);
      major = pm ? parseInt(pm[1], 10) : major + 1;
      minor = 0;
    } else minor++;
    const num = h.level === TOP ? `${major}` : `${major}.${minor}`;
    // The FIRST page starts at the book's content start (startCut), not at its own heading line, so
    // the front matter before the first h1 (Foreword, Reviewer, Acknowledgements, How To Use This
    // Book) still renders. No headings exist before the first h1 in any book, so the per-page
    // anchor slugger sequence is unchanged.
    const startLine = idx === 0 ? startCut : h.line;
    const endLine = (idx + 1 < boundaries.length ? boundaries[idx + 1].line : lines.length) - 1;
    return { slug, title: h.title, level: h.level - TOP + 1, num, startLine, endLine };
  });
  bookPages[b.id] = pages;

  // Index entries: per-page slugger for anchors (matches rehype-slug on each rendered page).
  // rehype-slug slugs EVERY heading h1-h6 and advances its dedup counter over all of them, so the
  // slugger must advance over every in-range heading here too; we only *record* h1-h3.
  for (const page of pages) {
    const anchorSlugger = new GithubSlugger();
    for (const h of headings) {
      if (h.line < page.startLine || h.line > page.endLine) continue;
      const anchor = anchorSlugger.slug(h.title);
      if (h.level - TOP + 1 > 4) continue; // record 4 levels below TOP (the outline goes that deep)
      index.push({
        book: b.id,
        bookTitle: b.title,
        altitude: b.altitude,
        level: h.level - TOP + 1,
        title: h.title,
        anchor,
        page: page.slug,
        href: `/read/${b.id}/${page.slug}#${anchor}`,
      });
    }
  }
}

fs.writeFileSync('book/chapter-index.json', JSON.stringify(index, null, 2) + '\n');
fs.writeFileSync('book/book-pages.json', JSON.stringify(bookPages, null, 2) + '\n');

// Slim, minified client artifacts so the full 665-entry index never ships to the browser.
// jump-index: the fields the "Jump to" search (AskIoPanel) and the home Library need, h1-h3 only.
// anchor-pages: the anchor -> page map HashResolver uses to forward stray /read/<slug>#anchor links.
const jumpIndex = index
  .filter((e) => e.level <= 3)
  .map((e) => ({ title: e.title, bookTitle: e.bookTitle, href: e.href, level: e.level, book: e.book }));
const anchorPages = {};
// First-wins: the per-page slugger reset means the same anchor slug legitimately recurs across pages,
// so keep the FIRST (document-order) page that owns it. Last-wins would forward a stray
// /read/<book>#anchor to the wrong (last) page. Matches the old chapters.find() resolver.
for (const e of index) {
  const m = (anchorPages[e.book] ??= {});
  if (!(e.anchor in m)) m[e.anchor] = e.page;
}
fs.writeFileSync('book/jump-index.json', JSON.stringify(jumpIndex) + '\n');
fs.writeFileSync('book/anchor-pages.json', JSON.stringify(anchorPages) + '\n');

const pageCount = Object.values(bookPages).reduce((s, p) => s + p.length, 0);
console.log('wrote', index.length, 'index entries (', jumpIndex.length, 'client jump entries ) across', pageCount, 'pages');
for (const [id, p] of Object.entries(bookPages)) console.log('  ', id, '->', p.length, 'pages');
