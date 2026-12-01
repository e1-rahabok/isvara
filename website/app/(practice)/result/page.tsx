import type { Metadata } from 'next';
import { Result } from '@/user-interface/screens/Assess';
import { OG_IMAGE } from '@/site-logic/common/seo';

const TITLE = 'Your Operations Score';
const DESC =
  'An Operations Score estimate from the self-assessment: the band, the score for each area, the weakest one, and the chapters and tools that lift it.';

// A personal share page: /result?r=<encoded answers> rebuilds one person's card. Every ?r= is a
// different result, so it is kept out of the index (and out of the sitemap); follow stays on so
// the chapter and tool links it carries still pass through. The canonical drops the ?r= query.
export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/result' },
  robots: { index: false, follow: true },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: '/result' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

const SITE_URL = 'https://isvara.io';

const ld = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Self-assessment', item: `${SITE_URL}/assess` },
    { '@type': 'ListItem', position: 3, name: 'Your result', item: `${SITE_URL}/result` },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(ld)}</script>
      <Result />
    </>
  );
}
