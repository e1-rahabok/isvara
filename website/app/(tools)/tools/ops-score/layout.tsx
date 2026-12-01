import type { Metadata } from 'next';
import { OG_IMAGE } from '@/site-logic/common/seo';

export const metadata: Metadata = {
  title: 'Operations Score',
  description:
    'The four-band 0-100 operations score, live: feed it CPU ready, memory or disk latency, or dropped packets, and read it against the service-level indicators.',
  alternates: { canonical: '/tools/ops-score' },
  openGraph: { images: OG_IMAGE, type: 'website', title: 'Operations Score · Isvara', url: '/tools/ops-score' },
};

export default function OpsScoreLayout({ children }: { children: React.ReactNode }) {
  return children;
}
