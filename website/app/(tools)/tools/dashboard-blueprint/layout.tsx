import type { Metadata } from 'next';
import { OG_IMAGE } from '@/site-logic/common/seo';

export const metadata: Metadata = {
  title: 'Dashboard Blueprint',
  description:
    'Pick a persona and get the guide recommended VCF Operations dashboard set: dashboards, widgets, design rules, alerts and reports, with docs to build from.',
  alternates: { canonical: '/tools/dashboard-blueprint' },
  openGraph: { images: OG_IMAGE, type: 'website', title: 'Dashboard Blueprint · Isvara', url: '/tools/dashboard-blueprint' },
};

export default function DashboardBlueprintLayout({ children }: { children: React.ReactNode }) {
  return children;
}
