import type { Metadata } from 'next';
import { PCM_DEMO_HREF } from '@/site-logic/common/pcmDemo';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { VCENTER_PATH, VCENTER_SOURCE, vcenterLive } from '@/site-logic/common/applications';
import { readWording as wording } from '@/site-logic/wording/server';
import { SitePage } from '@/user-interface/screens/SitePage';
import { ApplicationsContent } from '@/user-interface/screens/ApplicationsContent';

const TITLE = wording('applications', 'browser-title');
const DESC = wording('applications', 'browser-description');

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
        { '@type': 'ListItem', position: 1, name: wording('applications', 'breadcrumb-home'), item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: wording('applications', 'breadcrumb-page'), item: `${SITE_URL}/applications` },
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
      <SitePage kicker={wording('applications', 'kicker')} title={vcenter ? wording('applications', 'title-both') : wording('applications', 'title-one')} wide>
        <ApplicationsContent pcmDemo={PCM_DEMO_HREF} vcenter={vcenter} />
      </SitePage>
    </>
  );
}
