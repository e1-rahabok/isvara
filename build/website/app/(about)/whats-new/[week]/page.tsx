import type { Metadata } from 'next';
import Link from '@/user-interface/frame/PageLink';
import { notFound } from 'next/navigation';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { readWording as wording } from '@/site-logic/wording/server';
import { entries, entryOf } from '@/site-logic/weekly-changes/whatsNew';
import { SitePage } from '@/user-interface/screens/SitePage';
import { WhatsNewWeek } from '@/user-interface/screens/WhatsNewWeek';

// One week of What's New. Its address is never reused (R-SITE-003, R-SITE-010).
export const dynamicParams = false;
export function generateStaticParams() {
  return entries().map((e) => ({ week: e.week }));
}

type Props = { params: Promise<{ week: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { week } = await params;
  const e = entryOf(week);
  if (!e) return {};
  const title = wording('weekly-changes-entry', 'browser-title', { title: e.title, week });
  const desc = e.summary.length >= 25 ? e.summary.slice(0, 160) : wording('weekly-changes-entry', 'browser-description-short', { week });
  return {
    title,
    description: desc,
    alternates: { canonical: `/whats-new/${week}` },
    openGraph: { images: OG_IMAGE, type: 'article', title: `${title} · Isvara`, url: `/whats-new/${week}` },
    twitter: { card: 'summary_large_image', title: `${title} · Isvara`, description: desc },
  };
}

export default async function Page({ params }: Props) {
  const { week } = await params;
  const e = entryOf(week);
  if (!e) notFound();
  const number = Number(week.slice(6));
  const year = week.slice(0, 4);
  return (
    <SitePage kicker={wording('weekly-changes-entry', 'kicker', { number, year })} title={e.title}>
      <WhatsNewWeek e={e} onOwnPage />
      <p><Link href="/whats-new">{wording('weekly-changes-entry', 'all-weeks')}</Link></p>
    </SitePage>
  );
}
