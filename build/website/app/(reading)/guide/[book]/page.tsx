import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import books from '@/book/books.json';
import { pagesForBook } from '@/site-logic/book-reading/bookPages';
import { Guide } from '@/user-interface/screens/Guide';
import { OG_IMAGE } from '@/site-logic/common/seo';

type Book = { id: string; title: string; altitude: string };
const SITE_URL = 'https://isvara.io';

// Per-book search metadata. Written here rather than reusing the reader's DESCRIPTIONS
// (app/(reading)/read/[slug]/[page]/page.tsx), which run past the 160-character description bound. Titles
// carry the Part's subject, not the bare "Part N", and stay clear of the chapter-page titles.
// Bounds (CLAUDE.md): title >= 15 characters with the ' · Isvara' suffix, description 25-160.
const META: Record<string, { title: string; description: string }> = {
  'exec-summary': {
    title: 'Executive Summary: private cloud operations',
    description:
      'The Executive Summary of the Isvara guide, for IT leaders: what good private-cloud operations looks like, SLAs and the operations score, in one sitting.',
  },
  'part-1': {
    title: 'Part 1: Concepts of private-cloud operations',
    description:
      'Part 1, Concepts: the pillars of IT operations management for a private cloud on VMware Cloud Foundation, and a paradigm that corrects old best practice.',
  },
  'part-2': {
    title: 'Part 2: Consumption, dashboards and alerts',
    description:
      'Part 2, Consumption: the dashboards, alerts and reports that put the concepts to work on VMware Cloud Foundation and vSphere, for each persona.',
  },
  'part-3': {
    title: 'Part 3: Counters, the vSphere metrics',
    description:
      'Part 3, Counters: the vSphere performance metrics across the consumer and provider realms, with the SLI thresholds and the operations score.',
  },
  'part-4': {
    title: 'Part 4: Miscellaneous, metrics and terms',
    description:
      'Part 4, Miscellaneous: super metrics, automation and the terms of the trade, for building your own private-cloud metrics and views.',
  },
};

const findBook = (id: string) => (books as Book[]).find((b) => b.id === id);
// Named as the home page's Book JSON-LD names them ("Part 1: Concepts").
const nameOf = (b: Book) => (b.id === 'exec-summary' ? b.title : `${b.title}: ${b.altitude}`);

// One overview per book, prerendered; any other id 404s.
export const dynamicParams = false;

export function generateStaticParams() {
  return (books as { id: string }[]).map((b) => ({ book: b.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ book: string }> }): Promise<Metadata> {
  const { book } = await params;
  const b = findBook(book);
  if (!b) return {};
  const m = META[book] ?? {
    title: `${nameOf(b)}, guide overview`,
    description: `${nameOf(b)} of the Isvara private-cloud field guide: an overview of the Part and its chapters.`,
  };
  const url = `/guide/${book}`;
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: url },
    openGraph: { images: OG_IMAGE, type: 'website', title: `${m.title} · Isvara`, url },
    twitter: { card: 'summary_large_image', title: `${m.title} · Isvara`, description: m.description },
  };
}

export default async function Page({ params }: { params: Promise<{ book: string }> }) {
  const { book } = await params;
  const b = findBook(book);
  if (!b) notFound();
  const url = `${SITE_URL}/guide/${book}`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'The guide', item: `${SITE_URL}/guide` },
          { '@type': 'ListItem', position: 3, name: nameOf(b), item: url },
        ],
      },
      {
        '@type': 'CollectionPage',
        name: META[book]?.title ?? nameOf(b),
        url,
        description: META[book]?.description,
        inLanguage: 'en-GB',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        // The field guide itself, declared as a Book in the home page's graph.
        about: { '@id': `${SITE_URL}/#guide` },
        // The chapter pages this overview lists, from the same page manifest the reader uses.
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: pagesForBook(book).map((pg, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: pg.title,
            url: `${SITE_URL}/read/${book}/${pg.slug}`,
          })),
        },
      },
    ],
  };
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(ld)}</script>
      <Guide book={book} />
    </>
  );
}
