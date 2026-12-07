import type { Metadata } from 'next';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { WordingProvider } from '@/site-logic/wording/WordingProvider';
import { loadWording } from '@/site-logic/wording/load';

const wording = (file: string, entry: string) => loadWording([file])[file][entry];

export const metadata: Metadata = {
  title: wording('tool-super-metric', 'browser-title'),
  description: wording('tool-super-metric', 'browser-description'),
  alternates: { canonical: '/tools/super-metric' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${wording('tool-super-metric', 'browser-title')} · Isvara`, url: '/tools/super-metric' },
};

export default function SuperMetricLayout({ children }: { children: React.ReactNode }) {
  return <WordingProvider files={loadWording(['tool-super-metric', 'common'])}>{children}</WordingProvider>;
}
