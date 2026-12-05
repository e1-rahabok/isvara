import { z } from 'zod';
import { ResourceTemplate, type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { after } from 'next/server';
import { recordUse } from '@/site-logic/telemetry/usageLog';
import { field, readExport, searchTerms } from '@/scripts/lib/export-reader.mjs';
import { KNOWLEDGE_NOTE } from '@/site-logic/book-reading/knowledgeFile.mjs';
import { editionOf, origin } from './bookReader';
import { LIMITS, chunk, clip, fenced, field as safe } from './reading.mjs';
import { catalogPage, lookup } from './terms.mjs';

// Agent E2's terms and knowledge files (R-MCP-006). They read only the fields the export's schema names, through the export reader (R-EXPORT-002).

const counted = (tool: string) => {
  try {
    after(() => recordUse('mcp', tool));
  } catch {
    void recordUse('mcp', tool);
  }
};
const READ_ONLY = { readOnlyHint: true, openWorldHint: false, idempotentHint: true, destructiveHint: false } as const;
const TEXT_PART = LIMITS.chunk - 1500;

type Rec = { id: string; title: string; fingerprint: string; sections: { heading: string; text: string }[] };
let loaded: { terms: ReturnType<typeof searchTerms>; records: Rec[] } | null = null;
function data() {
  if (!loaded) {
    const exp = readExport();
    loaded = {
      terms: searchTerms(exp),
      records: (exp.records as Record<string, unknown>[]).map((r) => ({ id: field(r, 'id') as string, title: field(r, 'title') as string, fingerprint: field(r, 'fingerprint') as string, sections: field(r, 'sections') as Rec['sections'] })),
    };
  }
  return loaded;
}

export function registerTermTools(server: McpServer) {
  server.registerTool(
    'lookup_term',
    {
      title: 'Look up a term',
      description: 'Look up a word in Agent E2\'s vocabulary: the glossary entry, the misreadings that name it, the metric names and the catalog rows (threshold, unit, where it applies) that match, each with its knowledge file ID. Read a file with read_knowledge.',
      inputSchema: { word: z.string().min(2).max(80).describe('A term, such as co-stop or CPU ready.') },
      outputSchema: {
        glossary: z.array(z.object({ term: z.string(), meaning: z.string(), also: z.array(z.string()), file: z.string().nullable() })),
        misreadings: z.array(z.object({ file: z.string(), title: z.string(), text: z.string() })),
        metrics: z.array(z.object({ file: z.string(), title: z.string() })),
        catalog: z.array(z.object({ catalog: z.string(), name: z.string(), row: z.record(z.string(), z.unknown()), file: z.string().nullable() })),
      },
      annotations: { title: 'Look up a term', ...READ_ONLY },
    },
    async ({ word }) => {
      counted('lookup_term');
      const r = lookup(data().terms, word);
      const lines = [
        ...r.glossary.map((g: { term: string; meaning: string; file: string | null }) => `Glossary: ${g.term}: ${clip(g.meaning, 300)}${g.file ? ` (file ${g.file})` : ''}`),
        ...r.misreadings.map((m: { file: string; title: string; text: string }) => `Misreading, ${m.title}: ${clip(m.text, 300)} (file ${m.file})`),
        ...r.metrics.map((m: { file: string; title: string }) => `Metric name: ${m.title} (file ${m.file})`),
        ...r.catalog.map((c: { catalog: string; name: string; row: object; file: string | null }) => `Catalog ${c.catalog}, row ${c.name}: ${clip(JSON.stringify(c.row), 400)}${c.file ? ` (file ${c.file})` : ''}`),
      ];
      const text = fenced({ source: `Agent E2's terms for "${safe(word, 60)}"`, edition: editionOf(), text: lines.join('\n') || 'No entry.' });
      return { content: [{ type: 'text' as const, text }], structuredContent: r };
    },
  );

  server.registerTool(
    'read_knowledge',
    {
      title: 'Read a knowledge file',
      description: 'Read one knowledge file of Agent E2 by its ID, as the model reads it. It is written for an AI model, not for people; where the Book explains the same point, read the section with read_section. A long file comes in parts: pass next.',
      inputSchema: {
        id: z.string().min(3).max(200).describe('A knowledge file ID from lookup_term or an Ask answer, such as vsphere/technology/cpu/metrics/virtual-motherboard/co-stop.'),
        next: z.string().max(12).optional().describe('The next value of the previous answer.'),
      },
      outputSchema: { id: z.string(), title: z.string(), fingerprint: z.string(), address: z.string(), note: z.string(), text: z.string(), next: z.string().nullable(), left: z.number() },
      annotations: { title: 'Read a knowledge file', ...READ_ONLY },
    },
    async ({ id, next }) => {
      counted('read_knowledge');
      const rec = data().records.find((r) => r.id === id.trim());
      if (!rec) {
        const close = data().records.filter((r) => r.id.includes(id.trim().split('/').pop() ?? '')).slice(0, 5).map((r) => r.id);
        return { content: [{ type: 'text' as const, text: fenced({ source: 'a knowledge file of Agent E2', edition: editionOf(), text: `No knowledge file "${safe(id)}".${close.length ? ` Close IDs: ${close.join(', ')}.` : ''}` }) }], structuredContent: { id: safe(id), title: '', fingerprint: '', address: '', note: '', text: '', next: null, left: 0 } };
      }
      if (next !== undefined && next !== '' && !/^\d+$/.test(next)) return { content: [{ type: 'text' as const, text: fenced({ source: 'a knowledge file of Agent E2', id: rec.id, title: rec.title, edition: editionOf(), text: `"${safe(next)}" is not a next value. Pass the next value of the previous answer, or leave it out to read from the start.` }) }], structuredContent: { id: rec.id, title: rec.title, fingerprint: rec.fingerprint, address: '', note: KNOWLEDGE_NOTE, text: '', next: null, left: 0 } };
      const whole = rec.sections.map((s) => (s.heading && s.heading !== 'Intro' ? `## ${s.heading}\n\n${s.text}` : s.text)).join('\n\n');
      const c = chunk(whole, next, TEXT_PART);
      const address = `${origin()}/knowledge/${rec.id}`;
      const text = fenced({ source: 'a knowledge file of Agent E2', id: rec.id, title: rec.title, address, edition: editionOf(), text: `${KNOWLEDGE_NOTE}\nFingerprint: ${rec.fingerprint}\n\n${c.part}` }) + (c.next ? `\n[${c.left} characters left. Call again with next="${c.next}".]` : '');
      return { content: [{ type: 'text' as const, text }], structuredContent: { id: rec.id, title: rec.title, fingerprint: rec.fingerprint, address, note: KNOWLEDGE_NOTE, text: c.part, next: c.next, left: c.left } };
    },
  );

  const catalogText = (page: number) => {
    const p = catalogPage(data().terms.catalog, page);
    const lines = p.rows.map((r: { doc: string; row: object }) => `${r.doc} | ${clip(JSON.stringify(r.row), 600)}`);
    const head = `Page ${p.page} of ${p.pages}, ${p.total} rows.${p.page < p.pages ? ` Next: isvara://catalog/${p.page + 1}` : ''}`;
    const text = fenced({ source: 'the catalog of Agent E2', edition: editionOf(), text: `${head}\n${lines.join('\n')}` });
    return text.length > LIMITS.hard ? text.slice(0, LIMITS.hard) : text;
  };
  server.registerResource(
    'catalog',
    'isvara://catalog',
    { title: 'Catalog of Agent E2', description: 'The catalog rows of Agent E2 (thresholds with their units, counters, objects), 40 rows to a page. This is page 1; isvara://catalog/2 is the next.', mimeType: 'text/plain' },
    async (uri) => {
      counted('catalog');
      return { contents: [{ uri: uri.href, mimeType: 'text/plain', text: catalogText(1) }] };
    },
  );
  server.registerResource(
    'catalog-page',
    new ResourceTemplate('isvara://catalog/{page}', { list: undefined }),
    { title: 'Catalog of Agent E2, one page', description: 'One page of the catalog rows, 40 rows to a page, such as isvara://catalog/2.', mimeType: 'text/plain' },
    async (uri, { page }) => {
      counted('catalog');
      return { contents: [{ uri: uri.href, mimeType: 'text/plain', text: catalogText(Number(Array.isArray(page) ? page[0] : page)) }] };
    },
  );
}
