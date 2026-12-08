import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Lesson } from '@/user-interface/learn/Course';
import { courseModel, courseTopics } from '@/site-logic/book-reading/learnModels';
import { readWording as wording } from '@/site-logic/wording/server';
import { OG_IMAGE } from '@/site-logic/common/seo';

// One lesson of a course, a page of its own so that no page carries a whole course (R-CONTENT-010, R-PERF-001). A lesson that names
// no section of the Book shows its gap.
export const dynamicParams = false;
export const generateStaticParams = () =>
  courseTopics().flatMap((topic) => (courseModel(topic)?.lessons ?? []).map((l) => ({ topic, n: String(l.n) })));

export async function generateMetadata({ params }: { params: Promise<{ topic: string; n: string }> }): Promise<Metadata> {
  const { topic, n } = await params;
  const c = courseModel(topic);
  const l = c?.lessons.find((x) => String(x.n) === n);
  if (!c || !l) return {};
  const course = c.name;
  const lessonTitle = l.title;
  const line = l.line ?? '';
  const title = wording('learn-lesson', 'browser-title', { title: lessonTitle, course });
  const description = l.line ? wording('learn-lesson', 'description-with-line', { line }) : wording('learn-lesson', 'description-plain', { course, title: lessonTitle });
  const url = `/learn/${topic}/lessons/${l.n}`;
  return {
    title,
    description: description.slice(0, 300),
    alternates: { canonical: url },
    ...(c.unreviewed ? { robots: { index: false, follow: true } } : {}),
    openGraph: { images: OG_IMAGE, type: 'article', title: `${title} · Isvara`, description, url },
    twitter: { card: 'summary_large_image', title: `${title} · Isvara`, description },
  };
}

export default async function Page({ params }: { params: Promise<{ topic: string; n: string }> }) {
  const { topic, n } = await params;
  const c = courseModel(topic);
  const num = Number(n);
  if (!c || !c.lessons.some((l) => l.n === num)) notFound();
  return <Lesson c={c} topic={topic} n={num} />;
}
