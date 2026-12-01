import type { Metadata } from 'next';
import { Assess } from '@/user-interface/screens/Assess';
import { OG_IMAGE } from '@/site-logic/common/seo';

const TITLE = 'Operations Score self-assessment';
const DESC =
  'Estimate your Operations Score from four peak readings and five questions on how you run the platform, then follow the shortest path through the guide.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/assess' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: '/assess' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

const SITE_URL = 'https://isvara.io';

const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      name: TITLE,
      url: `${SITE_URL}/assess`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      browserRequirements: 'Requires JavaScript',
      description:
        'Four peak readings (CPU ready, memory latency, disk latency, dropped packets) scored on the operations-score curve, plus five practice questions, folded into one estimated Operations Score.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Self-assessment', item: `${SITE_URL}/assess` },
      ],
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(ld)}</script>
      <Assess />
    </>
  );
}
