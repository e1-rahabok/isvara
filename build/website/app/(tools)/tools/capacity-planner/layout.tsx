import type { Metadata } from 'next';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { WordingProvider } from '@/site-logic/wording/WordingProvider';
import { loadWording } from '@/site-logic/wording/load';

const wording = (file: string, entry: string) => loadWording([file])[file][entry];

export const metadata: Metadata = {
  title: wording('tool-capacity-planner', 'browser-title'),
  description: wording('tool-capacity-planner', 'browser-description'),
  alternates: { canonical: '/tools/capacity-planner' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${wording('tool-capacity-planner', 'browser-title')} · Isvara`, url: '/tools/capacity-planner' },
};

export default function CapacityPlannerLayout({ children }: { children: React.ReactNode }) {
  return <WordingProvider files={loadWording(['tool-capacity-planner', 'common'])}>{children}</WordingProvider>;
}
