import type { Metadata } from 'next';
import { HealthCheck } from '@/user-interface/screens/HealthCheck';
import { OG_IMAGE } from '@/site-logic/common/seo';

const TITLE = 'Estate health check';
const DESC =
  'Check every cluster in an RVTools export (.xlsx, .xls or .csv) against the guide: findings ranked worst first, downloadable. Read in your browser.';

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
      description:
        'Load an RVTools export (.xlsx, .xls or its per-tab .csv files): every cluster is checked against the guide’s rules for memory pressure, overcommit, VM size, datastores, snapshots, HA, VMware Tools and limits, with findings ranked worst first and downloadable as a workbook, CSV or PDF. A per-VM export of the four contention counters is scored on the Operations Score. Files are read in the browser and never uploaded.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Health check', item: `${SITE_URL}/health-check` },
      ],
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(ld)}</script>
      <HealthCheck />
    </>
  );
}
