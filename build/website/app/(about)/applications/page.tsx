import type { Metadata } from 'next';
import { PCM_DEMO_HREF } from '@/site-logic/common/pcmDemo';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { VCENTER_PATH, VCENTER_SOURCE, vcenterLive } from '@/site-logic/common/applications';
import { SitePage } from '@/user-interface/screens/SitePage';
import { ApplicationsContent } from '@/user-interface/screens/ApplicationsContent';

const TITLE = 'Applications for your own private cloud';
const DESC = 'Private Cloud Manager and Your own vCenter are web applications that run in your own private cloud. What each one is, what it reads and how to get it.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/applications' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: '/applications' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

const SITE_URL = 'https://isvara.io';
const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Applications', item: `${SITE_URL}/applications` },
      ],
    },
    { '@type': 'WebPage', name: TITLE, url: `${SITE_URL}/applications`, description: DESC, inLanguage: 'en-GB', isPartOf: { '@id': `${SITE_URL}/#website` } },
  ],
};

export default function Page() {
  const vcenter = vcenterLive() ? { hosted: VCENTER_PATH, source: VCENTER_SOURCE } : null;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <SitePage kicker="Applications" title={vcenter ? 'Two applications for your private cloud' : 'An application for your private cloud'} wide>
        <ApplicationsContent pcmDemo={PCM_DEMO_HREF} vcenter={vcenter} />
      </SitePage>
    </>
  );
}
