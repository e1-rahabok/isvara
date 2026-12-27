// The method tutorial's pages (R-CONTENT-022): pure rules, no file access, shared by the pages, the sync
// script and the checks. The text itself is the workspace's, copied unchanged by scripts/sync-tutorial.mjs
// at the commit named in book/tutorial/pin.json.

export const WORKSPACE_REPO = 'https://github.com/e1-rahabok/private-cloud-workspace';
export const BASE = '/how-its-built';

/** The page name of a chapter file: `tutorial/README.md` is `start-here`, the others keep their file name. */
export function chapterSlug(file) {
  const name = file.replace(/^.*\//, '').replace(/\.md$/, '');
  return name === 'README' ? 'start-here' : name;
}

/** The tutorial's files in the order of the step file (book/tutorial/steps.json): the chapters before the steps, each step's page with
 *  its chapters, then the rest. A file that the step file does not place, or a place with no file, stops the build (T-CONTENT-035c). */
export function orderChapters(files, steps) {
  const order = [...steps.before, ...steps.steps.flatMap((s) => [s.page, ...s.chapters]), ...steps.more].map((n) => `tutorial/${n}.md`);
  const unplaced = files.filter((f) => !order.includes(f));
  const missing = order.filter((f) => !files.includes(f));
  if (unplaced.length || missing.length) throw new Error(`the tutorial's step file places no ${unplaced.join(', ') || 'file'} and names ${missing.join(', ') || 'no missing file'}`);
  return order;
}

/** Where a link written in a tutorial file leads on the site. `from` is the file the link is written in,
 *  as a path inside the workspace (`tutorial/13-working-with-the-agent.md`). `chapters` are the files of
 *  the chapters and `templates` the files of the templates, both as workspace paths. A file the site does
 *  not carry leads to the workspace at the pinned commit, which is a link the chapter itself names. */
export function resolveHref(href, from, { chapters, templates, commit }) {
  if (!href || href.startsWith('#') || /^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//')) return href;
  const [pathPart, ...rest] = href.split('#');
  const hash = rest.length ? `#${rest.join('#')}` : '';
  const parts = from.split('/').slice(0, -1);
  for (const seg of pathPart.split('/')) {
    if (seg === '' || seg === '.') continue;
    if (seg === '..') parts.pop(); else parts.push(seg);
  }
  const target = parts.join('/');
  if (chapters.includes(target)) return `${BASE}/${chapterSlug(target)}${hash}`;
  if (templates.includes(target)) {
    return target === 'tutorial/templates/README.md' ? `${BASE}/templates${hash}` : `${BASE}/templates/${target.replace(/^.*\//, '').replace(/\.md$/, '')}${hash}`;
  }
  if (target === 'tutorial/templates' || target === 'tutorial/templates/') return `${BASE}/templates${hash}`;
  if (target === 'tutorial') return BASE;
  if (target.startsWith('tutorial/images/') || target.startsWith('images/')) return `/tutorial/${target.replace(/^tutorial\//, '')}`;
  const kind = /\.[A-Za-z0-9]+$/.test(target) ? 'blob' : 'tree';
  return `${WORKSPACE_REPO}/${kind}/${commit}/${target}${hash}`;
}

/** The address of an image written in a tutorial file (`../images/x.svg`), which the site serves itself. */
export function resolveImage(src, from) {
  if (/^[a-z][a-z0-9+.-]*:/i.test(src) || src.startsWith('//')) return src;
  const parts = from.split('/').slice(0, -1);
  for (const seg of src.split('/')) {
    if (seg === '' || seg === '.') continue;
    if (seg === '..') parts.pop(); else parts.push(seg);
  }
  return `/tutorial/${parts.join('/').replace(/^images\//, 'images/')}`;
}

/** The first `# ` heading of a file, else its name. */
export function titleOf(markdown, fallback) {
  const m = /^#\s+(.+?)\s*$/m.exec(markdown);
  return m ? m[1].replace(/[`*_]/g, '') : fallback;
}

/** A 25 to 160 character description for the page, from the first sentence of the first paragraph. */
export function descriptionOf(markdown, fallback) {
  const para = markdown.split(/\n\s*\n/).map((p) => p.trim()).find((p) => p && !/^(#|!\[|<|\||[-*]\s|\d+\.\s|```)/.test(p));
  let text = (para ?? '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[`*_]/g, '').replace(/\s+/g, ' ');
  if (text.length > 155) {
    const cut = text.slice(0, 155);
    const sp = cut.lastIndexOf(' ');
    text = (sp > 80 ? cut.slice(0, sp) : cut).replace(/[\s,;:.]+$/, '') + '…';
  }
  return text.length >= 25 ? text : fallback;
}

/** T-CONTENT-022a. Compares the pinned tutorial with the site's copy. `pin` and `site` map a workspace path to
 *  the SHA-256 of its text; `pages` (optional, from the built site) maps a chapter file to the SHA-256 its
 *  page declares it rendered. Returns the problems, empty when the site matches the pin. */
export function checkTutorial({ pin, site, pages }) {
  const problems = [];
  for (const f of Object.keys(pin)) {
    if (!(f in site)) problems.push(`the site lacks ${f}, which the pinned tutorial has`);
    else if (site[f] !== pin[f]) problems.push(`the text of ${f} differs from the pinned tutorial`);
  }
  for (const f of Object.keys(site)) if (!(f in pin)) problems.push(`the site has ${f}, which the pinned tutorial lacks`);
  if (pages) {
    for (const f of Object.keys(pin)) {
      if (!/^tutorial\/[^/]+\.md$/.test(f)) continue;
      if (!(f in pages)) problems.push(`no built page shows ${f}`);
      else if (pages[f] !== pin[f]) problems.push(`the page of ${f} shows text that differs from the pinned chapter`);
    }
  }
  return problems;
}

/** T-WS-034d. Compares the pin with the workspace itself. `pin` maps a workspace path to the SHA-256 the pin holds,
 *  `actual` maps the same paths to the SHA-256 of the file at the pinned commit (null when the commit lacks it),
 *  `commit` is the pinned commit and `newest` the newest commit of the workspace's ref that changed the tutorial
 *  or one of its pinned images. Returns the problems, empty when the pin names the newest tutorial change and
 *  every hash is right. */
export function checkPin({ pin, actual, commit, newest }) {
  const problems = [];
  for (const f of Object.keys(pin)) {
    if (actual[f] == null) problems.push(`the pinned commit has no ${f}`);
    else if (actual[f] !== pin[f]) problems.push(`the hash of ${f} in the pin differs from the file at the pinned commit`);
  }
  if (!newest) problems.push('the workspace has no commit that changed the tutorial');
  else if (newest !== commit) problems.push(`the pin names ${commit.slice(0, 7)}, and the newest commit that changed the tutorial is ${newest.slice(0, 7)}: run npm run sync:tutorial`);
  return problems;
}
