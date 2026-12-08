import type { Metadata } from 'next';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { WordingProvider } from '@/site-logic/wording/WordingProvider';
import { loadWording } from '@/site-logic/wording/load';

const wording = (file: string, entry: string) => loadWording([file])[file][entry];

export const metadata: Metadata = {
  title: wording('tool-tco-calculator', 'browser-title'),
  description: wording('tool-tco-calculator', 'browser-description'),
  alternates: { canonical: '/tools/tco-calculator' },
  openGraph: { images: OG_IMAGE, type: 'website', title: 'TCO Calculator · Isvara', url: '/tools/tco-calculator' },
};

export default function TcoCalculatorLayout({ children }: { children: React.ReactNode }) {
  return <WordingProvider files={loadWording(['tool-tco-calculator', 'health-check', 'common'])}>{children}</WordingProvider>;
}
