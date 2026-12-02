import { Dial } from '@/user-interface/screens/Dial';

// The dial is the design's own screen over site-logic/calculators/opsScore.ts (the one curve Ask and the MCP server share).
// Its title, description and canonical live in the sibling layout.tsx; the structured data is here.
const SITE_URL = 'https://isvara.io';
const appLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      name: 'Operations Score',
      url: `${SITE_URL}/tools/ops-score`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      browserRequirements: 'Requires JavaScript',
      description:
        'Score a measured private-cloud signal against the book service-level indicators: CPU ready time, memory latency, disk latency and transmit-dropped packets, on the four-band 0-100 operations scale.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
        { '@type': 'ListItem', position: 3, name: 'Operations Score', item: `${SITE_URL}/tools/ops-score` },
      ],
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(appLd)}</script>
      <Dial />
    </>
  );
}
