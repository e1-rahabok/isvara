import SlaBuilder from '@/user-interface/tools/SlaBuilder';

// The calculator is the Signal layout (user-interface/tools/SlaBuilder) over the maths in site-logic/calculators/slaBuilder.ts.
// Its title, description and canonical live in the sibling layout.tsx; the structured data is here.
const SITE_URL = 'https://isvara.io';
const appLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      name: 'SLA Builder',
      url: `${SITE_URL}/tools/sla-builder`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      browserRequirements: 'Requires JavaScript',
      description:
        'Define good, then write it down: build a private-cloud SLA the guide’s way - service tiers differentiated by price, overcommit and nines over one shared set of service-level indicators - and export the document as Markdown.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
        { '@type': 'ListItem', position: 3, name: 'SLA Builder', item: `${SITE_URL}/tools/sla-builder` },
      ],
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(appLd)}</script>
      <SlaBuilder />
    </>
  );
}
