import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Course } from '@/user-interface/learn/Course';
import { courseModel, courseTopics } from '@/site-logic/book-reading/learnModels';
import { OG_IMAGE } from '@/site-logic/common/seo';

// A course of the grid (R-CONTENT-010). A course the author has not reviewed is built on the parallel site only, with no mark (R-CONTENT-012, R-CONTENT-018).
export const dynamicParams = false;
export const generateStaticParams = () => courseTopics().map((topic) => ({ topic }));

export async function generateMetadata({ params }: { params: Promise<{ topic: string }> }): Promise<Metadata> {
  const { topic } = await params;
  const c = courseModel(topic);
  if (!c) return {};
  const title = `${c.name}: a course in the private-cloud guide`;
  const description = `${c.name} in lessons: how it works, how it is measured, how its performance and capacity are managed and when it goes wrong, from the Book's own sections.`;
  const url = `/learn/${topic}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    // An unreviewed course is not for search engines until the author has reviewed it (R-CONTENT-012).
    ...(c.unreviewed ? { robots: { index: false, follow: true } } : {}),
    openGraph: { images: OG_IMAGE, type: 'article', title: `${title} · Isvara`, description, url },
    twitter: { card: 'summary_large_image', title: `${title} · Isvara`, description },
  };
}

export default async function Page({ params }: { params: Promise<{ topic: string }> }) {
  const { topic } = await params;
  const c = courseModel(topic);
  if (!c) notFound();
  return <Course c={c} topic={topic} />;
}
