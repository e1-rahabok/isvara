import type { Metadata } from 'next';
import { Mcp } from '@/user-interface/screens/Mcp';
import { OG_IMAGE } from '@/site-logic/common/seo';

export const metadata: Metadata = {
  // "MCP server", not "MCP": with the "%s · Isvara" template the bare acronym renders a 12-char
  // title, under Bing Webmaster's 15-character minimum (its "Title too short" flag).
  title: 'MCP server',
  description:
    'Isvara as an MCP server: ask_isvara for cited answers, ops_score for one signal, and health_check to score live VCF Operations counters, from any MCP client.',
  alternates: { canonical: '/mcp' },
  openGraph: { images: OG_IMAGE, type: 'website', title: 'MCP server · Isvara', url: '/mcp' },
};

const SITE_URL = 'https://isvara.io';

const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'MCP', item: `${SITE_URL}/mcp` },
      ],
    },
    {
      '@type': ['WebAPI', 'SoftwareApplication'],
      name: 'Isvara MCP server',
      url: `${SITE_URL}/mcp`,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Web',
      description:
        'A Model Context Protocol server exposing Isvara’s private-cloud question answering (ask_isvara), the operations score (ops_score) and the estate health check on live VCF Operations counters (health_check), plus the field guide as resources, over Streamable HTTP at /api/mcp.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(ld)}</script>
      <Mcp />
    </>
  );
}
