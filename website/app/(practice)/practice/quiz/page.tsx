import type { Metadata } from 'next';
import { Quiz, type QuizQuestion } from '@/user-interface/practice/Quiz';
import { buildPool, readChecks } from '@/site-logic/practice/quizPool.mjs';
import { publishable } from '@/site-logic/practice/quizData.mjs';
import { OG_IMAGE } from '@/site-logic/common/seo';

const TITLE = 'Quiz: ten questions at a time';
const DESC = 'Short rounds of multiple-choice questions on running a private cloud: tick every option that applies, then read why each is right or wrong.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/practice/quiz' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: '/practice/quiz' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

// Built from Agent E2's export alone (R-PRACTICE-009, R-CONTENT-026): the short Level 4 questions that cite a knowledge file and have no attachment, each word for word, each with the
// topic and lens of its main knowledge id. A question the judge rejected is left out (R-PRACTICE-003); `npm run check:quiz` fails the build on a question never judged.
function pool(): QuizQuestion[] {
  const checks = readChecks();
  return publishable(buildPool(), checks).map((q: Record<string, unknown> & QuizQuestion) => ({
    id: q.id, topic: q.topic, lens: q.lens, title: q.title, scenario: q.scenario, options: q.options, answers: q.answers, explanation: q.explanation,
    knowledge: (q.knowledge as { id: string; title: string }[]).map((k) => ({ id: k.id, title: k.title })),
  }));
}

export default function Page() {
  return <Quiz pool={pool()} />;
}
