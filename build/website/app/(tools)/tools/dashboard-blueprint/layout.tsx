import type { Metadata } from 'next';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { WordingProvider } from '@/site-logic/wording/WordingProvider';
import { loadWording } from '@/site-logic/wording/load';

const wording = (file: string, entry: string) => loadWording([file])[file][entry];

export const metadata: Metadata = {
  title: wording('tool-dashboard-blueprint', 'browser-title'),
  description: wording('tool-dashboard-blueprint', 'browser-description'),
  alternates: { canonical: '/tools/dashboard-blueprint' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${wording('tool-dashboard-blueprint', 'browser-title')} · Isvara`, url: '/tools/dashboard-blueprint' },
};

export default function DashboardBlueprintLayout({ children }: { children: React.ReactNode }) {
  return <WordingProvider files={loadWording(['tool-dashboard-blueprint', 'common'])}>{children}</WordingProvider>;
}
