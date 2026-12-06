// Test T-SITE-011a for the link to the PCM demo (R-SITE-011): the setting's reading, and the menu that uses it.
// No framework: it transpiles site-logic/common/pcmDemo.ts and reads Shell.tsx as text. Exit 1 on any failure.
// Run: npm run test:pcm-link
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { req } from './lib/website-modules.mjs'
const ts = req('typescript');

const ROOT = process.cwd();
const OUT = path.join(ROOT, '.tmp', 'test-pcm-link');
fs.mkdirSync(OUT, { recursive: true });
const js = ts.transpileModule(fs.readFileSync(path.join(ROOT, 'site-logic/common/pcmDemo.ts'), 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const file = path.join(OUT, 'pcmDemo.mjs');
fs.writeFileSync(file, js);
let failed = 0;
const check = (name, ok) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) failed++; };

delete process.env.NEXT_PUBLIC_PCM_DEMO_URL;
const empty = await import(pathToFileURL(file).href + '?empty');
check('empty setting: no link', empty.PCM_DEMO_HREF === null);
for (const bad of ['', '  ', 'javascript:alert(1)', 'ftp://demo.example', 'not an address', 'https://user:pw@demo.example']) {
  check(`refused: ${JSON.stringify(bad)}`, empty.pcmDemoHref(bad) === null);
}
check('undefined is no link', empty.pcmDemoHref(undefined) === null);
check('https address is kept', empty.pcmDemoHref(' https://demo.example/ ') === 'https://demo.example/');
process.env.NEXT_PUBLIC_PCM_DEMO_URL = 'https://demo.example';
const set = await import(pathToFileURL(file).href + '?set');
check('set setting: the link', set.PCM_DEMO_HREF === 'https://demo.example/' && set.PCM_DEMO_LABEL === 'Try the PCM demo');

// The menu uses it, in a new tab, and only while the setting is set.
const shell = fs.readFileSync(path.join(ROOT, 'user-interface/frame/Shell.tsx'), 'utf8');
const uses = shell.match(/\{PCM_DEMO_HREF && \(\s*<a href=\{PCM_DEMO_HREF\} target="_blank" rel="noopener"[^>]*data-pcm-demo/g) || [];
check('the menu links with target=_blank, guarded by the setting, and the footer holds no such link', uses.length === 1);
// It embeds nothing: no iframe of the demo anywhere in the app or the interface.
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const embeds = [...walk('app'), ...walk('user-interface')].filter((f) => /\.tsx?$/.test(f) && /PCM_DEMO/.test(fs.readFileSync(f, 'utf8')) && /<iframe/.test(fs.readFileSync(f, 'utf8')));
check('the demo is never embedded', embeds.length === 0);
console.log(failed ? `${failed} FAILED` : 'all passed');
process.exit(failed ? 1 : 0);
