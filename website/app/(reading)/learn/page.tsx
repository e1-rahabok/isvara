import type { Metadata } from 'next';
import { Learn } from '@/user-interface/learn/Learn';
import { learnModel } from '@/site-logic/book-reading/learnModels';
import { OG_IMAGE } from '@/site-logic/common/seo';

const TITLE = 'Read the Book in its order';
const DESC = 'The private-cloud field guide in its order: the SP5 framework, then CPU, memory, storage and network entered from an object, a technology or an operation.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/learn' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, description: DESC, url: '/learn' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

export default function Page() {
  return <Learn m={learnModel()} />;
}
