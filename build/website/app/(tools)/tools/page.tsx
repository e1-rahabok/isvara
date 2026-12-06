import type { Metadata } from 'next';
import { TOOL_GROUPS } from '@/user-interface/frame/model';
import { Tools } from '@/user-interface/screens/Tools';
import { OG_IMAGE } from '@/site-logic/common/seo';

const COUNT_WORDS: Record<number, string> = { 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Nine', 10: 'Ten' };
const ALL = TOOL_GROUPS.flatMap((g) => g.tools).map(([, , title, desc, , slug]) => ({ title, desc, href: `/tools/${slug}` }));

export const metadata: Metadata = {
  // "Private-cloud tools", not "Tools": with the "%s · Isvara" template the bare word renders a
  // 14-char title, under Bing Webmaster's 15-character minimum (its "Title too short" flag).
  title: 'Private-cloud tools',
  description:
    `${COUNT_WORDS[ALL.length] ?? ALL.length} interactive private-cloud tools grounded in the guide: define good, measure and operate, plan, cost and prove, then diagnose what is still slow.`,
  alternates: { canonical: '/tools' },
  openGraph: { images: OG_IMAGE, type: 'website', title: 'Private-cloud tools · Isvara', url: '/tools' },
};

const SITE_URL = 'https://isvara.io';
// ALL is the same list the page draws (TOOL_GROUPS), so the structured data cannot drift from the cards.

const toolsLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
      ],
    },
    {
      '@type': 'ItemList',
      name: 'Isvara private-cloud tools',
      itemListElement: ALL.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.title, url: `${SITE_URL}${t.href}` })),
    },
    ...ALL.map((t) => ({
      '@type': 'WebApplication',
      name: t.title,
      url: `${SITE_URL}${t.href}`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      browserRequirements: 'Requires JavaScript',
      description: t.desc,
      isPartOf: { '@id': `${SITE_URL}/#website` },
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    })),
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(toolsLd)}</script>
      <Tools />
    </>
  );
}
