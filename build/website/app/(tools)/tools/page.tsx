import type { Metadata } from 'next';
import { TOOL_GROUPS } from '@/user-interface/frame/model';
import { Tools } from '@/user-interface/screens/Tools';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { WordingProvider } from '@/site-logic/wording/WordingProvider';
import { loadWording } from '@/site-logic/wording/load';
import { COUNT_WORDS, toolCardWords } from '@/site-logic/common/toolWords';

const wording = (file: string, entry: string, values?: Record<string, string | number>) => {
  const value = loadWording([file])[file][entry];
  return value.replace(/\{([a-zA-Z][a-zA-Z0-9]*)\}/g, (_m, key: string) => String(values?.[key]));
};
const cardWords = toolCardWords(wording);
const ALL = TOOL_GROUPS.flatMap((g) => g.tools).map(([, title, slug]) => ({ title, desc: cardWords[slug].line, href: `/tools/${slug}` }));

export const metadata: Metadata = {
  // "Private-cloud tools", not "Tools": with the "%s · Isvara" template the bare word renders a
  // 14-char title, under Bing Webmaster's 15-character minimum (its "Title too short" flag).
  title: wording('tools', 'browser-title'),
  description: wording('tools', 'browser-description', { count: COUNT_WORDS[ALL.length] ?? ALL.length }),
  alternates: { canonical: '/tools' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${wording('tools', 'browser-title')} · Isvara`, url: '/tools' },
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
      <WordingProvider files={loadWording(['tools'])}>
        <Tools />
      </WordingProvider>
    </>
  );
}
