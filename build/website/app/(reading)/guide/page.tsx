import type { Metadata } from 'next';
import books from '@/book/books.json';
import { GuideHome } from '@/user-interface/screens/GuideHome';
import { OG_IMAGE } from '@/site-logic/common/seo';

const TITLE = 'The private-cloud field guide';
const DESC =
  'The private-cloud field guide for VMware Cloud Foundation and vSphere: a map of how its ideas connect, then every chapter of the Book.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  // The Guide page: the map, then every chapter. (It used to render Part 1's overview and named
  // /guide/part-1 as its canonical; now it is a page of its own, in the sitemap. /map redirects here.)
  alternates: { canonical: '/guide' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: '/guide' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

const SITE_URL = 'https://isvara.io';
type Book = { id: string; title: string; altitude: string };
// Named as the home page's Book JSON-LD names them ("Part 1: Concepts").
const nameOf = (b: Book) => (b.id === 'exec-summary' ? b.title : `${b.title}: ${b.altitude}`);

const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'The guide', item: `${SITE_URL}/guide` },
      ],
    },
    {
      '@type': 'CollectionPage',
      name: TITLE,
      url: `${SITE_URL}/guide`,
      description: DESC,
      inLanguage: 'en-GB',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      // The field guide itself, declared as a Book (with this URL) in the home page's graph.
      about: { '@id': `${SITE_URL}/#guide` },
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: (books as Book[]).map((b, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: nameOf(b),
          url: `${SITE_URL}/guide/${b.id}`,
        })),
      },
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(ld)}</script>
      <GuideHome />
    </>
  );
}
