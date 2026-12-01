import fs from 'node:fs';
import path from 'node:path';
import manifest from '@/book/books.json';

type Book = { id: string; title: string; altitude: string; byline: string; file: string; words: number };

// Strip image tags and the Word-generated table-of-contents link lines; collapse blank runs.
// Images are not sent to a text model, and the TOC links are noise that waste tokens.
function clean(md: string): string {
  return md
    .replace(/\r/g, '') // some source lines end CR CR LF; strip all CR so blank-line collapse works
    .replace(/<img[^>]*>/g, '')
    .replace(/^\[.*\]\(#.*\)$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

let cached: string | null = null;

// Assemble the full knowledge base once per server instance. Stable across requests, which
// lets the model provider cache the prefix (implicit context caching) and keeps cost down.
export function loadBooksContext(): string {
  if (cached) return cached;
  const parts: string[] = [];
  for (const b of manifest as Book[]) {
    const abs = path.join(process.cwd(), b.file);
    const md = clean(fs.readFileSync(abs, 'utf-8'));
    parts.push(
      `===== BOOK: ${b.title} (altitude: ${b.altitude}) =====\n` +
        `By ${b.byline}.\n\n${md}`,
    );
  }
  const full = parts.join('\n\n\n');
  // LOCAL_CONTEXT_CHARS slices the assembled context so a small local model window (see
  // USE_LOCAL in site-logic/answering/model.ts) does not overflow. Leave unset for full-context Gateway runs.
  const cap = Number(process.env.LOCAL_CONTEXT_CHARS);
  cached = Number.isFinite(cap) && cap > 0 ? full.slice(0, cap) : full;
  return cached;
}

// Warm the cache at module load so the assembly cost is paid during cold-start init, not on the
// first user request. Best-effort: any fs error is swallowed and retried lazily on first call.
try {
  loadBooksContext();
} catch {
  /* ignore — loadBooksContext() will retry on first request */
}
