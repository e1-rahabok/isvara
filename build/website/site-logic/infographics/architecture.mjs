// The structure of the infographic "How Isvara works" (R-CONTENT-030): the bands, the boxes, the arrows, the products each box runs
// on and the links of each box. No sentence is here: every sentence is in wording/how-its-built.md, and the facts behind each one are in
// design/architecture-facts.md and architectureFacts.json. Plain JavaScript so the page, the tests and the check share one reading.

/**
 * The two pictures (R-CONTENT-030), each with its bands left to right. A box sits in one band and one grid row (`row`); an anchor
 * is a plain copy of a box of the other picture, so the lines of this picture have an end. Rows put boxes that hand on to one another
 * side by side, so most lines are straight.
 */
export const FIGURES = [
  {
    id: 'build',
    bands: [
      { id: 'written', boxes: ['book', 'knowledge', 'specification'], anchors: [] },
      { id: 'built', boxes: ['pins', 'code', 'checks', 'hosting'], anchors: [] },
    ],
    row: { book: 1, knowledge: 2, specification: 3, pins: 2, code: 3, checks: 4, hosting: 5 },
  },
  {
    id: 'serve',
    bands: [
      { id: 'entry', boxes: [], anchors: ['hosting'] },
      { id: 'served', boxes: ['reading', 'tools', 'mcp', 'guard'], anchors: [] },
      { id: 'behind', boxes: ['stores', 'answers'], anchors: ['knowledge'] },
    ],
    row: { reading: 1, tools: 2, mcp: 3, guard: 4, stores: 1, answers: 4, knowledge: 5, hosting: [1, 4] },
  },
];

/** The bands of both pictures without the anchors, in the order of the pictures. */
export const BANDS = FIGURES.flatMap((f) => f.bands).filter((b) => b.boxes.length).map((b) => ({ id: b.id, boxes: b.boxes }));

/** Colour means the system a box belongs to, as in the system picture of the project: people's files, Agent E2, isvara.io, an outside service. */
export const SYSTEMS = ['written', 'agent-e2', 'isvara', 'service'];
export const SYSTEM_OF = {
  book: 'written', specification: 'written',
  knowledge: 'agent-e2', answers: 'agent-e2',
  pins: 'isvara', code: 'isvara', checks: 'isvara', reading: 'isvara', tools: 'isvara', mcp: 'isvara', guard: 'isvara',
  hosting: 'service', stores: 'service',
};

/** What a deployment has connected, read when the page is served: an answer service (Agent E2) and a store (Redis). */
export const GATES = ['answer', 'store'];

/** A box or an arrow that needs a part shows only where that part is connected. */
export const BOX_GATE = { answers: 'answer' };

export const applies = (gate, deployment) => !gate || Boolean(deployment?.[gate]);

/** The products. `licence` is the one THIRD-PARTY-NOTICES.md gives, or 'service'; `notice` names the row of that file that holds it. */
/** @type {Record<string, { name: string, href: string, licence: string | null, notice?: string, gate?: string }>} */
export const PRODUCTS = {
  next: { name: 'Next.js', href: 'https://nextjs.org', licence: 'MIT', notice: '`next`' },
  react: { name: 'React', href: 'https://react.dev', licence: 'MIT', notice: '`react`, `react-dom`' },
  vercel: { name: 'Vercel', href: 'https://vercel.com', licence: 'service', notice: '`@vercel/analytics`' },
  upstash: { name: 'Upstash Redis', href: 'https://upstash.com', licence: 'service', gate: 'store' },
  github: { name: 'GitHub', href: 'https://github.com', licence: 'service' },
  sheetjs: { name: 'SheetJS', href: 'https://sheetjs.com', licence: 'Apache-2.0', notice: '`xlsx` 0.20.3' },
  mcp: { name: 'Model Context Protocol SDK', href: 'https://modelcontextprotocol.io', licence: 'MIT', notice: '`@modelcontextprotocol/sdk`' },
  gemma: { name: 'Gemma 4 31B', href: 'https://ai.google.dev/gemma', licence: null, gate: 'answer' },
};

/** The order of the list "Built with" (the wireframe's order). */
export const BUILT_WITH = ['next', 'react', 'vercel', 'upstash', 'github', 'sheetjs', 'mcp', 'gemma'];

/** The list "Built with" names Upstash Redis everywhere (its line says where a store is connected); the model only where an answer service is. */
export const BUILT_WITH_GATE = { gemma: 'answer' };

/** The products each box runs on. A product with a gate shows only where that part is connected. */
export const RUNS_ON = {
  book: ['github'],
  knowledge: ['github'],
  specification: ['github'],
  pins: ['github'],
  code: ['next', 'react', 'github'],
  checks: ['github'],
  hosting: ['vercel'],
  reading: ['next', 'vercel'],
  tools: ['react', 'sheetjs'],
  stores: ['vercel', 'upstash'],
  mcp: ['mcp', 'vercel'],
  guard: ['vercel'],
  answers: ['gemma', 'vercel'],
};

const GH = 'https://github.com/e1-rahabok';
const file = (repo, path) => `${GH}/${repo}/blob/main/${path}`;
const folder = (repo, path) => `${GH}/${repo}/tree/main/${path}`;

/** One link or two for each box: a chapter of the tutorial, a page of the site or a file on GitHub. `key` is the wording entry of its label. */
export const LINKS = {
  book: [{ key: 'link-book-site', href: '/learn' }, { key: 'link-book-refresh', href: file('agent-e2', '.github/workflows/refresh-books.yml') }],
  knowledge: [{ key: 'link-knowledge-architecture', href: file('agent-e2', 'ARCHITECTURE.md') }, { key: 'link-knowledge-site', href: '/concept' }],
  specification: [{ key: 'link-specification-chapter', href: '/how-its-built/07-requirements-and-acceptance' }, { key: 'link-specification-pages', href: folder('isvara', 'requirements/pages') }],
  pins: [{ key: 'link-pins-pin', href: file('isvara', 'build/website/book/export-pin.json') }],
  code: [{ key: 'link-code-folder', href: folder('isvara', 'build/website') }, { key: 'link-code-wording', href: folder('isvara', 'build/website/wording') }],
  checks: [{ key: 'link-checks-chapter', href: '/how-its-built/11-checks' }, { key: 'link-checks-workflow', href: file('isvara', '.github/workflows/checks.yml') }],
  hosting: [{ key: 'link-hosting-deployment', href: file('isvara', 'requirements/deployment.md') }],
  reading: [{ key: 'link-reading-read', href: '/learn' }],
  tools: [{ key: 'link-tools-tools', href: '/tools' }],
  stores: [{ key: 'link-stores-deployment', href: file('isvara', 'requirements/deployment.md') }],
  mcp: [{ key: 'link-mcp-page', href: '/mcp' }, { key: 'link-mcp-doc', href: file('isvara', 'architecture/MCP.md') }],
  guard: [{ key: 'link-guard-ask', href: '/ask' }, { key: 'link-guard-requirements', href: file('isvara', 'requirements/ask.md') }],
  answers: [{ key: 'link-answers-architecture', href: file('agent-e2', 'ARCHITECTURE.md') }],
};

/** The sixteen arrows. One arrow is one line between two boxes; its sentence is the wording entry `key`. `gate` names what must be connected. */
export const ARROWS = [
  { id: 'A01', from: 'book', to: 'knowledge', key: 'arrow-books-knowledge' },
  { id: 'A02', from: 'knowledge', to: 'pins', key: 'arrow-knowledge-pins' },
  { id: 'A03', from: 'specification', to: 'pins', key: 'arrow-specification-pins' },
  { id: 'A04', from: 'specification', to: 'code', key: 'arrow-specification-code' },
  { id: 'A05', from: 'pins', to: 'code', key: 'arrow-pins-code' },
  { id: 'A06', from: 'code', to: 'checks', key: 'arrow-code-checks' },
  { id: 'A07', from: 'checks', to: 'hosting', key: 'arrow-checks-hosting' },
  { id: 'A08', from: 'hosting', to: 'reading', key: 'arrow-hosting-reading' },
  { id: 'A09', from: 'hosting', to: 'tools', key: 'arrow-hosting-tools' },
  { id: 'A10', from: 'hosting', to: 'mcp', key: 'arrow-hosting-mcp' },
  { id: 'A11', from: 'hosting', to: 'guard', key: 'arrow-hosting-guard' },
  { id: 'A12', from: 'stores', to: 'reading', key: 'arrow-stores-reading' },
  { id: 'A13', from: 'guard', to: 'stores', key: 'arrow-guard-stores', gate: 'store' },
  { id: 'A14', from: 'guard', to: 'answers', key: 'arrow-guard-answers', gate: 'answer' },
  { id: 'A15', from: 'mcp', to: 'guard', key: 'arrow-mcp-guard', gate: 'answer' },
  { id: 'A16', from: 'answers', to: 'knowledge', key: 'arrow-answers-knowledge', gate: 'answer' },
];

/** The boxes and arrows that a deployment shows. */
export function visible(deployment) {
  const boxes = BANDS.flatMap((b) => b.boxes).filter((id) => applies(BOX_GATE[id], deployment));
  const arrows = ARROWS.filter((a) => applies(a.gate, deployment) && boxes.includes(a.from) && boxes.includes(a.to));
  return { boxes, arrows };
}

/** The link of "Built with" and "Runs on": a product's name and its owner's address. */
export const productsFor = (ids, deployment) => ids.filter((id) => applies(PRODUCTS[id].gate, deployment)).map((id) => ({ id, ...PRODUCTS[id] }));
