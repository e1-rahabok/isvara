import { bookPageAddresses, bookPageHtml } from '@/site-logic/book-reading/bookPageHtml';

// The text of one Book page as HTML, built with the site and served as a file. A visitor who reaches a Book page by a link inside the site
// has no HTML of the page on the screen, because the page's data does not carry the text (R-PERF-002); BookText fetches it from here.
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return bookPageAddresses().map((a) => ({ slug: a.slug, page: a.page.split('/') }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; page: string[] }> }) {
  const { slug, page } = await params;
  const html = bookPageHtml(slug, page.join('/'));
  if (html === null) return new Response('Not found', { status: 404 });
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex' } });
}
