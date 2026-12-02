import type { Metadata } from 'next';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { entries } from '@/site-logic/weekly-changes/whatsNew';
import { SitePage } from '@/user-interface/screens/SitePage';
import { WhatsNewWeek } from '@/user-interface/screens/WhatsNewWeek';

const TITLE = "What's New on Isvara";
const DESC = 'One entry for each week: the pages of the Book that were added, changed or corrected, and what changed on the site.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/whats-new' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: '/whats-new' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

export default function Page() {
  const list = entries();
  return (
    <SitePage kicker="Each week" title="What's New" intro="Every week brings new pages of the Book, changes to the site and corrections of mistakes in the Book. The newest week comes first.">
      {list.map((e) => <WhatsNewWeek key={e.week} e={e} />)}
    </SitePage>
  );
}
