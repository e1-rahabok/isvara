import type { Metadata } from 'next';
import { OG_IMAGE } from '@/site-logic/common/seo';

export const metadata: Metadata = {
  title: 'SLA Builder',
  description:
    'Build a private-cloud SLA: one shared benchmark on the four indicators, tiers that differ by price and nines, exported as a document tenants can hold you to.',
  alternates: { canonical: '/tools/sla-builder' },
  openGraph: { images: OG_IMAGE, type: 'website', title: 'SLA Builder · Isvara', url: '/tools/sla-builder' },
};

export default function SlaBuilderLayout({ children }: { children: React.ReactNode }) {
  return children;
}
