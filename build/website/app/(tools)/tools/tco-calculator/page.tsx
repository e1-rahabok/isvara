import TcoCalculator from '@/user-interface/tools/TcoCalculator';

// The calculator is the Signal layout (user-interface/tools/TcoCalculator) over the maths in site-logic/calculators/capacityPlanner.ts.
// Its title, description and canonical live in the sibling layout.tsx; the structured data is here.
const SITE_URL = 'https://isvara.io';
const appLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      name: 'TCO Calculator',
      url: `${SITE_URL}/tools/tco-calculator`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      browserRequirements: 'Requires JavaScript',
      description:
        'What a VM costs in your private cloud, in each class of service, and how that compares with the public cloud, in six steps.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
        { '@type': 'ListItem', position: 3, name: 'TCO Calculator', item: `${SITE_URL}/tools/tco-calculator` },
      ],
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(appLd)}</script>
      <TcoCalculator />
    </>
  );
}
