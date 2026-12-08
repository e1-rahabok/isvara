// Validate every hardcoded /read/... link in the code against the generated indexes.
//
// Why this exists: content refreshes rewrite chapter-index.json and book-pages.json, and a link in
// a component then rots SILENTLY — either into a 404 (the page slug disappeared) or, worse, into a
// 200 that scrolls nowhere (the page still exists but the anchor is gone). Both shipped to
// production before: the Super Metrics anchors of Part 4 (16 links, hard 404 once a stale manifest was
// finally regenerated) and two Advanced Troubleshooting citations pointing at headings that exist
// nowhere in the corpus.
//
// Run: node ../../qa/check-read-links.mjs [--warn]
//   default  exit 1 if any link is broken (a gate)
//   --warn   report and exit 0 (used at the end of `npm run reindex`, so a content refresh reports
//            breakage without blocking the content itself from shipping)
import fs from 'node:fs';
import path from 'node:path';

const WARN = process.argv.includes('--warn');
const ROOT = process.cwd();
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf-8'));

const books = read('book/books.json');
const bookIds = new Set(books.map((b) => b.id));
const bookPages = read('book/book-pages.json');
const index = read('book/chapter-index.json');

// book -> page -> Set(anchors)
const anchorsByPage = new Map();
for (const e of index) {
  const key = `${e.book}/${e.page}`;
  if (!anchorsByPage.has(key)) anchorsByPage.set(key, new Set());
  anchorsByPage.get(key).add(e.anchor);
}
// A note of the Book is a page at notes/<id> under the reader (R-CONTENT-025); an id the list of notes does not name is broken.
const noteIds = new Set(fs.existsSync(path.join(ROOT, 'book/book-notes.json')) ? read('book/book-notes.json').filter((n) => n.kind === 'note').map((n) => n.id) : []);
const pagesByBook = new Map(Object.entries(bookPages).map(([b, ps]) => [b, new Set(ps.map((p) => p.slug))]));

// Source surfaces that can carry a literal citation. Generated indexes are excluded (they are the
// source of truth), as are the books' own Markdown (their internal links are a separate concern).
const DIRS = ['app', 'user-interface', 'site-logic', '../../qa'];
const EXTRA_FILES = ['site-logic/answering/sample-answers.json'];
const EXTS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.json']);

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) walk(rel, out);
    else if (EXTS.has(path.extname(entry.name))) out.push(rel);
  }
  return out;
}

const files = [...DIRS.flatMap((d) => (fs.existsSync(path.join(ROOT, d)) ? walk(d) : [])), ...EXTRA_FILES];

// A literal link: /read/<book>[/<page>][#<anchor>]. Template literals with ${...} are dynamic and
// skipped (the reader, sitemap and Library build hrefs from the index itself).
const LINK = /\/read\/[A-Za-z0-9_\-/#.]+/g;
const broken = [];
let checked = 0;

for (const file of files) {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf-8');
  const lines = text.split('\n');
  lines.forEach((line, i) => {
    if (line.includes('${')) return; // dynamic href construction
    for (const m of line.matchAll(LINK)) {
      // A file path of a page, such as app/(reading)/read/notes/[note]/page.tsx in the list of moved pages, is not a link: a route group's ")" comes before it.
      if (line[m.index - 1] === ')') continue;
      const href = m[0].replace(/[.,)'"`\]]+$/, '');
      const [pathPart, anchor] = href.split('#');
      const parts = pathPart.split('/').filter(Boolean); // ['read', book, page?, section?]
      const [, book] = parts;
      const page = parts.slice(2).join('/'); // a chapter, or a chapter and a section (R-CONTENT-031)
      // A bare "/read/" (or "/read/...") is prose or a prefix test, not a citation.
      if (!book || book === '...') continue;
      checked++;
      const at = `${file}:${i + 1}`;
      if (book === 'notes') {
        if (!page || !noteIds.has(page)) broken.push({ at, href, why: `unknown note "${page ?? ''}"` });
        continue;
      }
      if (!bookIds.has(book)) { broken.push({ at, href, why: `unknown book "${book}"` }); continue; }
      if (!page) {
        // /read/<book> is legitimate: it 307-redirects to the book's first page.
        if (anchor) broken.push({ at, href, why: 'book-root link cannot carry an anchor reliably' });
        continue;
      }
      if (!pagesByBook.get(book)?.has(page)) { broken.push({ at, href, why: `page "${page}" is not in book-pages.json` }); continue; }
      if (anchor && !anchorsByPage.get(`${book}/${page}`)?.has(anchor)) {
        broken.push({ at, href, why: `anchor "#${anchor}" is not indexed on that page (link would 200 and scroll nowhere)` });
      }
    }
  });
}

console.log(`checked ${checked} literal /read/ link(s) across ${files.length} files`);
if (!broken.length) {
  console.log('  all resolve against book/chapter-index.json + book/book-pages.json');
  process.exit(0);
}
console.error(`  ${broken.length} BROKEN:`);
for (const b of broken) console.error(`   ${b.at}\n     ${b.href}\n     -> ${b.why}`);
process.exit(WARN ? 0 : 1);
