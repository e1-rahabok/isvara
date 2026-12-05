// Tests T-CONTENT-022a: the check of the site's copy of the tutorial against its pin, with planted breaks, and the
// rule for the links of a chapter. No framework. Exit 1 on any failure. Run: npm run test:tutorial
import { missingChapters, SPECIFY, LOOP } from '../build/website/site-logic/tutorial/method.mjs';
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
check('a chapter keeps its file name', chapterSlug('tutorial/13-working-with-the-agent.md') === '13-working-with-the-agent');
const order = orderChapters(['tutorial/teaching-guide.md', 'tutorial/10-x.md', 'tutorial/README.md', 'tutorial/02-y.md']);
check('order: README, the numbered chapters, then the rest', order.join() === 'tutorial/README.md,tutorial/02-y.md,tutorial/10-x.md,tutorial/teaching-guide.md');

// Links.
const ctx = { chapters: ['tutorial/README.md', 'tutorial/05-the-interview.md'], templates: ['tutorial/templates/README.md', 'tutorial/templates/BRIEF.md'], commit: 'abc123' };
const from = 'tutorial/13-working-with-the-agent.md';
check('a link to another chapter stays on the site', resolveHref('05-the-interview.md#questions', from, ctx) === '/how-its-built/05-the-interview#questions');
check('a link to the README stays on the site', resolveHref('README.md', from, ctx) === '/how-its-built/start-here');
check('a link to a template stays on the site', resolveHref('templates/BRIEF.md', from, ctx) === '/how-its-built/templates/BRIEF');
check('a link to the templates folder stays on the site', resolveHref('templates', from, ctx) === '/how-its-built/templates');
check('a link from a template to a chapter stays on the site', resolveHref('../05-the-interview.md', 'tutorial/templates/BRIEF.md', ctx) === '/how-its-built/05-the-interview');
check('a file the site lacks leads to the workspace at the pinned commit', resolveHref('../CLAUDE.md', from, ctx) === 'https://github.com/e1-rahabok/private-cloud-workspace/blob/abc123/CLAUDE.md');
check('a folder the site lacks leads to the workspace tree', resolveHref('../tools', from, ctx) === 'https://github.com/e1-rahabok/private-cloud-workspace/tree/abc123/tools');
check('an outside link is kept', resolveHref('https://example.org/x', from, ctx) === 'https://example.org/x');
check('an anchor is kept', resolveHref('#top', from, ctx) === '#top');
check('an image is served by the site', resolveImage('../images/tutorial-steps.svg', from) === '/tutorial/images/tutorial-steps.svg');


// T-CONTENT-022e: every step of the contents page's drawing opens a chapter that exists.
{
  const slugs = ['start-here', '01-why-small-chats-fail', '02-the-method', '03-map', '04-goals-and-scope', '05-the-interview', '06-constraints-assumptions-risks-dependencies', '07-requirements-and-acceptance', '08-design', '10-test-plan-and-traceability', '11-checks', '12-slices-and-sessions', '13-working-with-the-agent', '17-your-first-project', '18-signs-of-failure'];
  check('the steps of the contents page all open a chapter: passes', missingChapters(slugs).length === 0);
  const lacking = missingChapters(slugs.filter((s) => s !== '08-design'));
  check('a step whose chapter is missing: fails and names it', lacking.length === 1 && lacking[0] === '08-design');
  check('the drawing has seven steps to write the specification and seven for each piece of work', SPECIFY.length === 7 && LOOP.length === 7);
}

process.exit(failed ? 1 : 0);
