import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { after } from 'next/server';
import { recordUse } from '@/site-logic/telemetry/usageLog';
import { courseView, shownCourses, topicName } from '@/site-logic/book-reading/bookMap.mjs';
import { bookMap, noteTitle, viewData } from '@/site-logic/book-reading/learnData';
import { isLiveSite } from '@/site-logic/common/deployment.mjs';
import { editionLine, fenced, field, idOfHref } from './reading.mjs';
import { pagesOn, rowsOf } from './siteMap.mjs';
import { editionOf, origin } from './bookReader';

// Courses, the site map and the edition (R-MCP-005). Read tools: they call no model and keep nothing but the count of calls per tool name.

const counted = (tool: string) => {
  try {
    after(() => recordUse('mcp', tool));
  } catch {
    void recordUse('mcp', tool);
  }
};
const READ_ONLY = { readOnlyHint: true, openWorldHint: false, idempotentHint: true, destructiveHint: false } as const;
// Drafts of a course the author has not reviewed show on the parallel site only (R-CONTENT-012).
const drafts = () => !isLiveSite();
const courses = () => (shownCourses(bookMap, { drafts: drafts() }) as { id: string; reviewed?: string }[]).map((c) => ({ topic: c.id, name: topicName(bookMap, c.id) as string, reviewed: Boolean(c.reviewed) }));

function siteMapText(): string | null {
  for (const p of [path.join(process.cwd(), '..', '..', 'requirements', 'site-map.md'), path.join(process.cwd(), 'requirements', 'site-map.md')]) {
    try { return fs.readFileSync(p, 'utf-8'); } catch { /* try the next place */ }
  }
  return null;
}

export function registerLearnTools(server: McpServer) {
  server.registerTool(
    'list_courses',
    {
      title: 'List the courses',
      description: 'List the topics that have a course in the Book, in the Book\'s own words, with a flag for a course the author has not reviewed yet. Use before read_course.',
      inputSchema: {},
      outputSchema: { courses: z.array(z.object({ topic: z.string(), name: z.string(), reviewed: z.boolean() })) },
      annotations: { title: 'List the courses', ...READ_ONLY },
    },
    async () => {
      counted('list_courses');
      const list = courses();
      const text = fenced({ source: 'the list of courses', edition: editionOf(), text: list.map((c) => `${c.topic} | ${c.name}${c.reviewed ? '' : ' | draft'}`).join('\n') });
      return { content: [{ type: 'text' as const, text }], structuredContent: { courses: list } };
    },
  );

  server.registerTool(
    'read_course',
    {
      title: 'Read a course',
      description: 'Read one course: its lessons in the author\'s order, each with its line, its section IDs, the notes that deepen it and any gap the Book has. Read the text of a section with read_section.',
      inputSchema: { topic: z.string().min(1).max(60).describe('A topic from list_courses, such as cpu.') },
      outputSchema: {
        topic: z.string(), name: z.string(), draft: z.boolean(),
        lessons: z.array(z.object({ n: z.number(), title: z.string(), line: z.string().nullable(), sections: z.array(z.object({ id: z.string(), title: z.string() })), notes: z.array(z.object({ id: z.string(), title: z.string() })), gap: z.string().nullable() })),
      },
      annotations: { title: 'Read a course', ...READ_ONLY },
    },
    async ({ topic }) => {
      counted('read_course');
      const c = courseView(bookMap, viewData, topic.trim().toLowerCase(), noteTitle, { drafts: drafts() }) as null | { id: string; name: string; draft: boolean; lessons: { n: number; title: string; line: string | null; check: boolean; sections: { href: string; heading: string }[]; notes: { id: string; title: string }[]; gap: string | null }[] };
      if (!c) {
        const known = courses().map((x) => x.topic).join(', ');
        return { content: [{ type: 'text' as const, text: fenced({ source: 'the courses', edition: editionOf(), text: `No course "${field(topic, 60)}". Topics with a course: ${known}.` }) }], structuredContent: { topic: field(topic, 60), name: '', draft: false, lessons: [] } };
      }
      const lessons = c.lessons.map((l) => ({
        n: l.n, title: l.title, line: l.line,
        sections: l.sections.map((s) => ({ id: idOfHref(s.href), title: s.heading })),
        notes: l.notes.map((n) => ({ id: `notes/${n.id.replace(/_/g, '-')}`, title: n.title })),
        gap: l.gap,
      }));
      const body = lessons.map((l) => [`${l.n}. ${l.title}${l.line ? `: you will be able to ${l.line}` : ''}`, ...l.sections.map((s) => `   - ${s.id} | ${s.title}`), ...l.notes.map((n) => `   - ${n.id} | note: ${n.title}`), ...(l.gap ? [`   Gap: ${l.gap}`] : [])].join('\n')).join('\n');
      const text = fenced({ source: `the course ${c.name}`, id: c.id, title: c.name, address: `${origin()}/learn/${c.id}`, edition: editionOf(), text: body });
      return { content: [{ type: 'text' as const, text }], structuredContent: { topic: c.id, name: c.name, draft: c.draft, lessons } };
    },
  );

  server.registerTool(
    'site_map',
    {
      title: 'List the pages of this site',
      description: 'List the pages that exist on this deployment: address, name and who the page is for. Use to link a visitor to a page. A page that is not built yet is not listed.',
      inputSchema: {},
      outputSchema: { pages: z.array(z.object({ address: z.string(), name: z.string(), for: z.string() })) },
      annotations: { title: 'List the pages of this site', ...READ_ONLY },
    },
    async () => {
      counted('site_map');
      const text = siteMapText();
      if (text == null) return { content: [{ type: 'text' as const, text: 'The list of pages is not available on this deployment.' }], structuredContent: { pages: [] } };
      const o = origin();
      const pages = pagesOn(rowsOf(text), isLiveSite()).map((r: { address: string; name: string; who: string }) => ({ address: `${o}${r.address}`, name: r.name, for: r.who }));
      const body = pages.map((p: { address: string; name: string; for: string }) => `${p.address} | ${p.name} | for ${p.for}`).join('\n');
      return { content: [{ type: 'text' as const, text: fenced({ source: 'the site map', edition: editionOf(), text: body }) }], structuredContent: { pages } };
    },
  );

  server.registerResource(
    'edition',
    'isvara://edition',
    { title: 'Edition', description: 'The edition of the Book and the Agent E2 export this site was built from.', mimeType: 'application/json' },
    async (uri) => {
      counted('edition');
      return { contents: [{ uri: uri.href, mimeType: 'application/json', text: JSON.stringify({ edition: editionOf(), line: editionLine(editionOf()) }, null, 2) }] };
    },
  );
}
