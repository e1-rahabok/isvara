import type { Metadata } from 'next';
import { Quiz, type QuizQuestion } from '@/user-interface/practice/Quiz';
import { readExport, field } from '@/scripts/lib/export-reader.mjs';
import { parseQuestion, quizSelection } from '@/site-logic/practice/questions.mjs';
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

// Built from Agent E2's export alone (R-PRACTICE-009, R-CONTENT-026): the short Level 4 questions that cite a knowledge file and have no attachment, each word for word.
function pool(): QuizQuestion[] {
  const ex = readExport();
  const titles = new Map((ex.records as Record<string, unknown>[]).map((r) => [field(r, 'id') as string, field(r, 'title') as string]));
  return quizSelection(ex.questions).map((r: Record<string, unknown>) => {
    const p = parseQuestion(field(r, 'text') as string);
    const files = field(r, 'knowledge') as { id: string }[];
    return { id: field(r, 'id') as string, topics: [], title: p.title, scenario: p.scenario, options: p.options, answers: p.answers, explanation: p.explanation, knowledge: files.map((k) => ({ id: k.id, title: titles.get(k.id) ?? k.id })) };
  });
}

export default function Page() {
  return <Quiz pool={pool()} />;
}
