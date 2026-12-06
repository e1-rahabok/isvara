import type { Metadata } from 'next';
import { Learn } from '@/user-interface/learn/Learn';
import { learnModel } from '@/site-logic/book-reading/learnModels';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { loadWording } from '@/site-logic/wording/load';

const wording = (file: string, entry: string) => loadWording([file])[file][entry];
const TITLE = wording('learn', 'browser-title');
const DESC = wording('learn', 'browser-description');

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
