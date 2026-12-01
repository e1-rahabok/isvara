import { redirect, notFound } from 'next/navigation';
import books from '@/book/books.json';
import { pagesForBook } from '@/site-logic/book-reading/chapterIndex';

type Book = { id: string };

// Only the known Part slugs (from books.json) are valid; anything else 404s statically.
export const dynamicParams = false;

// The book's bare URL redirects to its first chapter page. An old /read/<slug>#anchor deep-link
// keeps its fragment across the redirect; the destination page's HashResolver then forwards it to
// the chapter that actually contains the anchor.
export function generateStaticParams() {
  return (books as Book[]).map((b) => ({ slug: b.id }));
}

export default async function BookIndex({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pages = pagesForBook(slug);
  if (!pages.length) notFound();
  redirect(`/read/${slug}/${pages[0].slug}`);
}
