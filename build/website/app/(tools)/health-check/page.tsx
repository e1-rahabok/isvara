import type { Metadata } from 'next';
import { HealthCheck } from '@/user-interface/screens/HealthCheck';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { readWording as wording } from '@/site-logic/wording/server';
import { WordingProvider } from '@/site-logic/wording/WordingProvider';
import { loadWording } from '@/site-logic/wording/load';

const TITLE = wording('health-check', 'browser-title');
const DESC = wording('health-check', 'browser-description');

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/health-check' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: '/health-check' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

const SITE_URL = 'https://isvara.io';

const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      name: TITLE,
      url: `${SITE_URL}/health-check`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      browserRequirements: 'Requires JavaScript',
      description: wording('health-check', 'schema-description'),
      isPartOf: { '@id': `${SITE_URL}/#website` },
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: wording('health-check', 'schema-home'), item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: wording('health-check', 'schema-health-check'), item: `${SITE_URL}/health-check` },
      ],
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(ld)}</script>
      <WordingProvider files={loadWording(['health-check', 'common'])}>
        <HealthCheck />
      </WordingProvider>
    </>
  );
}
