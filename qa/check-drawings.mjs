// Every drawing under requirements/, architecture/ and design/ shows as an image on GitHub (R-REPO-012 in requirements/specification-drawings.md).
//
//   node ../../qa/check-drawings.mjs   exit 1 when an SVG is not a standalone image a browser shows from a file
//
// GitHub serves an SVG as an image, and a browser shows an image only when it is well-formed XML:
// one broken tag, a repeated attribute or a bare & and the whole image fails ("Invalid image source").
// A browser that reads the same SVG inside an HTML page forgives all three, so a render check through
// HTML misses them. This check reads each file as strict XML instead.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
// Built in pieces so the link scan of check-links does not read it as a link of the site.
const PLANTED = ['', 'read', 'part-1', 'x'].join('/') + '#y'

const ROOTS = ['../../requirements', '../../architecture', '../../design'];
const files = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith('.svg')) files.push(p);
  }
}
for (const r of ROOTS) walk(r);

const NAME = /^[A-Za-z_:][\w:.-]*$/;
const ENTITY = /&(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);/g;

export function problems(svg, { siteLinks = false } = {}) {
  const out = [];
  const body = svg.replace(/^<\?xml[^>]*\?>\s*/, '');
  if (!/^<svg[\s>]/.test(body)) out.push('does not start with <svg');
  const root = body.match(/^<svg\b[^>]*>/);
  if (root && !/\sxmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(root[0])) out.push('the <svg> tag has no xmlns="http://www.w3.org/2000/svg"');
  if (/<(script|foreignObject|image)\b/i.test(body)) out.push('holds <script>, <foreignObject> or <image>, which an image does not show');
  // A diagram of the site links to sections of the Book by a path on the site; a spec drawing links to nothing.
  const linkPattern = siteLinks ? /(?:href|src)="(?!#|\/(?!\/))/ : /(?:href|src)="(?!#)/;
  if (linkPattern.test(body)) out.push(siteLinks ? 'links to another host or file; a diagram links only to a path of the site' : 'links to another file; an image shows only what it holds');
  if (/url\(\s*["']?(?!#)/.test(body) || /@import|@font-face|data:image|xlink:href/i.test(body)) out.push('loads a font, a bitmap or a file from outside the drawing');
  const stack = [];
  const re = /<!--[\s\S]*?-->|<(\/?)([^\s>/]+)([^>]*?)(\/?)>|([^<]+)|(<)/g;
  let m;
  while ((m = re.exec(body))) {
    const line = body.slice(0, m.index).split('\n').length;
    if (m[0].startsWith('<!--')) continue;
    if (m[6]) { out.push(`line ${line}: a bare <`); continue; }
    if (m[5] !== undefined) {
      if (m[5].replace(ENTITY, '').includes('&')) out.push(`line ${line}: a bare & in text`);
      continue;
    }
    const [, close, name, attrs, self] = m;
    if (!NAME.test(name)) { out.push(`line ${line}: bad tag name ${name}`); continue; }
    if (close) {
      const open = stack.pop();
      if (open !== name) out.push(`line ${line}: </${name}> closes <${open ?? 'nothing'}>`);
      continue;
    }
    const seen = new Set();
    const attr = /\s+([^\s=]+)\s*=\s*("[^"]*"|'[^']*')/g;
    let a, rest = attrs;
    while ((a = attr.exec(attrs))) {
      if (seen.has(a[1])) out.push(`line ${line}: <${name}> repeats the attribute ${a[1]}`);
      seen.add(a[1]);
      if (a[2].slice(1, -1).replace(ENTITY, '').match(/[&<]/)) out.push(`line ${line}: a bare & or < in the attribute ${a[1]}`);
      rest = rest.replace(a[0], '');
    }
    if (rest.trim()) out.push(`line ${line}: <${name}> has text that is not an attribute: ${rest.trim().slice(0, 40)}`);
    if (!self) stack.push(name);
  }
  if (stack.length) out.push(`unclosed <${stack.join('>, <')}>`);
  return out;
}

// The six diagrams of the site (R-DIAGRAM-001, T-DIAGRAM-001d): each SVG is well-formed on its own and holds no script, bitmap or outside font.
export function diagramProblems(svg) { return problems(svg, { siteLinks: true }); }

if (import.meta.url === `file://${process.argv[1]}`) {
  let bad = 0;
  const { DIAGRAMS, drawDiagram } = await import('../build/website/site-logic/infographics/diagrams.mjs');
  const plant = (name, svg, want) => {
    const got = diagramProblems(svg).join(' | ');
    if (!got.includes(want)) { bad++; console.error(`fixture "${name}": wanted a problem with "${want}", got "${got}"`); }
  };
  const fx = drawDiagram(DIAGRAMS[0], Object.fromEntries(DIAGRAMS[0].nodes.map((n) => [n.name, PLANTED])));
  if (diagramProblems(fx).length) { bad++; console.error(`fixture "a good diagram": ${diagramProblems(fx).join(' | ')}`); }
  plant('a planted bitmap', fx.replace('</svg>', '<image href="/x.png" width="1" height="1"/></svg>'), '<image>');
  plant('an external font', fx.replace('<defs>', '<defs><style>@font-face{font-family:x;src:url(https://fonts.gstatic.com/x.woff2)}</style>'), 'outside the drawing');
  plant('a script', fx.replace('</svg>', '<script>1</script></svg>'), '<script>');
  plant('a link to another host', fx.replace('href="/read', 'href="https://example.com/read'), 'another host');
  const { drawCadence } = await import('../build/website/site-logic/infographics/cadenceMap.mjs');
  // A diagram whose original is a page in HTML is ported as HTML (R-DIAGRAM-005): no script, bitmap, frame or outside file in it.
  const htmlProblems = (html) => [/<script\b/i.test(html) && 'holds a <script>', /<(img|image|iframe|foreignObject)\b/i.test(html) && 'holds an <img>, <image>, <iframe> or <foreignObject>', /data:image|@font-face|fonts\.g/i.test(html) && 'loads a bitmap or a font from outside the drawing'].filter(Boolean);
  const cad = drawCadence(Object.fromEntries(DIAGRAMS.find((x) => x.html).nodes.map((n) => [n.name, PLANTED])));
  if (htmlProblems(cad).length) { bad++; console.error(`diagram cadence (HTML): ${htmlProblems(cad).join(' | ')}`); }
  for (const [name, plant] of [['an image', '<img src="/x.png">'], ['a script', '<script>1</script>'], ['a bitmap in a style', '<i style="background:url(data:image/png;base64,AA)"></i>']]) {
    if (!htmlProblems(cad + plant).length) { bad++; console.error(`fixture "HTML with ${name}": no problem found`); }
  }
  for (const d of DIAGRAMS.filter((x) => !x.html)) {
    const svg = drawDiagram(d, Object.fromEntries(d.nodes.map((n) => [n.name, PLANTED])));
    const p = diagramProblems(svg);
    if (p.length) { bad++; console.error(`diagram ${d.id}:\n  ${p.slice(0, 5).join('\n  ')}`); }
  }
  for (const f of files) {
    const p = problems(readFileSync(f, 'utf8'));
    if (p.length) { bad++; console.error(`${f}:\n  ${p.slice(0, 5).join('\n  ')}${p.length > 5 ? `\n  and ${p.length - 5} more` : ''}`); }
  }
  if (bad) { console.error(`${bad} problem(s): drawings that would not show, or diagrams that fail the rules of R-DIAGRAM-001`); process.exit(1); }
  console.log(`${files.length} drawings are standalone images GitHub shows; ${DIAGRAMS.length} diagrams of the site are well-formed, with no script, bitmap or outside font`);
}
