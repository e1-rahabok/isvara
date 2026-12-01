import type { Metadata } from 'next';
import { OG_IMAGE } from '@/site-logic/common/seo';

export const metadata: Metadata = {
  title: 'Cost Calculator',
  description:
    'Compare public-cloud unit pricing to private sellable capacity: VMs per host, budget per host, savings at scale, and a per-class VM price.',
  alternates: { canonical: '/tools/cost-calculator' },
  openGraph: { images: OG_IMAGE, type: 'website', title: 'Cost Calculator · Isvara', url: '/tools/cost-calculator' },
};

export default function CostCalculatorLayout({ children }: { children: React.ReactNode }) {
  return children;
}
