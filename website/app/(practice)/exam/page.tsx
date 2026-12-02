import type { Metadata } from 'next';
import { Exam, type ExamModel } from '@/user-interface/practice/Exam';
import exam from '@/site-logic/practice/exam.json';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { viewOfSection } from '@/site-logic/book-reading/bookMap.mjs';
import { viewData } from '@/site-logic/book-reading/learnData';

const TITLE = 'The isvara.io exam';
const DESC = 'Ten short multiple-choice questions on how a private cloud works. A wrong answer loses marks, a skipped one scores 0, and every answer shows its reasoning.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/exam' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: '/exam' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

// The page is built from the exam data file and the Book's indexes alone (R-EXAM-007). The fingerprints stay on the server.
const model: ExamModel = {
  set: exam.set,
  mark: exam.mark,
  penalty: exam.penalty,
  questions: exam.questions.map((q) => ({
    id: q.id,
    text: q.text,
    correct: q.correct,
    options: q.options,
    book: q.sources.book.map((s) => {
      const v = viewOfSection(viewData, s);
      return { href: v.href, label: v.heading };
    }),
    files: q.sources.files.map((f) => ({ href: `/knowledge/${f.id}`, label: f.label })),
  })),
};

export default function Page() {
  return <Exam model={model} />;
}
