// Fails when the site's fonts are not its own (R-PERF-003; T-PERF-003e, T-PERF-003f, T-PERF-003g).
//
//   npm run check:fonts             the three checks on the files git tracks
//   npm run check:fonts -- --selftest   the same checks on planted files: each plant must make its check fail
//
// e: no file under build/website/app, build/website/user-interface, build/website/site-logic, build/website/public or build/your-own-vcenter/
//    imports next/font/google or names fonts.googleapis.com or fonts.gstatic.com.
// f: every folder of committed font files holds a licence file with the text "SIL OPEN FONT LICENSE".
// g: the page layout (build/website/app/layout.tsx) declares at most 4 font files.
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SCANNED = ['build/website/app/', 'build/website/user-interface/', 'build/website/site-logic/', 'build/website/public/', 'build/your-own-vcenter/'];
const FORBIDDEN = /next\/font\/google|fonts\.googleapis\.com|fonts\.gstatic\.com/;
const FONT_FILE = /\.(woff2?|ttf|otf)$/i;
const LICENCE_TEXT = 'SIL OPEN FONT LICENSE';
const LAYOUT = 'build/website/app/layout.tsx';
const MAX_LAYOUT_FONTS = 4;

// `files` is a Map of tracked path -> text ('' for a font file, which is never read as text).
export function check(files) {
  const problems = [];
  for (const [path, text] of files) {
    if (SCANNED.some((d) => path.startsWith(d)) && FORBIDDEN.test(text)) problems.push(`${path} names a font host or next/font/google (T-PERF-003e)`);
  }
  const folders = new Set([...files.keys()].filter((p) => FONT_FILE.test(p)).map((p) => dirname(p)));
  for (const d of folders) {
    const licence = [...files].find(([p, t]) => dirname(p) === d && !FONT_FILE.test(p) && t.includes(LICENCE_TEXT));
    if (!licence) problems.push(`${d}/ holds font files and no licence file with the text "${LICENCE_TEXT}" (T-PERF-003f)`);
  }
  const layout = files.get(LAYOUT) ?? '';
  const declared = (layout.match(/path:\s*['"][^'"]+\.(woff2?|ttf|otf)['"]/gi) ?? []).length;
  if (declared > MAX_LAYOUT_FONTS) problems.push(`${LAYOUT} declares ${declared} font files: at most ${MAX_LAYOUT_FONTS} (T-PERF-003g)`);
  return problems;
}

function tracked() {
  const names = execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
  const files = new Map();
  for (const n of names) {
    let text = '';
    if (!FONT_FILE.test(n) && !/\.(png|jpe?g|gif|ico|webp|pdf|xlsx?|zip|tgz|docx)$/i.test(n)) {
      try { text = readFileSync(join(ROOT, n), 'utf8'); } catch { text = ''; }
    }
    files.set(n, text);
  }
  return files;
}

// Built output (T-PERF-003b, R-PERF-003): a font face must not be named like a CSS generic family. next/font/local
// names a face after its constant, and a face called "serif" is used by every `font-family: serif` fallback, so the
// 2am page's serif files loaded on Book pages.
export function checkBuilt(cssFiles) {
  const problems = [];
  const GENERIC = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'sans', 'mono']);
  for (const [path, text] of cssFiles) {
    for (const m of text.matchAll(/@font-face\{[^}]*?font-family:\s*["']?([^;"'}]+)["']?/g)) {
      if (GENERIC.has(m[1].trim().toLowerCase())) problems.push(`${path}: a font face is named "${m[1].trim()}", like a generic family (T-PERF-003b)`);
    }
  }
  return problems;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv.includes('--built')) {
    const dir = join(ROOT, 'build', 'website', '.next', 'static', 'css');
    const css = new Map(readdirSync(dir).filter((f) => f.endsWith('.css')).map((f) => [f, readFileSync(join(dir, f), 'utf8')]));
    const problems = checkBuilt(css);
    if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
    // The first load of a Book page preloads at most 4 font files, and none of them is the 2am serif (T-PERF-003a, b).
    const html = readFileSync(join(ROOT, 'build', 'website', '.next', 'server', 'app', 'read', 'part-1', 'part-1.html'), 'utf8');
    const preloads = html.match(/<link[^>]*rel="preload"[^>]*as="font"[^>]*>/g) ?? [];
    if (preloads.length > MAX_LAYOUT_FONTS) problems.push(`a Book page preloads ${preloads.length} font files: at most ${MAX_LAYOUT_FONTS} (T-PERF-003a)`);
    if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
    console.log(`check:fonts --built: ${preloads.length} font preloads on a Book page; ${css.size} built CSS files, no font face named like a generic family`);
    process.exit(0);
  }
  const files = tracked();
  if (process.argv.includes('--selftest')) {
    if (!checkBuilt(new Map([['x.css', '@font-face{font-family:"serif";src:url(a.woff2)}']])).length) { console.error('selftest: a face named "serif" was not caught'); process.exit(1); }
    if (check(files).length) { console.error('selftest: the real tree must pass first:\n' + check(files).join('\n')); process.exit(1); }
    const plants = {
      'T-PERF-003e (next/font/google)': (m) => m.set('build/website/app/x.tsx', "import { Inter } from 'next/font/google';"),
      'T-PERF-003e (fonts.gstatic.com)': (m) => m.set('build/website/public/fleet-console/x.css', 'src:url(https://fonts.gstatic.com/a.woff2)'),
      'T-PERF-003e (fleet-console)': (m) => m.set('build/your-own-vcenter/src/x.css', '@import url(https://fonts.googleapis.com/css2?family=X);'),
      'T-PERF-003f (no licence)': (m) => m.set('build/website/public/fonts/extra/extra.woff2', ''),
      'T-PERF-003f (licence without the text)': (m) => { m.set('build/website/public/fonts/extra/extra.woff2', ''); m.set('build/website/public/fonts/extra/OFL.txt', 'all rights reserved'); },
      'T-PERF-003g (fifth file)': (m) => m.set(LAYOUT, m.get(LAYOUT) + "\n{ path: '../public/fonts/ibm-plex-sans/fifth.woff2' }"),
    };
    let bad = 0;
    for (const [name, plant] of Object.entries(plants)) {
      const copy = new Map(files);
      plant(copy);
      const got = check(copy);
      const tag = name.slice(0, name.indexOf(' ('));
      if (!got.some((p) => p.includes(tag))) { console.error(`selftest: ${name} was not caught`); bad++; }
    }
    if (bad) process.exit(1);
    console.log(`check:fonts selftest: ${Object.keys(plants).length} planted files, each one caught`);
  } else {
    const problems = check(files);
    if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
    const n = [...files.keys()].filter((p) => FONT_FILE.test(p)).length;
    console.log(`check:fonts: ${n} committed font files, every folder licensed, no font host named, layout within ${MAX_LAYOUT_FONTS} files`);
  }
}
