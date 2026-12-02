import { z } from 'zod';
import { ResourceTemplate, type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { after } from 'next/server';
import { recordUse } from '@/site-logic/telemetry/usageLog';
import { bookIds, editionOf, outline, readSection, searchTool, sectionAnswer, type SearchKind } from './bookReader';
import { fenced, LIMITS } from './reading.mjs';
import { origin } from './bookReader';

// The read tools and the outline resource of the MCP server (R-MCP-002 to R-MCP-004, R-MCP-009, R-MCP-011). They cost no model and keep nothing:
// the only write is the count of calls per tool name that the admin digest shows (R-MCP-001).

const counted = (tool: string) => {
  try {
    after(() => recordUse('mcp', tool));
  } catch {
    void recordUse('mcp', tool);
  }
};

const READ_ONLY = { readOnlyHint: true, openWorldHint: false, idempotentHint: true, destructiveHint: false } as const;

export function registerReadTools(server: McpServer) {
  server.registerTool(
    'search_book',
    {
      title: 'Search the Book',
      description:
        'Search the Book, its technical notes, figures and Agent E2\'s terms (glossary, misreadings, metric names) with the same search as the site. ' +
        'Returns at most 10 results, each with its kind, title, section ID, a snippet and its address. Use first, then read_section on an ID.',
      inputSchema: {
        query: z.string().min(2).max(200).describe('Words to look for, in the reader\'s own wording, or a pattern when regex is true.'),
        kind: z.enum(['section', 'note', 'figure', 'term', 'misreading', 'metric']).optional().describe('Keep only this kind of result.'),
        regex: z.boolean().optional().describe('Read the query as a regular expression (at most 200 characters, no back-references). Default false.'),
      },
      outputSchema: {
        results: z.array(z.object({ kind: z.string(), title: z.string(), id: z.string(), snippet: z.string(), address: z.string(), image: z.string().optional() })),
        more: z.number().describe('How many more results the search found beyond the ones listed.'),
      },
      annotations: { title: 'Search the Book', ...READ_ONLY },
    },
    async ({ query, kind, regex }) => {
      counted('search_book');
      const r = searchTool(query, kind as SearchKind | undefined, regex ?? false);
      const ed = editionOf();
      if (r.refused) return { content: [{ type: 'text' as const, text: `The pattern is refused: ${r.refused}` }], structuredContent: { results: [], more: 0 } };
      const lines = r.hits.map((h, i) => `${i + 1}. [${h.kind}] ${h.title}\n   ID: ${h.id}\n   ${h.snippet}\n   ${h.address}${h.image ? `\n   Image: ${h.image}` : ''}`);
      const text = fenced({ source: `a search of the Book for "${query.replace(/\s+/g, ' ').slice(0, 80)}"`, address: null, edition: ed, text: (lines.join('\n') || 'No result.') + (r.more ? `\n${r.more} more results.` : '') });
      return { content: [{ type: 'text' as const, text }], structuredContent: { results: r.hits, more: r.more } };
    },
  );

  server.registerTool(
    'read_section',
    {
      title: 'Read a section, note or figure',
      description:
        'Read one section of the Book, one technical note (notes/<note>) or one figure (<section ID>/figure-<n>) by its ID, as the Book has it. ' +
        'Returns the text with its address, path, neighbouring sections and the notes that deepen it. A long text comes in parts: pass next to continue.',
      inputSchema: {
        id: z.string().min(1).max(200).describe('A section ID such as part-3/cpu#co-stop, a note ID such as notes/vm-cpu-sizing-best-practices, or a figure ID.'),
        next: z.string().max(12).optional().describe('The next value of the previous answer, to read the following part.'),
      },
      outputSchema: {
        id: z.string(), title: z.string(), path: z.array(z.string()), address: z.string(), text: z.string(),
        next: z.string().nullable(), left: z.number(), previous: z.string().nullable(), following: z.string().nullable(),
        notes: z.array(z.object({ id: z.string(), title: z.string() })), closest: z.array(z.string()).optional(),
      },
      annotations: { title: 'Read a section, note or figure', ...READ_ONLY },
    },
    async ({ id, next }) => {
      counted('read_section');
      const r = readSection(id, next);
      const content: ({ type: 'text'; text: string } | { type: 'image'; data: string; mimeType: string } | { type: 'resource_link'; uri: string; name: string })[] = [{ type: 'text', text: sectionAnswer(r) }];
      if (r.image?.data && r.image.mimeType) content.push({ type: 'image', data: r.image.data, mimeType: r.image.mimeType });
      if (r.ok) content.push({ type: 'resource_link', uri: r.address, name: r.title });
      const { image: _image, kind: _kind, ok: _ok, ...structured } = r;
      void _image; void _kind; void _ok;
      return { content, structuredContent: structured };
    },
  );

  server.registerResource(
    'book',
    new ResourceTemplate('isvara://book/{id}', {
      list: async () => ({
        resources: bookIds().map((id) => ({ uri: `isvara://book/${id}`, name: `Outline of ${id}`, description: 'The Part\'s sections with their IDs and word counts. Read a section with read_section.', mimeType: 'text/plain' })),
      }),
    }),
    {
      title: 'Outline of a Part',
      description: `The outline of one Part: each section's ID, title and word count. Ids: ${bookIds().join(', ')}. Read the text with read_section.`,
      mimeType: 'text/plain',
    },
    async (uri, { id }) => {
      counted('book');
      const o = outline(String(id));
      if (!o) return { contents: [{ uri: uri.href, text: `Unknown book id "${String(id)}". Valid ids: ${bookIds().join(', ')}.` }] };
      let text = fenced({ source: `the outline of ${o.title}`, address: `${origin()}/guide/${String(id)}`, edition: editionOf(String(id)), text: o.lines.join('\n') });
      if (text.length > LIMITS.hard) text = text.slice(0, LIMITS.hard);
      return { contents: [{ uri: uri.href, mimeType: 'text/plain', text }] };
    },
  );
}
