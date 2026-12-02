import type { Metadata } from 'next';
import { Quiz, type QuizQuestion } from '@/user-interface/practice/Quiz';
import pool from '@/site-logic/practice/quiz-pool.json';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { viewOfSection } from '@/site-logic/book-reading/bookMap.mjs';
import { viewData } from '@/site-logic/book-reading/learnData';

const TITLE = 'Quiz: five questions at a time';
const DESC = 'Short rounds of five multiple-choice questions on one topic of running a private cloud, with the correction and the Book section after a wrong answer.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/practice/quiz' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: '/practice/quiz' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

// Built from the pool file and the Book's indexes alone; the fingerprints stay on the server.
const questions: QuizQuestion[] = pool.questions.map((q) => ({
  id: q.id, topics: q.topics, lens: q.lens, text: q.text, correct: q.correct, options: q.options, correction: q.correction,
  book: q.sources.book.map((s) => { const v = viewOfSection(viewData, s); return { href: v.href, label: v.heading }; }),
}));
const counts = new Map<string, number>();
for (const q of pool.questions) for (const t of q.topics) counts.set(t, (counts.get(t) ?? 0) + 1);
const topics = [...counts].sort((a, b) => b[1] - a[1]).map(([id, n]) => ({ id, n }));

export default function Page() {
  return <Quiz pool={questions} topics={topics} />;
}
