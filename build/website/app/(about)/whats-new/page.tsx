import type { Metadata } from 'next';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { readWording as wording } from '@/site-logic/wording/server';
import { entries } from '@/site-logic/weekly-changes/whatsNew';
import { SitePage } from '@/user-interface/screens/SitePage';
import { WhatsNewWeek } from '@/user-interface/screens/WhatsNewWeek';

export function generateMetadata(): Metadata {
  const title = wording('weekly-changes', 'browser-title');
  const description = wording('weekly-changes', 'browser-description');
  return {
    title,
    description,
    alternates: { canonical: '/whats-new' },
    openGraph: { images: OG_IMAGE, type: 'website', title: `${title} · Isvara`, url: '/whats-new' },
    twitter: { card: 'summary_large_image', title: `${title} · Isvara`, description },
  };
}

export default function Page() {
  const list = entries();
  return (
    <SitePage kicker={wording('weekly-changes', 'kicker')} title={wording('weekly-changes', 'heading')} intro={wording('weekly-changes', 'intro')}>
      {list.map((e) => <WhatsNewWeek key={e.week} e={e} />)}
    </SitePage>
  );
}
