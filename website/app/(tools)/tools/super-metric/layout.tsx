import type { Metadata } from 'next';
import { OG_IMAGE } from '@/site-logic/common/seo';

export const metadata: Metadata = {
  title: 'Super Metric Builder',
  description:
    'Compose VCF Operations super-metric syntax: pick a function, metric and scope, then copy the exact formula. The same depth and breadth patterns the guide uses.',
  alternates: { canonical: '/tools/super-metric' },
  openGraph: { images: OG_IMAGE, type: 'website', title: 'Super Metric Builder · Isvara', url: '/tools/super-metric' },
};

export default function SuperMetricLayout({ children }: { children: React.ReactNode }) {
  return children;
}
