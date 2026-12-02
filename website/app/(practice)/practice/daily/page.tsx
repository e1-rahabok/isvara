import type { Metadata } from 'next';
import { readExport, field } from '@/scripts/lib/export-reader.mjs';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { dailyPool, dayDate, questionOfDay, utcDay } from '@/site-logic/practice/dailyQuestion.mjs';
import { parseQuestion } from '@/site-logic/practice/questions.mjs';
import { DailyQuestion } from '@/user-interface/screens/DailyQuestion';

const TITLE = 'Daily question';
const DESC = 'One question about running a private cloud, the same for every visitor each day, with the share of visitors who got it right.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/practice/daily' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: '/practice/daily' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

// A page for the UTC day it is asked on (R-PRACTICE-006): the question follows from the day alone.
export const dynamic = 'force-dynamic';

export default function Daily() {
  const day = utcDay();
  const exp = readExport();
  // DAILY_QUESTION_ID fixes the question for the page test, which must also ask a question with several right options. It is set nowhere else, and it is ignored on the production deployment.
  const pinned = process.env.VERCEL_ENV === 'production' ? undefined : process.env.DAILY_QUESTION_ID;
  const pool = dailyPool(exp.questions);
  const rec = (pinned && pool.find((r: { id: string }) => r.id === pinned)) || questionOfDay(pool, day);
  const q = parseQuestion(rec.text);
  const file = rec.knowledge[0]?.id as string | undefined;
  const title = file ? ((exp.records as Record<string, unknown>[]).find((r) => field(r, 'id') === file) as Record<string, unknown> | undefined) : undefined;
  return (
    <DailyQuestion
      day={day}
      date={dayDate(day)}
      q={{ id: rec.id, scenario: q.scenario, options: q.options, answers: q.answers, explanation: q.explanation, file: file ?? null, fileTitle: title ? (field(title, 'title') as string) : null }}
    />
  );
}
