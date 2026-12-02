import type { Metadata } from 'next';
import { Mastery } from '@/user-interface/practice/Mastery';
import pool from '@/site-logic/practice/quiz-pool.json';
import { OG_IMAGE } from '@/site-logic/common/seo';

const TITLE = 'Mastery map: your strong and weak lenses';
const DESC = 'A grid of topics against four lenses, filled in from the quiz questions you answer. It shows which part of a topic to study next.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/practice/mastery' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: '/practice/mastery' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

const counts = new Map<string, number>();
for (const q of pool.questions) for (const t of q.topics) counts.set(t, (counts.get(t) ?? 0) + 1);
const topics = [...counts].sort((a, b) => b[1] - a[1]).map(([id]) => ({ id }));

export default function Page() {
  return <Mastery topics={topics} />;
}
