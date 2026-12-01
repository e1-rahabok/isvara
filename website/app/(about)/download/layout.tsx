import type { Metadata } from 'next';
import { OG_IMAGE } from '@/site-logic/common/seo';

export const metadata: Metadata = {
  title: 'Downloads',
  description:
    // 25-160 characters, per the SEO bounds in CLAUDE.md.
    'The private-cloud field guide offline: Part PDFs, calculator spreadsheets, editable draw.io diagrams and sample VCF Operations reports, in one archive.',
  alternates: { canonical: '/download' },
  openGraph: { images: OG_IMAGE, type: 'website', title: 'Downloads · Isvara', url: '/download' },
};

export default function DownloadLayout({ children }: { children: React.ReactNode }) {
  return children;
}
