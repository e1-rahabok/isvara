// T-CONTENT-015a and T-CONTENT-015c (R-CONTENT-015), as page tests on the redirect rules of
// next.config.mjs and on the page index:
//  - /read/part-3/cpu/architecture opens: the page and the section are in the index.
//  - the old Part 1 Cost & Price Management page answers 308 to Value Management; the old Part 4 Automation page
//    answers 308 to Part 4's opening page.
//  - /guide, /guide/<book> and /map answer 308 to /learn once /learn exists; before that, nothing
//    redirects to a page that is not there. (Not run for /learn: it is built in a later step of M4.)
// With BASE_URL, the same answers are read from a running server, status and Location.
//   node ../../qa/test-address-redirects.mjs     BASE_URL=http://localhost:3000 node ../../qa/test-address-redirects.mjs
import { readFileSync, existsSync } from 'node:fs';
import { bookMoveRedirects, guideRedirects } from '../build/website/site-logic/book-reading/oldAddresses.mjs';

const R = '/read/'; // the addresses below are old ones, so the link check must not read them as links
const problems = [];
const expect = (ok, what) => { if (!ok) problems.push(what); };
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const pages = read('book/book-pages.json');
const index = read('book/chapter-index.json');
const hasPage = (a) => { const [b, p] = a.split('/'); return (pages[b] ?? []).some((x) => x.slug === p); };

// 015a, first half: a page and a section of today's address open.
expect(hasPage('part-3/cpu'), '/read/part-3/cpu is not in the page index');
expect(index.some((e) => e.book === 'part-3' && e.page === 'cpu/architecture' && e.href === '/read/part-3/cpu/architecture'), '/read/part-3/cpu/architecture is not a page of the Book (R-CONTENT-031)');
// An old link to the heading Architecture on the CPU chapter page finds its section page through the anchor map (the chapter page's script, R-CONTENT-031).
expect(index.some((e) => e.book === 'part-3' && e.page.startsWith('cpu/') && e.anchor === 'architecture'), '#architecture is held by no section page under /read/part-3/cpu');

const { default: config } = await import('../build/website/next.config.mjs');
const rules = await config.redirects();
const rule = (source) => rules.find((r) => r.source === source);

// 015c
expect(rule(R + 'part-1/cost--price-management')?.destination === R + 'part-1/value-management/cost-versus-price' && rule(R + 'part-1/cost--price-management')?.permanent === true, 'cost--price-management does not 308 to value-management/cost-versus-price');
expect(rule(R + 'part-4/automation')?.destination === R + 'part-4/part-4' && rule(R + 'part-4/automation')?.permanent === true, 'part-4/automation does not 308 to Part 4\'s opening page');
expect(pages['part-4'][0].slug === 'part-4', "Part 4's opening page is not part-4/part-4");

// Every redirect of the moves lands on a page that opens, and none leaves a page that opens.
const moves = bookMoveRedirects(read('book/book-moves.json'));
for (const r of moves) {
  expect(hasPage(r.destination.replace('/read/', '')), `${r.source} leads to ${r.destination}, which is not a page`);
  expect(!hasPage(r.source.replace('/read/', '')), `${r.source} is a page of the index and also a redirect`);
}

// 015a, second half, by the rule: /learn built gives the three 308s; not built gives none.
const built = guideRedirects({ learnBuilt: true });
for (const s of ['/guide', '/guide/:book', '/map']) expect(built.find((r) => r.source === s)?.destination === '/learn' && built.find((r) => r.source === s).permanent, `${s} does not 308 to /learn when /learn is built`);
expect(!guideRedirects({ learnBuilt: false }).some((r) => r.destination === '/learn'), 'a redirect to /learn exists while /learn is not built');
const learnOnDisk = ['app/learn', ...['reading', 'asking', 'practice', 'tools', 'about'].map((g) => `app/(${g})/learn`)].some((d) => existsSync(`${d}/page.tsx`));
expect(rules.some((r) => r.destination === '/learn') === learnOnDisk, 'next.config.mjs redirects to /learn out of step with the page on disk');

// A move leads to the page that holds the text, not only to a page: each moved address has a phrase of its
// old section (book/book-moves-evidence.json), and the target page must contain it. A dropped chapter
// leads to its Part's opening page. A wrong target fails and names the address.
const evidence = read('book/book-moves-evidence.json');
const moveMap = read('book/book-moves.json');
const pageText = (address) => {
  const at = address.indexOf('/'), b = address.slice(0, at), p = address.slice(at + 1); // a page is a chapter, or a chapter and a section (R-CONTENT-031)
  const page = pages[b].find((x) => x.slug === p);
  const file = read('book/books.json').find((x) => x.id === b).file;
  return readFileSync(file, 'utf8').split('\n').slice(page.startLine, page.endLine + 1).join(' ').split(/\s+/).join(' ');
};
export function holdsProblems(moveMap, evidence, textOf) {
  const out = [];
  for (const [from, to] of Object.entries(moveMap)) {
    if (evidence.dropped.includes(from)) { if (to !== `${to.split('/')[0]}/${pages[to.split('/')[0]][0].slug}`) out.push(`${from} is dropped, so it must lead to its Part's opening page, not ${to}`); continue; }
    const phrase = evidence.phrases[from];
    if (!phrase) out.push(`${from} has no phrase of its old section in book-moves-evidence.json`);
    else if (!textOf(to).includes(phrase)) out.push(`${from} leads to ${to}, which does not hold "${phrase}"`);
  }
  for (const k of [...evidence.dropped, ...Object.keys(evidence.phrases)]) if (!(k in moveMap)) out.push(`evidence for ${k}, which is not a move`);
  return out;
}
for (const p of holdsProblems(moveMap, evidence, pageText)) problems.push(p);
// The check can fail: send the VM page to a chapter that does not hold its text.
const wrong = holdsProblems({ ...moveMap, 'part-3/vm': 'part-3/consumer-objects' }, evidence, pageText);
expect(wrong.length === 1 && wrong[0].startsWith('part-3/vm leads to part-3/consumer-objects'), 'a wrong target for part-3/vm is not caught and named');

const base = process.env.BASE_URL;
if (base) {
  const answer = async (p) => { const r = await fetch(base + p, { redirect: 'manual' }); return [r.status, r.headers.get('location')]; };
  for (const [from, to] of [[R + 'part-1/cost--price-management', R + 'part-1/value-management/cost-versus-price'], [R + 'part-4/automation', R + 'part-4/part-4']]) {
    const [status, loc] = await answer(from);
    expect(status === 308 && loc && new URL(loc, base).pathname === to, `${from} answered ${status} ${loc}, wanted 308 ${to}`);
  }
  const [status] = await answer(R + 'part-3/cpu');
  expect(status === 200, `/read/part-3/cpu answered ${status}, wanted 200`);
  if (learnOnDisk) for (const p of ['/guide', '/guide/part-1', '/map']) { const [s, l] = await answer(p); expect(s === 308 && l && new URL(l, base).pathname === '/learn', `${p} answered ${s} ${l}, wanted 308 /learn`); }
  else console.log('not run: /guide, /guide/<book> and /map to /learn (T-CONTENT-015a second half), /learn is not built');
}

if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1); }
console.log('ok   old addresses: ' + moves.length + ' moves, each leaves no page and lands on one' + (base ? ', and the running server agrees' : ''));
