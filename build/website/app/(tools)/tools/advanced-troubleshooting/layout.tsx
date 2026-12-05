import type { Metadata } from 'next';
import { OG_IMAGE } from '@/site-logic/common/seo';

export const metadata: Metadata = {
  title: 'Advanced Troubleshooting',
  description:
    'An explorable map of private-cloud troubleshooting: the five checks, the three maturity levels, and the operating model that makes diagnosis rare.',
  alternates: { canonical: '/tools/advanced-troubleshooting' },
  openGraph: { images: OG_IMAGE, type: 'website', title: 'Advanced Troubleshooting · Isvara', url: '/tools/advanced-troubleshooting' },
};

export default function AdvancedTroubleshootingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
