import type { Metadata } from 'next';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { readWording as wording } from '@/site-logic/wording/server';

const TITLE = wording('download', 'browser-title');

export const metadata: Metadata = {
  title: TITLE,
  // 25-160 characters, per the SEO bounds in CLAUDE.md.
  description: wording('download', 'browser-description'),
  alternates: { canonical: '/download' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: '/download' },
};

export default function DownloadLayout({ children }: { children: React.ReactNode }) {
  return children;
}
