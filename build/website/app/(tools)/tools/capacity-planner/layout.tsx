import type { Metadata } from 'next';
import { OG_IMAGE } from '@/site-logic/common/seo';

export const metadata: Metadata = {
  title: 'Capacity Planner',
  description:
    'Model ESXi host capacity, size Gold/Silver/Bronze VM classes, and read planned consumption across the allocation, reservation and utilisation models.',
  alternates: { canonical: '/tools/capacity-planner' },
  openGraph: { images: OG_IMAGE, type: 'website', title: 'Capacity Planner · Isvara', url: '/tools/capacity-planner' },
};

export default function CapacityPlannerLayout({ children }: { children: React.ReactNode }) {
  return children;
}
