import type { Metadata } from 'next';
import { Fleet } from '@/user-interface/screens/Fleet';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { WordingProvider } from '@/site-logic/wording/WordingProvider';
import { loadWording } from '@/site-logic/wording/load';

const TITLE = 'Fleet Console: every vCenter at once';
const DESC = 'Every vCenter in your RVTools exports in one vSphere-style console, with Isvara\'s guide checks on each cluster. Read in your browser, never uploaded.';

// Reached from the health check; not indexed (the console's own brief) and not in the sitemap.
export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/fleet' },
  robots: { index: false, follow: true },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, description: DESC, url: '/fleet' },
};

export default function Page() {
  return <WordingProvider files={loadWording(['health-check'])}><Fleet /></WordingProvider>;
}
