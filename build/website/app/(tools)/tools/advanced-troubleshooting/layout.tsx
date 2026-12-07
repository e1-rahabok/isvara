import type { Metadata } from 'next';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { WordingProvider } from '@/site-logic/wording/WordingProvider';
import { loadWording } from '@/site-logic/wording/load';

const wording = (file: string, entry: string) => loadWording([file])[file][entry];

export const metadata: Metadata = {
  title: wording('tool-advanced-troubleshooting', 'browser-title'),
  description: wording('tool-advanced-troubleshooting', 'browser-description'),
  alternates: { canonical: '/tools/advanced-troubleshooting' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${wording('tool-advanced-troubleshooting', 'browser-title')} · Isvara`, url: '/tools/advanced-troubleshooting' },
};

export default function AdvancedTroubleshootingLayout({ children }: { children: React.ReactNode }) {
  return <WordingProvider files={loadWording(['tool-advanced-troubleshooting', 'common'])}>{children}</WordingProvider>;
}
