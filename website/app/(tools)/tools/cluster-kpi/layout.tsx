import type { Metadata } from 'next';
import { OG_IMAGE } from '@/site-logic/common/seo';

export const metadata: Metadata = {
  title: 'Cluster KPI',
  description:
    'Score a vSphere cluster the way the guide does: depth and breadth per signal, combined with progressive weightage. A single red weighs as much as eight greens.',
  alternates: { canonical: '/tools/cluster-kpi' },
  openGraph: { images: OG_IMAGE, type: 'website', title: 'Cluster KPI · Isvara', url: '/tools/cluster-kpi' },
};

export default function ClusterKpiLayout({ children }: { children: React.ReactNode }) {
  return children;
}
