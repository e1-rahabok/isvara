import type { Metadata } from 'next';
import { Mcp } from '@/user-interface/screens/Mcp';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { WordingProvider } from '@/site-logic/wording/WordingProvider';
import { loadWording } from '@/site-logic/wording/load';
import { readWording as wording } from '@/site-logic/wording/server';

export const metadata: Metadata = {
  // "MCP server", not "MCP": with the "%s · Isvara" template the bare acronym renders a 12-char
  // title, under Bing Webmaster's 15-character minimum (its "Title too short" flag).
  title: wording('mcp', 'browser-title'),
  description: wording('mcp', 'browser-description'),
  alternates: { canonical: '/mcp' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${wording('mcp', 'browser-title')} · Isvara`, url: '/mcp' },
};

const SITE_URL = 'https://isvara.io';

const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: wording('mcp', 'breadcrumb-home'), item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: wording('mcp', 'breadcrumb-page'), item: `${SITE_URL}/mcp` },
      ],
    },
    {
      '@type': ['WebAPI', 'SoftwareApplication'],
      name: wording('mcp', 'api-name'),
      url: `${SITE_URL}/mcp`,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Web',
      description: wording('mcp', 'api-description'),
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
      <WordingProvider files={loadWording(['mcp'])}>
        <Mcp />
      </WordingProvider>
    </>
  );
}
