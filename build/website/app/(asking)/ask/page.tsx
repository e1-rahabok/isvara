import type { Metadata } from 'next';
import { Ask } from '@/user-interface/screens/Ask';
import { OG_IMAGE } from '@/site-logic/common/seo';
import Link from '@/user-interface/frame/PageLink';
import { pageBuilt } from '@/site-logic/common/builtPages';
import { WordingProvider } from '@/site-logic/wording/WordingProvider';
import { loadWording } from '@/site-logic/wording/load';
import { readWording as wording } from '@/site-logic/wording/server';

const TITLE = wording('ask', 'browser-title');
const DESC = wording('ask', 'browser-description');

// Its own canonical: without it the route inherits the root layout's canonical ('/') and tells
// search engines this page is a duplicate of the homepage.
export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/ask' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: '/ask' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

const SITE_URL = 'https://isvara.io';

const ld = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: wording('ask', 'breadcrumb-home'), item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: wording('ask', 'breadcrumb-page'), item: `${SITE_URL}/ask` },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(ld)}</script>
      <WordingProvider files={loadWording(['ask'])}>
        <Ask />
      </WordingProvider>
      {pageBuilt('/safety') && (
        <p style={{ margin: '0', padding: '0 clamp(18px,4vw,56px) 28px', textAlign: 'center', fontSize: '15px' }}>
          <Link href="/safety" className="h-text-accent" style={{ color: 'var(--accent)' }}>{wording('ask', 'safety-link')}</Link>
        </p>
      )}
    </>
  );
}
