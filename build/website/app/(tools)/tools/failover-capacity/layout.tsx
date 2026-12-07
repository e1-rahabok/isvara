import type { Metadata } from 'next';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { WordingProvider } from '@/site-logic/wording/WordingProvider';
import { loadWording } from '@/site-logic/wording/load';

const wording = (file: string, entry: string) => loadWording([file])[file][entry];

export const metadata: Metadata = {
  title: wording('tool-failover-capacity', 'browser-title'),
  description: wording('tool-failover-capacity', 'browser-description'),
  alternates: { canonical: '/tools/failover-capacity' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${wording('tool-failover-capacity', 'browser-title')} · Isvara`, url: '/tools/failover-capacity' },
};

export default function FailoverCapacityLayout({ children }: { children: React.ReactNode }) {
  return <WordingProvider files={loadWording(['tool-failover-capacity', 'common'])}>{children}</WordingProvider>;
}
