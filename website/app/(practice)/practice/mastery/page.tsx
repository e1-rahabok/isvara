import type { Metadata } from 'next';
import { Mastery } from '@/user-interface/practice/Mastery';
import { buildPool, readChecks } from '@/site-logic/practice/quizPool.mjs';
import { publishable } from '@/site-logic/practice/quizData.mjs';
import { OG_IMAGE } from '@/site-logic/common/seo';

const TITLE = 'Mastery map: which part to study next';
const DESC = 'Your quiz answers by topic and by lens: how it works, how it is measured, how it fails and how it is managed. Kept only in this browser.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/practice/mastery' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: '/practice/mastery' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

export default function Page() {
  const pool = publishable(buildPool(), readChecks()).map((q: { id: string; topic: string; lens: string | null }) => ({ id: q.id, topic: q.topic, lens: q.lens }));
  return <Mastery pool={pool} />;
}
