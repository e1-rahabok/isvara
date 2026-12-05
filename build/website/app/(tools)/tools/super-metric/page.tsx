import SuperMetric from '@/user-interface/tools/SuperMetric';

// The calculator is the Signal layout (user-interface/tools/SuperMetric) over the maths in site-logic/calculators/superMetric.ts.
// Its title, description and canonical live in the sibling layout.tsx; the structured data is here.
const SITE_URL = 'https://isvara.io';
const appLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      name: 'Super Metric Builder',
      url: `${SITE_URL}/tools/super-metric`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      browserRequirements: 'Requires JavaScript',
      description:
        'Compose a VCF Operations super metric and get the exact copy-paste syntax: the depth and breadth patterns the guide uses to implement its KPIs, with a function, a metric and a scope.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
        { '@type': 'ListItem', position: 3, name: 'Super Metric Builder', item: `${SITE_URL}/tools/super-metric` },
      ],
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(appLd)}</script>
      <SuperMetric />
    </>
  );
}
