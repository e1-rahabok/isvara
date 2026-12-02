// Dashboard Blueprint: the data behind /tools/dashboard-blueprint (R-TOOL-005). Free of React. The dashboards, rules and
// misreadings come from Agent E2's dashboard files, cut from the export by scripts/gen-dashboard-files.mjs into
// dashboard-files.json. This module holds only which files belong to which audience, and how a file's text is read as blocks.

import { esc } from '@/site-logic/calculators/format';
import data from './dashboard-files.json';

type FileSection = { heading: string; text: string };
const FILES = data.files as Record<string, { title: string; sections: FileSection[] }>;
const KNOWN = new Set<string>(data.known);
export const EXPORT_COMMIT: string = data.commit;

export type Persona = {
  id: string;
  name: string;
  /** Agent E2 files, the first one the main file. */
  files: string[];
  /** The Book section on the audience, where there is one. */
  book?: { label: string; href: string };
};

// Which audience each file serves is a pointer, not dashboard text. Personas with no file in Agent E2 say so on the page.
export const PERSONAS: Persona[] = [
  { id: 'leaders', name: 'IT leaders', files: ['sp5-framework/outputs/it-leaders-dashboards', 'vcf-operations/dashboards/capacity-summary-dashboard', 'vcf-operations/dashboards/business-applications'], book: { label: 'IT leadership team in the Book', href: '/read/part-2/role-based-contents#it-leadership-team' } },
  { id: 'noc', name: 'Level 1 and the NOC wall', files: ['sp5-framework/outputs/noc-live-screen'], book: { label: 'Level 1 team in the Book', href: '/read/part-2/role-based-contents#level-1-team' } },
  { id: 'daily', name: 'Daily health check', files: ['sp5-framework/outputs/daily-health-check-dashboards'] },
  { id: 'performance', name: 'Performance administrators', files: ['sp5-framework/outputs/performance-dashboards', 'vcf-operations/dashboards/vm-performance-dashboard'] },
  { id: 'capacity', name: 'Capacity team', files: ['sp5-framework/outputs/capacity-dashboards'] },
  { id: 'platform', name: 'Platform team', files: ['sp5-framework/outputs/inventory-and-configuration-dashboards', 'vcf-operations/dashboards/configuration-dashboards'] },
  // The migration the Book describes, old platform to new platform. Agent E2 holds no dashboard file for it yet.
  { id: 'migration', name: 'Migration Project', files: [], book: { label: 'Migration sign-off in the Book', href: '/read/part-2/role-based-contents#migration-sign-off' } },
];

/** Files that hold for every audience. */
export const COMMON_FILES = ['sp5-framework/outputs/dashboard-design', 'sp5-framework/outputs/dashboard-colour'];

export type Block =
  | { t: 'p'; text: string }
  | { t: 'li'; text: string; depth: number }
  | { t: 'table'; rows: string[][] };

/** A section's text as blocks: bullets with their depth, tables, paragraphs. Headings and images are dropped. */
export function blocks(text: string): Block[] {
  const out: Block[] = [];
  for (const raw of text.split('\n')) {
    const line = raw.replace(/\s+$/, '');
    if (!line.trim() || line.startsWith('#') || line.startsWith('![')) continue;
    if (line.trimStart().startsWith('|')) {
      const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
      const last = out[out.length - 1];
      if (last?.t === 'table') last.rows.push(cells); else out.push({ t: 'table', rows: [cells] });
      continue;
    }
    const m = line.match(/^(\s*)- (.*)$/);
    if (m) out.push({ t: 'li', text: m[2], depth: Math.floor(m[1].length / 2) });
    else out.push({ t: 'p', text: line.trim() });
  }
  return out;
}

export type Part = { text: string; file?: string };
/** A line split at `file ids`: an id that is a file of the export becomes a link to its page. */
export function parts(text: string): Part[] {
  return text.split(/`([^`]+)`/).map((s, i) => (i % 2 === 1 && KNOWN.has(s) ? { text: s, file: s } : { text: i % 2 === 1 ? s : s })).filter((p) => p.text !== '');
}

export type FileView = { id: string; title: string; sections: { heading: string; blocks: Block[] }[] };
export function fileView(id: string): FileView {
  const f = FILES[id];
  if (!f) throw new Error(`no dashboard file ${id}`);
  return { id, title: f.title, sections: f.sections.map((s) => ({ heading: s.heading, blocks: blocks(s.text) })) };
}

const plain = (b: Block): string => (b.t === 'table' ? b.rows.map((r) => `| ${r.join(' | ')} |`).join('\n') : b.t === 'li' ? `${'  '.repeat(b.depth)}- ${b.text}` : b.text);

export function blueprintMarkdown(p: Persona): string {
  const L: string[] = [`# Dashboard blueprint: ${p.name}`, '', `> From Agent E2's dashboard files (export at commit ${EXPORT_COMMIT.slice(0, 7)}).`];
  if (!p.files.length) L.push('', 'Agent E2 holds no dashboard file for this audience yet.');
  for (const id of [...p.files, ...COMMON_FILES]) {
    const v = fileView(id);
    L.push('', `## ${v.title}`, `Source: ${id}`);
    for (const s of v.sections) {
      if (s.heading === 'Intro') continue;
      L.push('', `### ${s.heading}`, ...s.blocks.map(plain));
    }
  }
  if (p.book) L.push('', `Book: https://isvara.io${p.book.href}`);
  return L.join('\n');
}

export function blueprintPdf(p: Persona) {
  const H: string[] = [`<h1>Dashboard blueprint: ${esc(p.name)}</h1>`, `<p><em>From Agent E2's dashboard files (export at commit ${esc(EXPORT_COMMIT.slice(0, 7))}).</em></p>`];
  if (!p.files.length) H.push('<p>Agent E2 holds no dashboard file for this audience yet.</p>');
  for (const id of [...p.files, ...COMMON_FILES]) {
    const v = fileView(id);
    H.push(`<h2>${esc(v.title)}</h2>`);
    for (const s of v.sections) {
      if (s.heading === 'Intro') continue;
      H.push(`<h3>${esc(s.heading)}</h3>`);
      let open = false;
      for (const b of s.blocks) {
        if (b.t === 'li') { if (!open) { H.push('<ul>'); open = true; } H.push(`<li>${esc(b.text)}</li>`); continue; }
        if (open) { H.push('</ul>'); open = false; }
        H.push(b.t === 'p' ? `<p>${esc(b.text)}</p>` : `<table>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`);
      }
      if (open) H.push('</ul>');
    }
  }
  return { title: 'Dashboard Blueprint', subtitle: `${p.name} dashboard blueprint`, html: H.join('') };
}

export const blueprintSeed = (p: Persona) => `Help me design the dashboards for ${p.name} in my private cloud, following Agent E2's dashboard files. What should be on the first screen?`;
