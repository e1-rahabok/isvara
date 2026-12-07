import type { Metadata } from 'next';
import { OG_IMAGE } from '@/site-logic/common/seo';

export const metadata: Metadata = {
  title: 'Advanced Troubleshooting',
  description:
    'The five troubleshooting checks, the three maturity levels and the operating model behind them.',
  alternates: { canonical: '/tools/advanced-troubleshooting' },
  openGraph: { images: OG_IMAGE, type: 'website', title: 'Advanced Troubleshooting · Isvara', url: '/tools/advanced-troubleshooting' },
};

export default function AdvancedTroubleshootingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
