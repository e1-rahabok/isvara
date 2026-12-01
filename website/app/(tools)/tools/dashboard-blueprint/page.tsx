import DashboardBlueprint from '@/user-interface/tools/DashboardBlueprint';

// The calculator is the Signal layout (user-interface/tools/DashboardBlueprint) over the maths in site-logic/calculators/dashboardBlueprint.ts.
// Its title, description and canonical live in the sibling layout.tsx; the structured data is here.
const SITE_URL = 'https://isvara.io';
const appLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      name: 'Dashboard Blueprint',
      url: `${SITE_URL}/tools/dashboard-blueprint`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      browserRequirements: 'Requires JavaScript',
      description:
        'Pick a persona and get the guide’s recommended VCF Operations dashboard set: the dashboards, widgets, design rules, alerts and reports, with citations into the book and the official Broadcom docs.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
        { '@type': 'ListItem', position: 3, name: 'Dashboard Blueprint', item: `${SITE_URL}/tools/dashboard-blueprint` },
      ],
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(appLd)}</script>
      <DashboardBlueprint />
    </>
  );
}
