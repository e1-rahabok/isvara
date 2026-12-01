import type { Metadata } from 'next';
import { OG_IMAGE } from '@/site-logic/common/seo';

export const metadata: Metadata = {
  title: 'Operations Maturity',
  description:
    'Fifteen questions across the five SP5 areas land you on the guide journey from complaint-based to SLA-based operations, with the chapters to read next.',
  alternates: { canonical: '/tools/maturity' },
  openGraph: { images: OG_IMAGE, type: 'website', title: 'Operations Maturity · Isvara', url: '/tools/maturity' },
};

export default function MaturityLayout({ children }: { children: React.ReactNode }) {
  return children;
}
