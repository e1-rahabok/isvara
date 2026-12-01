import ClusterKpi from '@/user-interface/tools/ClusterKpi';

// The calculator is the Signal layout (user-interface/tools/ClusterKpi) over the maths in site-logic/calculators/clusterKpi.ts.
// Its title, description and canonical live in the sibling layout.tsx; the structured data is here.
const SITE_URL = 'https://isvara.io';
const appLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      name: 'Cluster KPI Simulator',
      url: `${SITE_URL}/tools/cluster-kpi`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      browserRequirements: 'Requires JavaScript',
      description:
        'Quantify a vSphere cluster’s performance the guide’s way: depth and breadth signals combined with progressive weightage (a single red weighs as much as eight greens) into one 0-100 KPI.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
        { '@type': 'ListItem', position: 3, name: 'Cluster KPI', item: `${SITE_URL}/tools/cluster-kpi` },
      ],
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(appLd)}</script>
      <ClusterKpi />
    </>
  );
}
