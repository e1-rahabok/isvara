import { searchAnswer } from '@/site-logic/book-reading/search';

// Node runtime: the search corpus is parsed from the book Markdown on disk (via site-logic/book-reading/search).
export const runtime = 'nodejs';

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  // Guard the length of what is read at all; the search itself cuts a query at 200 characters and says so (R-SEARCH-001), and a
  // regular expression is cut and checked in searchEngine.mjs (R-CONTENT-013).
  const q = (params.get('q') ?? '').slice(0, 2000);
  const regex = params.get('re') === '1';
  try {
    return Response.json(
      searchAnswer(q, 12, regex),
      // Results are a pure function of the book corpus (they only change on a content deploy), so
      // cache aggressively at the edge; Vercel scopes the CDN cache per deployment.
      { headers: { 'cache-control': 'public, s-maxage=86400, stale-while-revalidate=604800' } },
    );
  } catch (e) {
    console.error('search route error', e);
    return Response.json({ results: [] });
  }
}
