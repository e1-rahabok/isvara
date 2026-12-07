import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Point } from '@/user-interface/learn/Point';
import { pointModel, pointRoutes } from '@/site-logic/book-reading/learnModels';
import { OG_IMAGE } from '@/site-logic/common/seo';

// A point of the grid (R-CONTENT-011): one page whatever the order of its topics; its canonical address is object, technology, operation.
export const dynamicParams = false;
export const generateStaticParams = () => pointRoutes().map(([topic, ...point]) => ({ topic, point }));

export async function generateMetadata({ params }: { params: Promise<{ topic: string; point: string[] }> }): Promise<Metadata> {
  const { topic, point } = await params;
  const p = pointModel([topic, ...point]);
  if (!p) return {};
  const title = `${p.title}: where the Book covers it`;
  const description = `The sections of the private-cloud guide on ${p.title}, with the technical notes that go deeper and the topics to narrow it by.`;
  return {
    title,
    description,
    alternates: { canonical: p.canonical },
    // A point built only from unreviewed courses is not for search engines until the author has reviewed them (R-CONTENT-012).
    ...(p.unreviewed ? { robots: { index: false, follow: true } } : {}),
    openGraph: { images: OG_IMAGE, type: 'article', title: `${title} · Isvara`, description, url: p.canonical },
    twitter: { card: 'summary_large_image', title: `${title} · Isvara`, description },
  };
}

export default async function Page({ params }: { params: Promise<{ topic: string; point: string[] }> }) {
  const { topic, point } = await params;
  const p = pointModel([topic, ...point]);
  if (!p) notFound();
  return <Point p={p} />;
}
