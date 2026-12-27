// Tests T-CONTENT-022a: the check of the site's copy of the tutorial against its pin, with planted breaks, and the
// rule for the links of a chapter. No framework. Exit 1 on any failure. Run: npm run test:tutorial
import { readFileSync, readdirSync } from 'node:fs';
import { neighboursOf, placeOf, readingOrder, stepsOf } from '../build/website/site-logic/tutorial/method.mjs';
import { checkPin, checkTutorial, resolveHref, resolveImage, chapterSlug, orderChapters } from '../build/website/site-logic/tutorial/tutorial.mjs';

let failed = 0;
const check = (name, ok) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) failed++; };

// A fixture of 3 chapters against a site of 2.
const pin3 = { 'tutorial/01-a.md': 'a', 'tutorial/02-b.md': 'b', 'tutorial/03-c.md': 'c' };
const site2 = { 'tutorial/01-a.md': 'a', 'tutorial/02-b.md': 'b' };
const lacking = checkTutorial({ pin: pin3, site: site2 });
check('3 pinned chapters, 2 on the site: fails and names the missing one', lacking.length === 1 && lacking[0].includes('tutorial/03-c.md'));
const extra = checkTutorial({ pin: site2, site: pin3 });
check('a chapter on the site that the pin lacks: fails and names it', extra.length === 1 && extra[0].includes('tutorial/03-c.md'));
check('the same chapters: passes', checkTutorial({ pin: pin3, site: { ...pin3 } }).length === 0);
const edited = checkTutorial({ pin: pin3, site: { ...pin3, 'tutorial/02-b.md': 'b edited by hand' } });
check('a copy whose text differs: fails and names it', edited.length === 1 && edited[0].includes('tutorial/02-b.md'));
const page = checkTutorial({ pin: pin3, site: { ...pin3 }, pages: { 'tutorial/01-a.md': 'a', 'tutorial/02-b.md': 'rewritten', 'tutorial/03-c.md': 'c' } });
check('a built page whose text differs from its chapter: fails and names it', page.length === 1 && page[0].includes('tutorial/02-b.md'));
const nopage = checkTutorial({ pin: pin3, site: { ...pin3 }, pages: { 'tutorial/01-a.md': 'a', 'tutorial/02-b.md': 'b' } });
check('a chapter with no built page: fails and names it', nopage.length === 1 && nopage[0].includes('tutorial/03-c.md'));

// T-WS-034d: the pin against the workspace.
const hashes = { 'tutorial/01-a.md': 'a', 'images/x.svg': 'x' };
const pinned = 'c'.repeat(40);
const newer = 'd'.repeat(40);
check('a pin on the newest change with right hashes: passes', checkPin({ pin: hashes, actual: { ...hashes }, commit: pinned, newest: pinned }).length === 0);
const behind = checkPin({ pin: hashes, actual: { ...hashes }, commit: pinned, newest: newer });
check('a pin behind the newest tutorial change: fails and names both commits', behind.length === 1 && behind[0].includes('ccccccc') && behind[0].includes('ddddddd'));
const wrong = checkPin({ pin: hashes, actual: { ...hashes, 'tutorial/01-a.md': 'edited' }, commit: pinned, newest: pinned });
check('a hash that differs from the file at the pinned commit: fails and names it', wrong.length === 1 && wrong[0].includes('tutorial/01-a.md'));
const gone = checkPin({ pin: hashes, actual: { ...hashes, 'images/x.svg': null }, commit: pinned, newest: pinned });
check('a file the pinned commit lacks: fails and names it', gone.length === 1 && gone[0].includes('images/x.svg'));
check('no tutorial change in the workspace: fails', checkPin({ pin: hashes, actual: { ...hashes }, commit: pinned, newest: '' }).length === 1);

// Names and order.
check('README is the page start-here', chapterSlug('tutorial/README.md') === 'start-here');
check('a chapter keeps its file name', chapterSlug('tutorial/working-with-the-agent.md') === 'working-with-the-agent');

// T-CONTENT-035c: the order comes from the step file, and every file has a place in it.
const plan = { before: ['why'], steps: [{ page: 'one', chapters: ['x', 'y'] }, { page: 'two', chapters: ['z'] }], more: ['README'] };
const files = ['README', 'one', 'two', 'why', 'x', 'y', 'z'].map((n) => `tutorial/${n}.md`);
const thrown = (f) => { try { f(); return ''; } catch (e) { return e.message; } };
check('the order of the pages is the order of the step file', orderChapters(files, plan).join() === ['why', 'one', 'x', 'y', 'two', 'z', 'README'].map((n) => `tutorial/${n}.md`).join());
check('a file that the step file does not place: fails and names it', thrown(() => orderChapters([...files, 'tutorial/lost.md'], plan)).includes('tutorial/lost.md'));
check('a place with no file: fails and names it', thrown(() => orderChapters(files.filter((f) => f !== 'tutorial/z.md'), plan)).includes('tutorial/z.md'));
{
  const steps = stepsOf(plan);
  check('the reading order holds the chapters and no step page', readingOrder(steps).join() === 'why,x,y,z,start-here');
  check('a step leads to the next step', JSON.stringify(neighboursOf('one', steps)) === '{"prev":null,"next":"two"}');
  check('a chapter leads to the next chapter, also into the next step', JSON.stringify(neighboursOf('y', steps)) === '{"prev":"x","next":"z"}');
  check('a chapter knows its step, and a page outside the steps has none', placeOf('z', steps).step === 1 && !placeOf('z', steps).isStep && placeOf('why', steps).step === -1);
  const folder = new URL('../build/website/book/tutorial/', import.meta.url);
  const real = JSON.parse(readFileSync(new URL('steps.json', folder), 'utf8'));
  const own = readdirSync(folder).filter((f) => f.endsWith('.md')).map((f) => `tutorial/${f}`);
  check('the pinned step file places every pinned chapter', thrown(() => orderChapters(own, real)) === '');
  check('the pinned tutorial has six steps', real.steps.length === 6);
  check('no page name holds a chapter number', own.every((f) => !/\/\d/.test(f)));
}

// Links.
const ctx = { chapters: ['tutorial/README.md', 'tutorial/the-interview.md'], templates: ['tutorial/templates/README.md', 'tutorial/templates/BRIEF.md'], commit: 'abc123' };
const from = 'tutorial/working-with-the-agent.md';
check('a link to another chapter stays on the site', resolveHref('the-interview.md#questions', from, ctx) === '/how-its-built/the-interview#questions');
check('a link to the README stays on the site', resolveHref('README.md', from, ctx) === '/how-its-built/start-here');
check('a link to a template stays on the site', resolveHref('templates/BRIEF.md', from, ctx) === '/how-its-built/templates/BRIEF');
check('a link to the templates folder stays on the site', resolveHref('templates', from, ctx) === '/how-its-built/templates');
check('a link from a template to a chapter stays on the site', resolveHref('../the-interview.md', 'tutorial/templates/BRIEF.md', ctx) === '/how-its-built/the-interview');
check('a file the site lacks leads to the workspace at the pinned commit', resolveHref('../CLAUDE.md', from, ctx) === 'https://github.com/e1-rahabok/private-cloud-workspace/blob/abc123/CLAUDE.md');
check('a folder the site lacks leads to the workspace tree', resolveHref('../tools', from, ctx) === 'https://github.com/e1-rahabok/private-cloud-workspace/tree/abc123/tools');
check('an outside link is kept', resolveHref('https://example.org/x', from, ctx) === 'https://example.org/x');
check('an anchor is kept', resolveHref('#top', from, ctx) === '#top');
check('an image is served by the site', resolveImage('../images/tutorial-six-steps.svg', from) === '/tutorial/images/tutorial-six-steps.svg');

process.exit(failed ? 1 : 0);
