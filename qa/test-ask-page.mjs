// The Ask screen against a built site and the stub Agent E2 (qa/stub-agent-e2.mjs), in Chromium.
//   AGENT_E2_URL=http://127.0.0.1:4599 AGENT_E2_SECRET=stub-secret GUARD_MODEL_BASE_URL=http://127.0.0.1:4599/v1 npx next start -p 3000
//   node ../../qa/stub-agent-e2.mjs 4599 &
//   BASE_URL=http://localhost:3000 STUB_URL=http://127.0.0.1:4599 CHROME_PATH=... node ../../qa/test-ask-page.mjs
// T-ASK-001a, 002a, 002b, 003a, 003b, 003d, 004a, 005a, 007a, 008a, 010a, 011a, 013b, 014a (page parts).
import { req } from './lib/website-modules.mjs'
import { wordingEntry } from './lib/wording.mjs';
const { chromium } = req('playwright-core');

const base = process.env.BASE_URL ?? 'http://localhost:3000';
const stub = process.env.STUB_URL ?? 'http://127.0.0.1:4599';
const failures = [];
const expect = (ok, what) => { console.log(`${ok ? '  ok  ' : '  FAIL'} ${what}`); if (!ok) failures.push(what); };
const calls = async () => (await fetch(`${stub}/__calls`)).json();
const clear = () => fetch(`${stub}/__calls`, { method: 'DELETE' });
const answers = async () => (await calls()).filter((c) => c.path === '/v1/answer');

const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }), args: ['--no-sandbox'] })
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const p = await ctx.newPage();
let reads = 0;
p.on('request', (r) => { if (r.url().endsWith('/api/ask/job')) reads++; });

const fresh = async () => { await p.goto(`${base}/ask`, { waitUntil: 'networkidle' }); await clear(); reads = 0; };
const type = async (text) => { await p.getByLabel('Ask a question').fill(text); await p.getByRole('button', { name: 'Ask', exact: true }).click(); };
const png = (n = 8) => Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10]), Buffer.alloc(n)]);

// T-ASK-010a: a sample answers at once, with no call to Agent E2
await fresh();
const t0 = Date.now();
await p.locator('[data-sample]').first().click();
await p.locator('[data-bot-msg] .sig-md').waitFor({ timeout: 3000 });
expect(Date.now() - t0 < 1500, `010a: the sample answer showed in ${Date.now() - t0} ms`);
expect((await calls()).length === 0, '010a: the stub recorded no call');

// T-ASK-001a, 004a, 007a, 008a: one answer
await fresh();
await type('How do I install and upgrade it?');
await p.locator('[data-source-link]').first().waitFor({ timeout: 40000 });
const links = await p.locator('[data-source-link]').evaluateAll((a) => a.map((x) => x.getAttribute('href')));
expect(links.length === 2 && links.every((h) => h.startsWith('/knowledge/')), `004a: two sources open /knowledge/<id> (${links.join(', ')})`);
const tl = p.locator('[data-bot-msg] a[href*="techdocs.broadcom.com"]');
await tl.first().waitFor({ timeout: 10000 });
expect((await tl.count()) === 1 && (await tl.getAttribute('target')) === '_blank', '008a: the pointer is a working link that opens in a new tab');
const [a1] = await answers();
expect(a1.body.async === true && a1.body.role === 'reader' && !('facts' in a1.body) && !('page' in a1.body), '001a: the stub received async, role reader, no facts and no page');
expect(a1.authorization === 'Bearer stub-secret', '007a: the stub received the Authorization header');
const html = await (await fetch(`${base}/ask`)).text();
expect(!html.includes('stub-secret'), '007a: no page holds the secret');
expect(!(await p.content()).includes('stub-secret'), '007a: the page the visitor holds has no secret');

// T-ASK-003a, 003b
await fresh();
const input = p.locator('[data-file-input]');
await input.setInputFiles(Array.from({ length: 6 }, (_, i) => ({ name: `s${i}.png`, mimeType: 'image/png', buffer: png() })));
const problem = async (text) => p.locator('[data-attach-problem]', { hasText: text }).waitFor({ timeout: 5000 }).then(() => true, () => false);
expect(await problem('sixth image'), '003a: a sixth image is refused with its reason');
await input.setInputFiles({ name: 'huge.png', mimeType: 'image/png', buffer: png(6 * 1024 * 1024) });
expect(await problem('over 5 MB'), '003a: a 6 MB PNG is refused with its reason');
await input.setInputFiles({ name: 'a.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 x') });
expect(await problem('a.pdf'), '003a: a PDF is refused with its reason');
await p.getByLabel('Ask a question').fill('What does this show?');
await input.setInputFiles({ name: 'ok.png', mimeType: 'image/png', buffer: png() });
await p.locator('[data-confirm-files]').waitFor();
expect(await p.getByRole('button', { name: 'Ask', exact: true }).isDisabled(), '003a: Ask is disabled until the box is ticked');
await p.locator('[data-confirm-files]').check();
expect(!(await p.getByRole('button', { name: 'Ask', exact: true }).isDisabled()), '003a: Ask is enabled once the box is ticked');
await input.setInputFiles({ name: 'ips.csv', mimeType: 'text/csv', buffer: Buffer.from('host,ip\nesx1,10.20.1.3\n') });
expect((await p.locator('[data-address-reminder]').innerText()).includes('ips.csv'), '003b: a CSV holding 10.20.1.3 shows the reminder');

// T-ASK-003d: Agent E2 refuses an attachment
await fresh();
await p.getByLabel('Ask a question').fill('What does this export show?');
await p.locator('[data-file-input]').setInputFiles({ name: 'big.csv', mimeType: 'text/csv', buffer: Buffer.from('a,b\n1,2\n') });
await p.locator('[data-confirm-files]').check();
await p.getByRole('button', { name: 'Ask', exact: true }).click();
await p.locator('[data-failed]').waitFor({ timeout: 20000 });
const failed = await p.locator('[data-failed]').innerText();
expect(failed.includes('too large') && failed.includes('big.csv'), '003d: the reason and the file\'s name show');
await p.locator('[data-send-without]').click();
await p.locator('[data-source-link]').first().waitFor({ timeout: 40000 });
const sec = (await answers()).at(-1);
expect(!(sec.body.attachments ?? []).length, '003d: sending again without the file works, and no file goes with it');

// T-ASK-011a: a clarifying round
await fresh();
await type('CLARIFY something is slow');
await p.locator('[data-clarify]').waitFor({ timeout: 40000 });
expect((await p.locator('[data-clarify] li').count()) === 2, '011a: the thread shows the two clarifying questions');
await p.locator('[data-file-input]').setInputFiles({ name: 'shot.png', mimeType: 'image/png', buffer: png() });
await p.locator('[data-confirm-files]').check();
await p.getByLabel('Ask a question').fill('It is the production cluster');
await p.getByRole('button', { name: 'Ask', exact: true }).click();
await p.locator('[data-source-link]').first().waitFor({ timeout: 40000 });
const second = (await answers()).at(-1);
expect(second.body.turns?.length === 3 && second.body.turns[1].includes('Which cluster is it?') && second.body.turns[2] === 'It is the production cluster' && second.body.attachments?.[0]?.name === 'shot.png', '011a: the second call holds the question, the two questions and the reply, and the image');

// T-ASK-013b: an answer that repeats itself
await fresh();
await type('LOOP please');
await p.locator('[data-bot-msg] .sig-md').waitFor({ timeout: 40000 });
expect((await p.locator('[data-bot-msg]').innerText()).includes('please ask again'), '013b: the page shows the notice');

// T-ASK-005a: asking from a page of the Book
await fresh();
await p.goto(`${base}/read/part-3/cpu/architecture`, { waitUntil: 'networkidle' });
await clear();
const sentence = await p.evaluate(() => {
  const el = [...document.querySelectorAll('.prose p')].find((x) => x.textContent.trim().length > 60);
  const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  return el.textContent.replace(/\s+/g, ' ').trim().slice(0, 40);
});
await p.getByLabel(wordingEntry('read-page', 'ask-button-label')).click({ timeout: 5000 });
await p.getByRole('button', { name: 'Ask', exact: true }).click();
await p.locator('[data-source-link]').first().waitFor({ timeout: 40000 });
const [fromBook] = await answers();
expect(fromBook.body.question.includes(sentence.slice(0, 30)) && /Part 3|CPU/i.test(fromBook.body.question) && !('page' in fromBook.body), `005a: the question carries the chapter and the selected sentence, and no page`);

// T-ASK-002a: a job that runs 60 seconds is read at most 7 times, and the screen counts the time
await fresh();
await type('SLOW question about CPU ready');
await p.locator('[data-stage]').waitFor({ timeout: 10000 });
const e1 = await p.locator('[data-elapsed]').innerText();
await p.waitForTimeout(2200);
const e2 = await p.locator('[data-elapsed]').innerText();
expect(parseInt(e2) > parseInt(e1), `002a: the time counts up in the browser (${e1} then ${e2})`);
const seen = new Set();
const until = Date.now() + 80000;
while (Date.now() < until && !(await p.locator('[data-source-link]').count())) {
  seen.add(await p.locator('[data-stage]').innerText().catch(() => ''));
  await p.waitForTimeout(1000);
}
expect(await p.locator('[data-source-link]').count() === 2, '002a: the answer shows at the end');
expect(reads <= 7 && reads >= 5, `002a: the job was read ${reads} times in about a minute`);
const stages = [...seen].map((s) => s.split(' · ')[0]);
expect(stages.length >= 2 && stages.every((s) => /\s/.test(s) && !/^(topic|shape|understand|plan|compute|write|check|rewrite)$/.test(s)), `002a: the stage shows in words (${stages.join(' / ')})`);

// T-ASK-014a: the phase at work in words, a skipped phase, and a stage the page does not know. Each case has its own page, side by side.
// They ask from a second address, because one address may ask 10 questions an hour (R-PROTECT-003) and the tests above use most of them.
await clear();
const visitor = await browser.newContext({ viewport: { width: 1280, height: 900 }, extraHTTPHeaders: { 'x-forwarded-for': '192.0.2.14' } });
const linesUntilAnswer = async (question) => {
  const page = await visitor.newPage();
  await page.goto(`${base}/ask`, { waitUntil: 'networkidle' });
  await page.getByLabel('Ask a question').fill(question);
  await page.getByRole('button', { name: 'Ask', exact: true }).click();
  await page.locator('[data-stage]').waitFor({ timeout: 10000 });
  const lines = [];
  const end = Date.now() + 90000;
  while (Date.now() < end && !(await page.locator('[data-source-link]').count())) {
    const line = await page.evaluate(() => document.querySelector('[data-stage]')?.textContent ?? '');
    const words = line.split(' · ')[0].trim();
    if (words && words !== lines.at(-1)) lines.push(words);
    await page.waitForTimeout(250);
  }
  expect(await page.locator('[data-source-link]').count() === 2, `014a: the answer shows at the end (${question})`);
  await page.close();
  return lines.filter((l) => l !== 'Sending your question' && l !== 'Waiting for Agent E2 to start');
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const [three, skip, later] = await Promise.all(['PHASES my VM is slow', 'SKIPPED my VM is slow', 'NEWSTAGE my VM is slow'].map(linesUntilAnswer));
expect(same(three, ['Checking "Symptom", part 1 of 3', 'Checking "Cause", part 2 of 3', 'Checking "Action", part 3 of 3', 'Writing the answer']), `014a: each phase shows in words, and "Writing the answer" only at the stage write (${three.join(' / ')})`);
expect(same(skip, ['Checking "Symptom", part 1 of 3', 'Checking "Action", part 3 of 3', 'Writing the answer']), `014a: with phase 2 skipped, part 3 of 3 follows part 1 of 3 (${skip.join(' / ')})`);
expect(same(later, ['Agent E2 is working']), `014a: a stage the page does not know shows as working (${later.join(' / ')})`);
const asked = await answers();
expect(asked.length === 3 && asked.every((c) => c.body.flow_executor === true), '014b: the stub received flow_executor: true from the Ask screen, on each question');
await visitor.close();

// T-ASK-002b: a job that stops changing
await fresh();
await type('STALE question about CPU ready');
const sent = Date.now();
await p.locator('[data-stale]').waitFor({ timeout: 75000 });
expect(Date.now() - sent < 72000 && (await p.locator('[data-stale]').innerText()).includes('not responding'), `002b: "not responding" showed after ${Math.round((Date.now() - sent) / 1000)} seconds`);

await browser.close();
if (failures.length) { console.error(`\n${failures.length} failed`); process.exit(1); }
console.log('\ntest-ask-page: the Ask screen works against a stub Agent E2');
