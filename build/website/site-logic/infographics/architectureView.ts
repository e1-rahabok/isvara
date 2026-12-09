// The words of the infographic "How Isvara works", read from wording/how-its-built.md and put with the structure of
// site-logic/infographics/architecture.mjs (R-CONTENT-030). The page's server code calls buildArchitecture() and hands the
// result to the drawing, so no sentence is typed in a component. Each read names its file and its entry as plain text (R-WORDING-003).
import { FIGURES, SYSTEMS, SYSTEM_OF, BUILT_WITH, BUILT_WITH_GATE, LINKS, PRODUCTS, RUNS_ON, applies, productsFor, visible } from './architecture.mjs';

export type Deployment = { answer: boolean; store: boolean };
export type Wording = (file: string, entry: string) => string;
export type Product = { id: string; name: string; href: string };
export type ArchBox = { id: string; system: string; title: string; line: string; detail: string; runsOn: Product[]; links: { label: string; href: string; external: boolean }[] };
export type ArchAnchor = { id: string; system: string; title: string };
export type ArchFigure = {
  id: string; title: string; intro: string;
  bands: { id: string; name: string; boxes: ArchBox[]; anchors: ArchAnchor[] }[];
  row: Record<string, number | number[]>;
  arrows: { id: string; from: string; to: string; text: string }[];
};
export type ArchView = {
  title: string; intro: string; hint: string; runsOnLabel: string; readMoreLabel: string; anchorNote: string;
  legend: { title: string; items: { system: string; label: string }[]; line: string };
  figures: ArchFigure[];
  bands: { id: string; name: string; boxes: ArchBox[] }[];
  arrows: { id: string; from: string; to: string; text: string }[];
  text: { title: string; boxesTitle: string; arrowsTitle: string };
  builtWith: { title: string; intro: string; items: { id: string; name: string; href: string; rest: string; licence: string }[] };
};


function boxWords(wording: Wording, deployment: Deployment): Record<string, { title: string; line: string; detail: string }> {
  const extra = (...parts: string[]) => parts.filter(Boolean).join(' ');
  return {
    book: { title: wording('how-its-built', 'box-book-title'), line: wording('how-its-built', 'box-book-line'), detail: wording('how-its-built', 'box-book-detail') },
    knowledge: { title: wording('how-its-built', 'box-knowledge-title'), line: wording('how-its-built', 'box-knowledge-line'), detail: wording('how-its-built', 'box-knowledge-detail') },
    specification: { title: wording('how-its-built', 'box-specification-title'), line: wording('how-its-built', 'box-specification-line'), detail: wording('how-its-built', 'box-specification-detail') },
    pins: { title: wording('how-its-built', 'box-pins-title'), line: wording('how-its-built', 'box-pins-line'), detail: wording('how-its-built', 'box-pins-detail') },
    code: { title: wording('how-its-built', 'box-code-title'), line: wording('how-its-built', 'box-code-line'), detail: wording('how-its-built', 'box-code-detail') },
    checks: { title: wording('how-its-built', 'box-checks-title'), line: wording('how-its-built', 'box-checks-line'), detail: wording('how-its-built', 'box-checks-detail') },
    hosting: { title: wording('how-its-built', 'box-hosting-title'), line: wording('how-its-built', 'box-hosting-line'), detail: wording('how-its-built', 'box-hosting-detail') },
    reading: { title: wording('how-its-built', 'box-reading-title'), line: wording('how-its-built', 'box-reading-line'), detail: wording('how-its-built', 'box-reading-detail') },
    tools: { title: wording('how-its-built', 'box-tools-title'), line: wording('how-its-built', 'box-tools-line'), detail: wording('how-its-built', 'box-tools-detail') },
    stores: { title: wording('how-its-built', 'box-stores-title'), line: deployment.store ? wording('how-its-built', 'box-stores-line-redis') : wording('how-its-built', 'box-stores-line'), detail: extra(wording('how-its-built', 'box-stores-detail'), deployment.store ? wording('how-its-built', 'box-stores-redis') : wording('how-its-built', 'box-stores-off')) },
    mcp: { title: wording('how-its-built', 'box-mcp-title'), line: wording('how-its-built', 'box-mcp-line'), detail: extra(wording('how-its-built', 'box-mcp-detail'), deployment.answer ? wording('how-its-built', 'box-mcp-ask') : '') },
    guard: { title: wording('how-its-built', 'box-guard-title'), line: wording('how-its-built', 'box-guard-line'), detail: extra(wording('how-its-built', 'box-guard-detail'), deployment.answer ? wording('how-its-built', 'box-guard-answers') : wording('how-its-built', 'box-guard-off')) },
    answers: { title: wording('how-its-built', 'box-answers-title'), line: wording('how-its-built', 'box-answers-line'), detail: wording('how-its-built', 'box-answers-detail') },
  };
}

function arrowWords(wording: Wording): Record<string, string> {
  return {
    'arrow-books-knowledge': wording('how-its-built', 'arrow-books-knowledge'),
    'arrow-knowledge-pins': wording('how-its-built', 'arrow-knowledge-pins'),
    'arrow-specification-pins': wording('how-its-built', 'arrow-specification-pins'),
    'arrow-specification-code': wording('how-its-built', 'arrow-specification-code'),
    'arrow-pins-code': wording('how-its-built', 'arrow-pins-code'),
    'arrow-code-checks': wording('how-its-built', 'arrow-code-checks'),
    'arrow-checks-hosting': wording('how-its-built', 'arrow-checks-hosting'),
    'arrow-hosting-reading': wording('how-its-built', 'arrow-hosting-reading'),
    'arrow-hosting-tools': wording('how-its-built', 'arrow-hosting-tools'),
    'arrow-hosting-mcp': wording('how-its-built', 'arrow-hosting-mcp'),
    'arrow-hosting-guard': wording('how-its-built', 'arrow-hosting-guard'),
    'arrow-stores-reading': wording('how-its-built', 'arrow-stores-reading'),
    'arrow-guard-stores': wording('how-its-built', 'arrow-guard-stores'),
    'arrow-guard-answers': wording('how-its-built', 'arrow-guard-answers'),
    'arrow-mcp-guard': wording('how-its-built', 'arrow-mcp-guard'),
    'arrow-answers-knowledge': wording('how-its-built', 'arrow-answers-knowledge'),
  };
}

function linkWords(wording: Wording): Record<string, string> {
  return {
    'link-book-site': wording('how-its-built', 'link-book-site'),
    'link-book-refresh': wording('how-its-built', 'link-book-refresh'),
    'link-knowledge-architecture': wording('how-its-built', 'link-knowledge-architecture'),
    'link-knowledge-site': wording('how-its-built', 'link-knowledge-site'),
    'link-specification-chapter': wording('how-its-built', 'link-specification-chapter'),
    'link-specification-pages': wording('how-its-built', 'link-specification-pages'),
    'link-pins-pin': wording('how-its-built', 'link-pins-pin'),
    'link-code-folder': wording('how-its-built', 'link-code-folder'),
    'link-code-wording': wording('how-its-built', 'link-code-wording'),
    'link-checks-chapter': wording('how-its-built', 'link-checks-chapter'),
    'link-checks-workflow': wording('how-its-built', 'link-checks-workflow'),
    'link-hosting-deployment': wording('how-its-built', 'link-hosting-deployment'),
    'link-reading-read': wording('how-its-built', 'link-reading-read'),
    'link-tools-tools': wording('how-its-built', 'link-tools-tools'),
    'link-stores-deployment': wording('how-its-built', 'link-stores-deployment'),
    'link-mcp-page': wording('how-its-built', 'link-mcp-page'),
    'link-mcp-doc': wording('how-its-built', 'link-mcp-doc'),
    'link-guard-ask': wording('how-its-built', 'link-guard-ask'),
    'link-guard-requirements': wording('how-its-built', 'link-guard-requirements'),
    'link-answers-architecture': wording('how-its-built', 'link-answers-architecture'),
  };
}

function builtWithWords(wording: Wording): Record<string, string> {
  return {
    next: wording('how-its-built', 'built-with-next'),
    react: wording('how-its-built', 'built-with-react'),
    vercel: wording('how-its-built', 'built-with-vercel'),
    upstash: wording('how-its-built', 'built-with-upstash'),
    github: wording('how-its-built', 'built-with-github'),
    mcp: wording('how-its-built', 'built-with-mcp'),
    sheetjs: wording('how-its-built', 'built-with-sheetjs'),
    gemma: wording('how-its-built', 'built-with-gemma'),
  };
}

export function buildArchitecture(wording: Wording, deployment: Deployment): ArchView {
  const shown = visible(deployment);
  const boxes = boxWords(wording, deployment);
  const arrows = arrowWords(wording);
  const labels = linkWords(wording);
  const bandName: Record<string, string> = {
    written: wording('how-its-built', 'band-written'),
    built: wording('how-its-built', 'band-built'),
    served: wording('how-its-built', 'band-served'),
    entry: wording('how-its-built', 'band-entry'),
    behind: wording('how-its-built', 'band-behind'),
  };
  const figureWords: Record<string, { title: string; intro: string }> = {
    build: { title: wording('how-its-built', 'figure-build-title'), intro: wording('how-its-built', 'figure-build-intro') },
    serve: { title: wording('how-its-built', 'figure-serve-title'), intro: wording('how-its-built', 'figure-serve-intro') },
  };
  const systemLabel: Record<string, string> = {
    written: wording('how-its-built', 'legend-written'),
    'agent-e2': wording('how-its-built', 'legend-agent-e2'),
    isvara: wording('how-its-built', 'legend-isvara'),
    service: wording('how-its-built', 'legend-service'),
  };
  const box = (id: string): ArchBox => ({
    id,
    system: SYSTEM_OF[id as keyof typeof SYSTEM_OF],
    ...boxes[id],
    runsOn: productsFor(RUNS_ON[id as keyof typeof RUNS_ON], deployment).map((p: Product) => ({ id: p.id, name: p.name, href: p.href })),
    links: LINKS[id as keyof typeof LINKS].map((l) => ({ label: labels[l.key], href: l.href, external: l.href.startsWith('https://') })),
  });
  const figures: ArchFigure[] = FIGURES.map((f) => {
    const mine = new Set(f.bands.flatMap((b) => [...b.boxes, ...b.anchors]));
    return {
      id: f.id,
      ...figureWords[f.id],
      bands: f.bands.map((b) => ({
        id: b.id,
        name: bandName[b.id],
        boxes: b.boxes.filter((id) => shown.boxes.includes(id)).map(box),
        anchors: b.anchors.filter((id) => shown.arrows.some((a) => mine.has(a.from) && mine.has(a.to) && (a.from === id || a.to === id))).map((id) => ({ id, system: SYSTEM_OF[id as keyof typeof SYSTEM_OF], title: boxes[id].title })),
      })).filter((b) => b.boxes.length || b.anchors.length),
      row: f.row as unknown as Record<string, number | number[]>,
      arrows: shown.arrows.filter((a) => mine.has(a.from) && mine.has(a.to)).map((a) => ({ id: a.id, from: a.from, to: a.to, text: arrows[a.key] })),
    };
  });
  const service = wording('how-its-built', 'built-with-service');
  const lines = builtWithWords(wording);
  return {
    title: wording('how-its-built', 'architecture-title'),
    intro: wording('how-its-built', 'architecture-intro'),
    hint: wording('how-its-built', 'box-open-hint'),
    runsOnLabel: wording('how-its-built', 'box-runs-on'),
    readMoreLabel: wording('how-its-built', 'box-read-more'),
    anchorNote: wording('how-its-built', 'anchor-note'),
    legend: { title: wording('how-its-built', 'legend-title'), items: SYSTEMS.map((system) => ({ system, label: systemLabel[system] })), line: wording('how-its-built', 'legend-line') },
    figures,
    bands: figures.flatMap((f) => f.bands).filter((b) => b.boxes.length).map((b) => ({ id: b.id, name: b.name, boxes: b.boxes })),
    arrows: shown.arrows.map((a) => ({ id: a.id, from: a.from, to: a.to, text: arrows[a.key] })),
    text: { title: wording('how-its-built', 'list-title'), boxesTitle: wording('how-its-built', 'list-boxes-title'), arrowsTitle: wording('how-its-built', 'list-arrows-title') },
    builtWith: {
      title: wording('how-its-built', 'built-with-title'),
      intro: wording('how-its-built', 'built-with-intro'),
      items: BUILT_WITH.filter((id) => applies(BUILT_WITH_GATE[id as keyof typeof BUILT_WITH_GATE], deployment)).map((id) => {
        const p = PRODUCTS[id as keyof typeof PRODUCTS];
        const line = lines[id];
        return { id, name: p.name, href: p.href, rest: line.startsWith(p.name) ? line.slice(p.name.length) : line, licence: p.licence === 'service' ? service : p.licence ?? '' };
      }),
    },
  };
}
