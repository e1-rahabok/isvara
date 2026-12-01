import CapacityPlanner from '@/user-interface/tools/CapacityPlanner';

// The calculator is the Signal layout (user-interface/tools/CapacityPlanner) over the maths in site-logic/calculators/capacityPlanner.ts.
// Its title, description and canonical live in the sibling layout.tsx; the structured data is here.
const SITE_URL = 'https://isvara.io';
const appLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      name: 'Capacity Planner',
      url: `${SITE_URL}/tools/capacity-planner`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      browserRequirements: 'Requires JavaScript',
      description:
        'Model ESXi capacity, size Gold/Silver/Bronze VM classes, set a VM mix, and read planned consumption across the allocation, reservation and utilisation models.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
        { '@type': 'ListItem', position: 3, name: 'Capacity Planner', item: `${SITE_URL}/tools/capacity-planner` },
      ],
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(appLd)}</script>
      <CapacityPlanner />
    </>
  );
}
