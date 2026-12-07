import type { Metadata } from 'next';
import { Framework } from '@/user-interface/learn/Framework';
import { frameworkModel } from '@/site-logic/book-reading/learnModels';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { readWording as wording } from '@/site-logic/wording/server';

// The SP5 framework in its order (R-CONTENT-009): the Book's own text, step by step. It is read in its order and is not a course.
const TITLE = wording('learn-sp5-framework', 'browser-title');
const DESC = wording('learn-sp5-framework', 'browser-description');

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/learn/sp5-framework' },
  openGraph: { images: OG_IMAGE, type: 'article', title: `${TITLE} · Isvara`, description: DESC, url: '/learn/sp5-framework' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

export default function Page() {
  return <Framework m={frameworkModel()} />;
}
