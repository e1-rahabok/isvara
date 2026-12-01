import FailoverCapacity from '@/user-interface/tools/FailoverCapacity';

// The calculator is the Signal layout (user-interface/tools/FailoverCapacity) over the maths in site-logic/calculators/failoverCapacity.ts.
// Its title, description and canonical live in the sibling layout.tsx; the structured data is here.
const SITE_URL = 'https://isvara.io';
const appLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      name: 'Failover Capacity Calculator',
      url: `${SITE_URL}/tools/failover-capacity`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      browserRequirements: 'Requires JavaScript',
      description:
        'Can your vSphere cluster lose a host at peak? Model N+1/N+2 failover: admission-control reserve, post-failure headroom and the verdict, per resource.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
        { '@type': 'ListItem', position: 3, name: 'Failover Capacity', item: `${SITE_URL}/tools/failover-capacity` },
      ],
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(appLd)}</script>
      <FailoverCapacity />
    </>
  );
}
