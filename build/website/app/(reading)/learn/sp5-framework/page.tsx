import type { Metadata } from 'next';
import { Framework } from '@/user-interface/learn/Framework';
import { frameworkModel } from '@/site-logic/book-reading/learnModels';
import { OG_IMAGE } from '@/site-logic/common/seo';

// The SP5 framework in its order (R-CONTENT-009): the Book's own text, step by step. It is read in its order and is not a course.
const TITLE = 'The SP5 framework, in its order';
const DESC = 'The SP5 framework as the Book reads it: the Executive Summary, the service level agreement, the pillars, people and process, value, proactive operations, roles and the private cloud architect.';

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
