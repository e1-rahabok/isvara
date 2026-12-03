import type { Metadata } from 'next';
import { WeekQuiz } from '@/user-interface/practice/WeekQuiz';
import type { QuizQuestion } from '@/user-interface/practice/Quiz';
import { buildPool } from '@/site-logic/practice/quizPool.mjs';
import { publishable } from '@/site-logic/practice/quizData.mjs';
import { QUOTES } from '@/site-logic/practice/quotes';
import { OG_IMAGE } from '@/site-logic/common/seo';

const TITLE = 'Quiz of the week: five questions';
const DESC = 'Five multiple-choice questions on running a private cloud, the same for every visitor each week, with a score to share.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/practice/week' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: '/practice/week' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

// The questions come from the same pool as the quiz (R-PRACTICE-009). The page is built once; the browser picks the five from the week alone (R-PRACTICE-008).
function pool(): QuizQuestion[] {
  return publishable(buildPool()).map((q: Record<string, unknown> & QuizQuestion) => ({
    id: q.id, topic: q.topic, lens: q.lens, title: q.title, scenario: q.scenario, options: q.options, answers: q.answers, explanation: q.explanation,
    knowledge: (q.knowledge as { id: string; title: string }[]).map((k) => ({ id: k.id, title: k.title })),
  }));
}

export default function Page() {
  return <WeekQuiz pool={pool()} topics={QUOTES.map((q) => q.topic)} quote={QUOTES.map((q) => ({ subject: q.subject }))} />;
}
