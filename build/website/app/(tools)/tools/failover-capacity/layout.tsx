import type { Metadata } from 'next';
import { OG_IMAGE } from '@/site-logic/common/seo';

export const metadata: Metadata = {
  title: 'Failover Capacity',
  description:
    'Can you lose a host at peak? Model vSphere HA admission control for N+1 or N+2: the reserve, the post-failure headroom, and the verdict.',
  alternates: { canonical: '/tools/failover-capacity' },
  openGraph: { images: OG_IMAGE, type: 'website', title: 'Failover Capacity · Isvara', url: '/tools/failover-capacity' },
};

export default function FailoverCapacityLayout({ children }: { children: React.ReactNode }) {
  return children;
}
