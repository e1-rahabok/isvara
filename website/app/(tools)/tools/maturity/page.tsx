import Maturity from '@/user-interface/tools/Maturity';

// The calculator is the Signal layout (user-interface/tools/Maturity) over the maths in site-logic/calculators/maturity.ts.
// Its title, description and canonical live in the sibling layout.tsx; the structured data is here.
const SITE_URL = 'https://isvara.io';
const appLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      name: 'Operations Maturity Assessment',
      url: `${SITE_URL}/tools/maturity`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      browserRequirements: 'Requires JavaScript',
      description:
        'Score your private-cloud operations across the guide’s five SP5 areas (Policy, People, Process, Pillar, Platform) and read where you sit on its journey from complaint-based to SLA-based operations.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
        { '@type': 'ListItem', position: 3, name: 'Maturity Assessment', item: `${SITE_URL}/tools/maturity` },
      ],
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(appLd)}</script>
      <Maturity />
    </>
  );
}
