import type { Metadata } from 'next';
import { OG_IMAGE } from '@/site-logic/common/seo';

export const metadata: Metadata = {
  title: 'Dashboard Blueprint',
  description:
    'The recommended VCF Operations dashboards, alerts and reports for a persona.',
  alternates: { canonical: '/tools/dashboard-blueprint' },
  openGraph: { images: OG_IMAGE, type: 'website', title: 'Dashboard Blueprint · Isvara', url: '/tools/dashboard-blueprint' },
};

export default function DashboardBlueprintLayout({ children }: { children: React.ReactNode }) {
  return children;
}
