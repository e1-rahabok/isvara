import type { Metadata } from 'next';
import { Ask } from '@/user-interface/screens/Ask';
import { OG_IMAGE } from '@/site-logic/common/seo';
import Link from '@/user-interface/frame/PageLink';
import { pageBuilt } from '@/site-logic/common/builtPages';

const TITLE = 'Ask, the private-cloud co-pilot';
const DESC =
  'Ask how to run a private cloud on VMware Cloud Foundation and vSphere. It answers from the field guide and cites each section it draws on.';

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
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Ask', item: `${SITE_URL}/ask` },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(ld)}</script>
      <Ask />
      {pageBuilt('/safety') && (
        <p style={{ margin: '0', padding: '0 clamp(18px,4vw,56px) 28px', textAlign: 'center', fontSize: '15px' }}>
          <Link href="/safety" className="h-text-accent" style={{ color: 'var(--accent)' }}>How Ask is kept safe</Link>
        </p>
      )}
    </>
  );
}
