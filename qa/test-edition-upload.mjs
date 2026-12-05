// T-DEPLOY-005g, T-DEPLOY-007f (R-DEPLOY-005): the upload script's rule, run on a fake store. A figure key
// under next/book-media/ that exists makes the script fail without writing; a key that is neither a
// figure nor one of the named files under downloads/ makes it fail without writing; a named file that
// exists is replaced only with --yes and --replace; the dry run writes nothing and lists every key
// with its size, the Office zip among the named files; a new key is written. The script itself is not
// run and no store is reached.
// T-DEPLOY-005j adds the older-file guard: a Word file saved before the store's file of the same name
// stops the run with both dates named and writes nothing; with --allow-older it is written; a file saved
// after the store's, or equal, is written with --replace. The dates are read from real zip bytes.
// Run: node ../../qa/test-edition-upload.mjs
import assert from 'node:assert/strict';
import { uploadEdition, kindOf } from '../build/website/scripts/lib/edition-upload.mjs';
import { namedKeys, officeKey } from '../build/website/scripts/lib/edition-files.mjs';
import { docxSaved } from '../build/website/scripts/lib/docx-saved.mjs';
import { storedZip } from '../build/website/scripts/zip.mjs';
import { deflateRawSync } from 'node:zlib';

function fakeStore(existing = []) {
  const keys = new Set(existing);
  const written = [];
  return {
    written,
    async exists(k) { return keys.has(k); },
    async put(k, body, type, opts) { written.push([k, body, opts.overwrite]); keys.add(k); },
  };
}
const file = (key, size = 10) => ({ key, contentType: 'text/plain', size, read: async () => key });
const FIG = 'next/book-media/part-1/image1.png';
const DOCX = 'downloads/PART 1 - Concepts.docx';

let n = 0;
const test = async (name, fn) => { await fn(); n++; console.log(`ok ${name}`); };

await test('a new figure key and a new named file are written, the named one without overwrite', async () => {
  const s = fakeStore();
  const plan = await uploadEdition(s, [file(FIG), file(DOCX)], { yes: true });
  assert.deepEqual(s.written.map((w) => [w[0], w[2]]), [[FIG, false], [DOCX, false]]);
  assert.deepEqual(plan.map((p) => p.action), ['write', 'write']);
});

await test('a figure key that exists makes it fail, and nothing is written', async () => {
  const s = fakeStore([FIG]);
  await assert.rejects(uploadEdition(s, [file(DOCX), file(FIG)], { yes: true, replace: true }), /figure key\(s\) already exist/);
  assert.equal(s.written.length, 0);
});

await test('a key that is neither a figure nor a named file makes it fail, and nothing is written', async () => {
  const bad = ['downloads/Capacity Planning worksheet.xlsx', 'downloads/Diagrams/The 2 Realms.drawio', 'downloads/Reports/Capacity.pdf', 'book-media/part-1/image1.png',
    'next/downloads/PART 1 - Concepts.docx', 'next/', 'next', 'next/book-media/', 'next/book-media/../../downloads/x', 'downloads/../x', 'analytics/questions/a.json', ''];
  for (const key of bad) {
    const s = fakeStore();
    await assert.rejects(uploadEdition(s, [file(FIG), file(key)], { yes: true, replace: true }), /refused/, key);
    assert.equal(s.written.length, 0, key);
  }
});

await test('a named file that exists is replaced only with --yes and --replace', async () => {
  let s = fakeStore([DOCX]);
  await assert.rejects(uploadEdition(s, [file(DOCX)], { yes: true }), /add --replace/);
  assert.equal(s.written.length, 0);
  s = fakeStore([DOCX]);
  await uploadEdition(s, [file(DOCX)], { yes: true, replace: true });
  assert.deepEqual(s.written.map((w) => [w[0], w[2]]), [[DOCX, true]]);
});

await test('the dry run writes nothing and lists every key with its size, replace or write', async () => {
  const s = fakeStore([DOCX]);
  const keys = [FIG, DOCX, officeKey()];
  const plan = await uploadEdition(s, keys.map((k, i) => file(k, 100 + i)));
  assert.equal(s.written.length, 0);
  assert.deepEqual(plan.map((p) => [p.key, p.size, p.action]), [[FIG, 100, 'write'], [DOCX, 101, 'replace'], [officeKey(), 102, 'write']]);
});

await test('the Office zip is a named file, and so are the Word, PDF and archive files', () => {
  assert.equal(officeKey(), 'downloads/Isvara Office Files.zip');
  assert.equal(namedKeys().length, 5 + 5 + 2 + 1);
  for (const k of namedKeys()) assert.equal(kindOf(k), 'named');
});

// --- T-DEPLOY-005j: the older-file guard ---
const core = (modified, revision) => `<?xml version="1.0"?><cp:coreProperties xmlns:cp="a" xmlns:dcterms="b"><cp:revision>${revision}</cp:revision><dcterms:modified xsi:type="dcterms:W3CDTF">${modified}</dcterms:modified></cp:coreProperties>`;
const docx = (modified, revision) => storedZip([{ name: 'word/document.xml', data: Buffer.from('<x/>') }, { name: 'docProps/core.xml', data: Buffer.from(core(modified, revision)) }]);
const saved = (modified, revision) => async () => docxSaved(async (a, b) => docx(modified, revision).subarray(a, b), docx(modified, revision).length);
const datedFile = (key, modified, revision) => ({ ...file(key), saved: saved(modified, revision) });
const datedStore = (existing, modified, revision) => ({ ...fakeStore(existing), saved: async () => ({ modified: new Date(modified), revision }) });
const R33 = '2026-11-29T09:00:00Z';
const R35 = '2026-11-30T11:13:00Z';

// One entry zipped with the deflate method, as Word does, by hand.
function deflatedZip(name, data) {
  const nm = Buffer.from(name), c = deflateRawSync(data);
  const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(8, 8); local.writeUInt32LE(c.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(nm.length, 26);
  const cen = Buffer.alloc(46); cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(8, 10); cen.writeUInt32LE(c.length, 20); cen.writeUInt32LE(data.length, 24); cen.writeUInt16LE(nm.length, 28); cen.writeUInt32LE(0, 42);
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(1, 8); end.writeUInt16LE(1, 10);
  const offset = 30 + nm.length + c.length; end.writeUInt32LE(46 + nm.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([local, nm, c, cen, nm, end]);
}

await test('the reader takes the saved date and revision from the zip, deflated or stored, and null when the file records none', async () => {
  assert.deepEqual(await saved(R35, 35)(), { modified: new Date(R35), revision: 35 });
  const z = deflatedZip('docProps/core.xml', Buffer.from(core(R33, 33)));
  assert.deepEqual(await docxSaved(async (a, b) => z.subarray(a, b), z.length), { modified: new Date(R33), revision: 33 });
  const none = storedZip([{ name: 'a', data: Buffer.from('x') }]);
  assert.equal(await docxSaved(async (a, b) => none.subarray(a, b), none.length), null);
});

await test('a Word file saved before the store\'s stops the run, names both dates, and writes nothing', async () => {
  const s = datedStore([DOCX], R35, 35);
  await assert.rejects(uploadEdition(s, [file(FIG), datedFile(DOCX, R33, 33)], { yes: true, replace: true }),
    (e) => /saved before/.test(e.message) && e.message.includes(R33) && e.message.includes(R35) && /revision 33/.test(e.message) && /revision 35/.test(e.message) && /--allow-older/.test(e.message));
  assert.equal(s.written.length, 0);
});

await test('the dry run stops on an older file too, and writes nothing', async () => {
  const s = datedStore([DOCX], R35, 35);
  await assert.rejects(uploadEdition(s, [datedFile(DOCX, R33, 33)]), /saved before/);
  assert.equal(s.written.length, 0);
});

await test('the same file with --allow-older is written', async () => {
  const s = datedStore([DOCX], R35, 35);
  await uploadEdition(s, [datedFile(DOCX, R33, 33)], { yes: true, replace: true, allowOlder: true });
  assert.deepEqual(s.written.map((w) => [w[0], w[2]]), [[DOCX, true]]);
});

await test('a file saved after the store\'s, or equal, is written with --replace', async () => {
  for (const [mine, theirs] of [[R35, R33], [R35, R35]]) {
    const s = datedStore([DOCX], theirs, 33);
    await uploadEdition(s, [datedFile(DOCX, mine, 35)], { yes: true, replace: true });
    assert.deepEqual(s.written.map((w) => w[0]), [DOCX]);
  }
});

await test('a Word file that cannot be dated locally counts as older, a new key is not compared', async () => {
  let s = datedStore([DOCX], R35, 35);
  await assert.rejects(uploadEdition(s, [{ ...file(DOCX), saved: async () => null }], { yes: true, replace: true }), /saved before/);
  s = datedStore([], R35, 35);
  await uploadEdition(s, [datedFile(DOCX, R33, 33)], { yes: true });
  assert.equal(s.written.length, 1);
});

// The bug of the first live run: the SDK's BlobNotFoundError has name "Error", so a name test treated every missing key as a failure.
import { isNotFound } from '../build/website/scripts/lib/edition-upload.mjs';
import { req } from './lib/website-modules.mjs'
const { BlobNotFoundError, BlobStoreNotFoundError } = req('@vercel/blob');

await test('a missing blob is told by the SDK class, whatever its name, and any other error is not', () => {
  const e = new BlobNotFoundError();
  assert.notEqual(e.name, 'BlobNotFoundError', 'the SDK leaves the name as Error; a name test would miss it');
  assert.equal(isNotFound(e, BlobNotFoundError), true);
  assert.equal(isNotFound(new BlobStoreNotFoundError(), BlobNotFoundError), false);
  assert.equal(isNotFound(new Error('HTTP 500'), BlobNotFoundError), false);
  assert.equal(isNotFound(null, BlobNotFoundError), false);
});

await test('--figures-only writes figures alone and refuses a named file, without writing', async () => {
  const s = fakeStore();
  await uploadEdition(s, [file(FIG)], { yes: true, figuresOnly: true });
  assert.deepEqual(s.written.map((w) => [w[0], w[2]]), [[FIG, false]]);
  const t = fakeStore();
  await assert.rejects(uploadEdition(t, [file(FIG), file(DOCX)], { yes: true, figuresOnly: true }), /figures under .* alone/);
  await assert.rejects(uploadEdition(t, [file(FIG), file(officeKey())], { yes: true, figuresOnly: true, replace: true }), /figures under .* alone/);
  assert.equal(t.written.length, 0);
});

await test('--figures-only fails on a figure key that exists, and writes nothing; no write ever allows overwrite', async () => {
  const s = fakeStore([FIG]);
  await assert.rejects(uploadEdition(s, [file('next/book-media/part-1/new.png'), file(FIG)], { yes: true, figuresOnly: true }), /already exist/);
  assert.equal(s.written.length, 0);
});

await test('--figures-only --skip-existing leaves an existing figure as it is and writes the new ones, never over a key', async () => {
  const s = fakeStore([FIG]);
  const NEW = 'next/book-media/part-1/new.png';
  const plan = await uploadEdition(s, [file(FIG), file(NEW)], { yes: true, figuresOnly: true, skipExisting: true });
  assert.deepEqual(s.written.map((w) => [w[0], w[2]]), [[NEW, false]]);
  assert.deepEqual(plan.map((p) => p.action), ['skip', 'write']);
  await assert.rejects(uploadEdition(fakeStore(), [file(FIG)], { yes: true, skipExisting: true }), /goes with --figures-only/);
});

await test('--figures-only: the dry run writes nothing', async () => {
  const s = fakeStore();
  await uploadEdition(s, [file(FIG)], { figuresOnly: true });
  assert.equal(s.written.length, 0);
});

console.log(`${n} tests passed`);
