import { searchBooks } from '@/site-logic/book-reading/search';

// Node runtime: the search corpus is parsed from the book Markdown on disk (via site-logic/book-reading/search).
export const runtime = 'nodejs';

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  // Cap the query length so an oversized string can't drive unbounded server-side scanning.
  const q = (params.get('q') ?? '').slice(0, 200);
  // The regular-expression switch of the search box (R-CONTENT-013): the pattern is checked in searchIndex.mjs (safeRegex).
  const regex = params.get('re') === '1';
  try {
    return Response.json(
      { results: searchBooks(q, 12, regex) },
      // Results are a pure function of the book corpus (they only change on a content deploy), so
      // cache aggressively at the edge; Vercel scopes the CDN cache per deployment.
      { headers: { 'cache-control': 'public, s-maxage=86400, stale-while-revalidate=604800' } },
    );
  } catch (e) {
    console.error('search route error', e);
    return Response.json({ results: [] });
  }
}
