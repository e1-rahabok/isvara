import CostCalculator from '@/user-interface/tools/CostCalculator';

// The calculator is the Signal layout (user-interface/tools/CostCalculator) over the maths in site-logic/calculators/costCalculator.ts.
// Its title, description and canonical live in the sibling layout.tsx; the structured data is here.
const SITE_URL = 'https://isvara.io';
const appLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      name: 'Cost & Price Calculator',
      url: `${SITE_URL}/tools/cost-calculator`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      browserRequirements: 'Requires JavaScript',
      description:
        'Compare public-cloud unit pricing to private sellable capacity, VMs per host, budget per host, and per-class VM prices: the cloud-repatriation business case.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
        { '@type': 'ListItem', position: 3, name: 'Cost & Price Calculator', item: `${SITE_URL}/tools/cost-calculator` },
      ],
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(appLd)}</script>
      <CostCalculator />
    </>
  );
}
